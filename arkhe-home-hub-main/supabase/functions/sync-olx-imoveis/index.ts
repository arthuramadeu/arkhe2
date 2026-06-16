import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify user is admin
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;

    // Use service role to check admin and fetch config
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden: admin only" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get body params
    const { action } = await req.json();

    if (action === "test") {
      // Test connection - fetch api_config and try to reach the URL
      const { data: config } = await adminClient
        .from("api_config")
        .select("*")
        .eq("provider", "olx")
        .maybeSingle();

      if (!config?.base_url) {
        return new Response(
          JSON.stringify({ success: false, message: "Nenhuma configuração encontrada" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      try {
        const headers: Record<string, string> = {};
        if (config.api_key) headers["Authorization"] = `Bearer ${config.api_key}`;
        if (config.token) headers["X-Token"] = config.token;

        const response = await fetch(config.base_url, { method: "GET", headers });
        
        return new Response(
          JSON.stringify({
            success: response.ok,
            status: response.status,
            message: response.ok ? "Conexão estabelecida com sucesso!" : `Erro: HTTP ${response.status}`,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch (fetchError) {
        return new Response(
          JSON.stringify({ success: false, message: `Erro de conexão: ${fetchError.message}` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (action === "sync") {
      const { data: config } = await adminClient
        .from("api_config")
        .select("*")
        .eq("provider", "olx")
        .maybeSingle();

      if (!config?.base_url || !config.is_active) {
        return new Response(
          JSON.stringify({ success: false, message: "API não configurada ou inativa" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      let created = 0;
      let updated = 0;
      let skipped = 0;

      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (config.api_key) headers["Authorization"] = `Bearer ${config.api_key}`;
        if (config.token) headers["X-Token"] = config.token;

        const response = await fetch(config.base_url, { method: "GET", headers });

        if (!response.ok) {
          throw new Error(`API retornou status ${response.status}`);
        }

        const data = await response.json();
        // Expect array of properties or { data: [...] } or { ads: [...] }
        const items = Array.isArray(data) ? data : data.data || data.ads || data.results || [];

        for (const item of items) {
          const externalId = String(item.id || item.list_id || item.ad_id || "");
          if (!externalId) { skipped++; continue; }

          const imovel = {
            titulo: item.subject || item.title || item.titulo || "Sem título",
            descricao: item.body || item.description || item.descricao || "",
            tipo: mapTipo(item.category || item.type || ""),
            bairro: item.neighbourhood || item.bairro || "",
            cidade: item.municipality || item.city || item.cidade || "",
            valor: parseFloat(item.price || item.valor || "0") || 0,
            finalidade: mapFinalidade(item.category || item.type || ""),
            imagens: extractImages(item),
            status: "disponivel",
            quartos: parseInt(item.rooms || item.quartos || "0") || 0,
            banheiros: parseInt(item.bathrooms || item.banheiros || "0") || 0,
            area: parseFloat(item.size || item.area || "0") || 0,
            vagas: parseInt(item.garage_spaces || item.vagas || "0") || 0,
            external_id: externalId,
            source: "olx",
            last_sync_at: new Date().toISOString(),
            api_origin: config.base_url,
          };

          // Check if exists
          const { data: existing } = await adminClient
            .from("imoveis")
            .select("id")
            .eq("external_id", externalId)
            .eq("source", "olx")
            .maybeSingle();

          if (existing) {
            await adminClient.from("imoveis").update(imovel).eq("id", existing.id);
            updated++;
          } else {
            await adminClient.from("imoveis").insert(imovel);
            created++;
          }
        }

        // Update last sync
        await adminClient
          .from("api_config")
          .update({ last_sync_at: new Date().toISOString() })
          .eq("id", config.id);

        // Log
        await adminClient.from("sync_logs").insert({
          provider: "olx",
          status: "success",
          created_count: created,
          updated_count: updated,
          skipped_count: skipped,
        });

        return new Response(
          JSON.stringify({
            success: true,
            message: `Sincronização concluída: ${created} criados, ${updated} atualizados, ${skipped} ignorados`,
            created,
            updated,
            skipped,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch (syncError) {
        await adminClient.from("sync_logs").insert({
          provider: "olx",
          status: "error",
          error_message: syncError.message,
        });

        return new Response(
          JSON.stringify({ success: false, message: `Erro na sincronização: ${syncError.message}` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function mapTipo(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("apart")) return "apartamento";
  if (lower.includes("terr")) return "terreno";
  if (lower.includes("comerci") || lower.includes("sala")) return "comercial";
  return "casa";
}

function mapFinalidade(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("alug") || lower.includes("rent")) return "aluguel";
  return "venda";
}

function extractImages(item: any): string[] {
  if (item.images && Array.isArray(item.images)) {
    return item.images.map((img: any) => (typeof img === "string" ? img : img.url || img.original || "")).filter(Boolean);
  }
  if (item.imagens && Array.isArray(item.imagens)) return item.imagens;
  if (item.thumbnail) return [item.thumbnail];
  return [];
}
