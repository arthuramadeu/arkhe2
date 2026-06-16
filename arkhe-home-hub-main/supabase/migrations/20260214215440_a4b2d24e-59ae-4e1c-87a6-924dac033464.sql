
-- 1. Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- 2. Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Create has_role helper function
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 4. RLS for user_roles
CREATE POLICY "Users can read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 5. Create api_config table
CREATE TABLE public.api_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'olx',
  base_url TEXT,
  api_key TEXT,
  secret TEXT,
  token TEXT,
  is_active BOOLEAN DEFAULT false,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.api_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can access api_config" ON public.api_config
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 6. Create imoveis table
CREATE TABLE public.imoveis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descricao TEXT,
  tipo TEXT NOT NULL DEFAULT 'casa',
  bairro TEXT,
  cidade TEXT,
  valor NUMERIC DEFAULT 0,
  finalidade TEXT NOT NULL DEFAULT 'venda',
  imagens TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'disponivel',
  quartos INTEGER DEFAULT 0,
  banheiros INTEGER DEFAULT 0,
  area NUMERIC DEFAULT 0,
  vagas INTEGER DEFAULT 0,
  destaque BOOLEAN DEFAULT false,
  external_id TEXT,
  source TEXT DEFAULT 'manual',
  last_sync_at TIMESTAMPTZ,
  api_origin TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.imoveis ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can read imoveis" ON public.imoveis
  FOR SELECT USING (true);

-- Admin write
CREATE POLICY "Admins can insert imoveis" ON public.imoveis
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update imoveis" ON public.imoveis
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete imoveis" ON public.imoveis
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 7. Create favoritos table
CREATE TABLE public.favoritos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  imovel_id UUID REFERENCES public.imoveis(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.favoritos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own favoritos" ON public.favoritos
  FOR ALL TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8. Sync logs table
CREATE TABLE public.sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'olx',
  status TEXT NOT NULL DEFAULT 'success',
  created_count INTEGER DEFAULT 0,
  updated_count INTEGER DEFAULT 0,
  skipped_count INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can access sync_logs" ON public.sync_logs
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 9. Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_imoveis_updated_at BEFORE UPDATE ON public.imoveis
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_api_config_updated_at BEFORE UPDATE ON public.api_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
