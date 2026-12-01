import { createClient } from "https://esm.sh/@supabase/supabase-js@2.104.1";
import { createPixCharge, getChargeStatus } from "../_shared/validapay-client.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const confirmed = new Set(["paid", "approved", "aprovado", "concluida", "concluída", "completed", "settled"]);

Deno.serve(async request => {
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply({ error: "Método inválido." }, 405);
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return reply({ error: "Entre para continuar." }, 401);
  try {
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } });
    const { data: { user }, error: authError } = await client.auth.getUser(token);
    if (authError || !user) return reply({ error: "Sessão inválida." }, 401);
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return reply({ error: "Dados inválidos." }, 400);
    const action = body.action;
    const plan = ["monthly", "annual"].includes(body.plan) ? body.plan : null;
    if (["report", "adjust"].includes(action)) {
      const { data: admin, error } = await client.rpc("is_super_admin", { check_user_id: user.id });
      if (error) throw error;
      if (!admin) return reply({ error: "Acesso restrito ao Super Admin." }, 403);
      if (action === "report") {
        const result = await client.rpc("platform_subscription_report");
        if (result.error) throw result.error;
        return reply(result.data);
      }
      const status = body.status;
      const amount = body.amount;
      const due = typeof body.due === "string" && Number.isFinite(Date.parse(body.due)) ? body.due : null;
      if (typeof body.store !== "string" || !uuid.test(body.store) ||
        !["trial", "paid", "pending", "late", "inactive", "extend"].includes(status) ||
        ((status === "trial" || status === "paid" || status === "extend") && (!due || Date.parse(due) <= Date.now())) ||
        (status === "extend" && !plan) ||
        (status === "paid" && (!plan || typeof amount !== "number" || amount <= 0 || amount > 10000 ||
          typeof body.id !== "string" || !uuid.test(body.id)))) return reply({ error: "Confira o plano, a data e o valor recebido." }, 400);
      const result = await client.rpc("platform_admin_adjust", {
        _store: body.store, _actor: user.id, _plan: plan, _status: status, _due: due,
        _amount: status === "paid" ? amount : null, _id: status === "paid" ? body.id : null,
      });
      if (result.error) throw result.error;
      return reply({ saved: true });
    }

    if (typeof body.store !== "string" || !uuid.test(body.store)) return reply({ error: "Loja inválida." }, 400);
    const store = body.store;
    const { data: restaurant, error: storeError } = await client.from("restaurants").select("id,is_blocked")
      .eq("id", store).eq("user_id", user.id).maybeSingle();
    if (storeError) throw storeError;
    if (!restaurant) return reply({ error: "Você não tem acesso a esta loja." }, 403);

    if (action === "create") {
      if (!plan) return reply({ error: "Selecione o plano." }, 400);
      const subscription = await client.from("platform_subscriptions").select("manual_status").eq("restaurant_id", store).single();
      if (subscription.error) throw subscription.error;
      if (restaurant.is_blocked || subscription.data.manual_status === "inactive") {
        return reply({ error: "Fale com o suporte para regularizar o acesso desta loja." }, 403);
      }
      const { data: charge, error } = await client.rpc("platform_reserve_subscription_pix", { _store: store, _plan: plan });
      if (error) throw error;
      if (!charge.fresh && !charge.pix_code) return reply({ error: "Há uma cobrança em criação. Tente novamente em instantes." }, 409);
      if (!charge.fresh) return reply({ id: charge.id, pix: charge.pix_code, qr: charge.qr_image, expiresAt: charge.expires_at });
      const gateway = await createPixCharge(Number(charge.amount));
      if (!gateway.chargeId || !gateway.emv) throw new Error("ValidaPay não retornou a cobrança.");
      const qr = gateway.qrcodeBase64 ?? null;
      const saved = await client.from("platform_subscription_payments")
        .update({ provider_id: gateway.chargeId, pix_code: gateway.emv, qr_image: qr }).eq("id", charge.id);
      if (saved.error) throw saved.error;
      return reply({ id: charge.id, pix: gateway.emv, qr, expiresAt: charge.expires_at });
    }

    if (action !== "status") return reply({ error: "Ação inválida." }, 400);
    if (typeof body.id === "string" && uuid.test(body.id)) {
      const { data: charge, error } = await client.from("platform_subscription_payments")
        .select("provider_id,paid_at").eq("id", body.id).eq("restaurant_id", store).maybeSingle();
      if (error) throw error;
      if (charge?.provider_id && !charge.paid_at) {
        const gateway = await getChargeStatus(charge.provider_id);
        if (confirmed.has(String(gateway?.status ?? "").toLowerCase())) {
          const amount = Number(gateway?.amount ?? gateway?.value);
          if (!Number.isFinite(amount)) return reply({ error: "A confirmação do valor ainda não está disponível." }, 502);
          const result = await client.rpc("platform_confirm_subscription_pix", { _provider: charge.provider_id, _amount: amount });
          if (result.error) throw result.error;
        }
      }
    }
    const subscription = await client.from("platform_subscriptions").select("plan,paid_until,trial_until,manual_status")
      .eq("restaurant_id", store).single();
    if (subscription.error) throw subscription.error;
    const s = subscription.data;
    const state = await client.rpc("platform_access_state", {
      _blocked: restaurant.is_blocked, _status: s.manual_status, _paid: s.paid_until, _trial: s.trial_until,
    });
    if (state.error) throw state.error;
    return reply({ ...s, state: state.data });
  } catch (error) {
    console.error("Falha no processamento da assinatura", error instanceof Error ? error.name : "database");
    return reply({ error: "Não foi possível concluir. Tente novamente ou fale com o suporte." }, 502);
  }
});
