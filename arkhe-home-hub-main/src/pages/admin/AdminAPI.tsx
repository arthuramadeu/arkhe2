import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plug, RefreshCw, TestTube2, Save, Loader2, CheckCircle2, XCircle, Clock, Wifi, WifiOff } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ApiConfig {
  id?: string;
  provider: string;
  base_url: string;
  api_key: string;
  secret: string;
  token: string;
  is_active: boolean;
  last_sync_at: string | null;
}

interface SyncLog {
  id: string;
  provider: string;
  status: string;
  created_count: number;
  updated_count: number;
  skipped_count: number;
  error_message: string | null;
  created_at: string;
}

const AdminAPI = () => {
  const { toast } = useToast();
  const [config, setConfig] = useState<ApiConfig>({
    provider: 'olx',
    base_url: '',
    api_key: '',
    secret: '',
    token: '',
    is_active: false,
    last_sync_at: null,
  });
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfig();
    loadLogs();
  }, []);

  const loadConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('api_config' as any)
        .select('*')
        .eq('provider', 'olx')
        .maybeSingle();
      
      if (data && !error) {
        setConfig(data as any);
      }
    } catch (e) {
      console.error('Error loading config:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const { data } = await supabase
        .from('sync_logs' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (data) setSyncLogs(data as any);
    } catch (e) {
      console.error('Error loading logs:', e);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        provider: 'olx',
        base_url: config.base_url,
        api_key: config.api_key,
        secret: config.secret,
        token: config.token,
        is_active: config.is_active,
      };

      if (config.id) {
        await supabase.from('api_config' as any).update(payload).eq('id', config.id);
      } else {
        const { data } = await supabase.from('api_config' as any).insert(payload).select().single();
        if (data) setConfig(prev => ({ ...prev, id: (data as any).id }));
      }

      toast({ title: 'Configuração salva com sucesso!' });
    } catch (e) {
      toast({ title: 'Erro ao salvar configuração', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await supabase.functions.invoke('sync-olx-imoveis', {
        body: { action: 'test' },
      });
      
      setTestResult(res.data);
    } catch (e: any) {
      setTestResult({ success: false, message: e.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await supabase.functions.invoke('sync-olx-imoveis', {
        body: { action: 'sync' },
      });

      if (res.data?.success) {
        toast({ title: res.data.message });
        loadConfig();
        loadLogs();
      } else {
        toast({ title: res.data?.message || 'Erro na sincronização', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Erro na sincronização', description: e.message, variant: 'destructive' });
    } finally {
      setSyncing(false);
    }
  };

  const stagger = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  if (loading) {
    return (
      <AdminLayout title="🔌 Integração API">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="🔌 Integração API">
      <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
        
        {/* Status Card */}
        <motion.div variants={item}>
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {config.is_active ? (
                    <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <Wifi className="h-6 w-6 text-green-400" />
                    </div>
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center">
                      <WifiOff className="h-6 w-6 text-destructive" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-foreground">
                      API Grupo OLX
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {config.is_active ? '🟢 Conectado' : '🔴 Desconectado'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {config.last_sync_at && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Última sync: {new Date(config.last_sync_at).toLocaleString('pt-BR')}
                    </span>
                  )}
                  <Badge variant={config.is_active ? 'default' : 'secondary'}>
                    {config.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Config Card */}
          <motion.div variants={item}>
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plug className="h-5 w-5 text-primary" />
                  Configuração da API
                </CardTitle>
                <CardDescription>
                  Insira as credenciais da API OLX para sincronizar imóveis automaticamente
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>URL Base da API</Label>
                  <Input
                    placeholder="https://api.olx.com.br/v2/ads"
                    value={config.base_url}
                    onChange={e => setConfig(p => ({ ...p, base_url: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="Sua API Key"
                    value={config.api_key}
                    onChange={e => setConfig(p => ({ ...p, api_key: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Secret</Label>
                  <Input
                    type="password"
                    placeholder="Secret (opcional)"
                    value={config.secret}
                    onChange={e => setConfig(p => ({ ...p, secret: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Token de Autenticação</Label>
                  <Input
                    type="password"
                    placeholder="Token (opcional)"
                    value={config.token}
                    onChange={e => setConfig(p => ({ ...p, token: e.target.value }))}
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Label>Integração Ativa</Label>
                  <Switch
                    checked={config.is_active}
                    onCheckedChange={v => setConfig(p => ({ ...p, is_active: v }))}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="gold" onClick={handleSave} disabled={saving} className="flex-1">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Salvar Configuração
                  </Button>
                  <Button variant="outline" onClick={handleTest} disabled={testing || !config.base_url}>
                    {testing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TestTube2 className="h-4 w-4 mr-2" />}
                    Testar
                  </Button>
                </div>

                {testResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-3 rounded-md text-sm flex items-center gap-2 ${
                      testResult.success
                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                        : 'bg-destructive/10 text-destructive border border-destructive/20'
                    }`}
                  >
                    {testResult.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {testResult.message}
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Sync Card */}
          <motion.div variants={item} className="space-y-6">
            <Card variant="gold">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-primary" />
                  Sincronização
                </CardTitle>
                <CardDescription>
                  Importe imóveis publicados na OLX para o seu site
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="gold"
                  size="lg"
                  className="w-full"
                  onClick={handleSync}
                  disabled={syncing || !config.is_active}
                >
                  {syncing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Sincronizando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-5 w-5 mr-2" />
                      🔄 Sincronizar Imóveis OLX
                    </>
                  )}
                </Button>
                {!config.is_active && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Ative a integração e salve a configuração para sincronizar
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Sync Logs */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-base">Log de Sincronizações</CardTitle>
              </CardHeader>
              <CardContent>
                {syncLogs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma sincronização realizada
                  </p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {syncLogs.map(log => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-3 rounded-md bg-secondary/50 border border-border text-sm"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                            {log.status === 'success' ? '✅ Sucesso' : '❌ Erro'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.created_at).toLocaleString('pt-BR')}
                          </span>
                        </div>
                        {log.status === 'success' ? (
                          <p className="text-muted-foreground">
                            {log.created_count} criados • {log.updated_count} atualizados • {log.skipped_count} ignorados
                          </p>
                        ) : (
                          <p className="text-destructive text-xs">{log.error_message}</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
};

export default AdminAPI;
