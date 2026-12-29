import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
const reply = (data: unknown, status = 200) => Response.json(data, { headers: cors, status });
const fail = (error: string) => reply({ error });
const env = (key: string) => Deno.env.get(key) || "";
function phone(value: string) {
  const digits = String(value || "").replace(/\D/g, "");
  return /^(55)?[1-9]\d[2-9]\d{7,8}$/.test(digits)
    ? "+" + (digits.length <= 11 ? "55" : "") + digits : "";
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply({}, 405);
  try {
    const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
    const jwt = req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
    if (!jwt) return reply({}, 401);
    const { data: { user } } = await db.auth.getUser(jwt);
    if (!user) return reply({}, 401);
    const { order, action, quote } = await req.json();
    if (!["read","quote","send","cancel"].includes(action) || typeof order !== "string")
      return reply({}, 400);
    const { data: o } = await db.from("orders").select("*").eq("id", order).single();
    if (!o) return reply({}, 403);
    const { data: r } = await db.from("restaurants").select("id,name,whatsapp")
      .eq("id", o.restaurant_id).eq("user_id", user.id).eq("is_blocked", false).single();
    if (!r) return reply({}, 403);
    const cfg = JSON.parse(env("UBER_DIRECT_STORES") || "{}")[r.id];
    if (!cfg?.customer_id || !cfg.client_id || !cfg.client_secret || !cfg.pickup_address)
      return reply({ disabled: true });

    const table = () => db.from("uber_dispatches");
    const { data: row, error } = await table().select("*").eq("order_id", order)
      .eq("restaurant_id", r.id).maybeSingle();
    if (error) throw error;
    const base = { pickup: cfg.pickup_address, live: cfg.live === true };
    const eligible = o.status === "preparing" && o.payment_status === "pago" &&
      o.payment_method === "pix_online" && !o.refunded_at && o.address?.trim();
    const payload = {
      pickup_address: cfg.pickup_address, pickup_name: r.name, pickup_phone_number: phone(r.whatsapp),
      dropoff_address: o.address, dropoff_name: o.customer_name, dropoff_phone_number: phone(o.customer_phone),
      external_id: order, manifest_items: [{ name: "Pedido " + (o.order_number || order),
        quantity: 1, size: "medium", price: Math.round(o.subtotal * 100) }],
    };
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(
      JSON.stringify([cfg.customer_id, cfg.client_id, payload])));
    const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,"0")).join("");
    const preview = (q: typeof row) => reply({ ...base, quote: q.quote_id, fee: q.fee, expires: q.expires });
    if (row?.phase === "sending") return fail("Solicitação em conferência. Confira no painel Uber antes de qualquer novo envio.");
    if (action === "read" && !row?.delivery_id) {
      if (!eligible) return reply({ disabled: true });
      return row?.fingerprint === hash && Date.parse(row.expires) > Date.now()
        ? preview(row) : reply(base);
    }
    if (action === "send" && (!base.live || !quote || row?.quote_id !== quote ||
        row?.fingerprint !== hash || row?.phase !== "quoted" || !(Date.parse(row.expires) > Date.now())))
      return fail("Envio bloqueado. Atualize a cotação e confira a habilitação da loja.");
    if (action === "send" || action === "quote") {
      if (row?.delivery_id || !eligible || !payload.pickup_phone_number ||
          !payload.dropoff_phone_number || !payload.dropoff_name)
        return fail("Confira o pagamento, o preparo, os telefones e o endereço de entrega.");
    }
    if (action === "cancel" && (!row?.delivery_id || row.phase !== "active" || !base.live))
      return fail("Cancelamento indisponível.");

    const token = await fetch("https://auth.uber.com/oauth/v2/token", {
      method: "POST", signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({ grant_type: "client_credentials", scope: "eats.deliveries",
        client_id: cfg.client_id, client_secret: cfg.client_secret }),
    });
    const auth = await token.json();
    if (!token.ok || !auth.access_token) throw Error();
    async function uber(path: string, body?: unknown) {
      const res = await fetch("https://api.uber.com/v1/customers/" +
        encodeURIComponent(cfg.customer_id) + "/" + path, {
        method: body ? "POST" : "GET", signal: AbortSignal.timeout(12000),
        headers: { Authorization: "Bearer " + auth.access_token, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw Error();
      return res.json();
    }
    if (action === "quote") {
      const q = await uber("delivery_quotes", { pickup_address: payload.pickup_address,
        dropoff_address: payload.dropoff_address });
      if (!q.id || q.currency?.toUpperCase() !== "BRL" || !Number.isSafeInteger(q.fee) ||
          q.fee < 0 || !(Date.parse(q.expires) > Date.now())) throw Error();
      const record = { order_id: order, restaurant_id: r.id, phase: "quoted", quote_id: q.id,
        fingerprint: hash, expires: q.expires, fee: q.fee };
      const write = row ? table().update(record).eq("order_id", order).eq("phase","quoted")
        .eq("quote_id", row.quote_id) : table().insert(record);
      const saved = await write.select().single();
      if (saved.error) return fail("Pedido alterado. Atualize para conferir.");
      return preview(record);
    }
    const path = "deliveries/" + encodeURIComponent(row.delivery_id);
    let d;
    if (action === "send") {
      const claim = await db.rpc("uber_claim", { p_order: order, p_quote: quote,
        p_hash: hash, p_snapshot: o });
      if (claim.data !== true) return fail("Pedido alterado ou já solicitado. Atualize para conferir.");
      d = await uber("deliveries", { ...payload, quote_id: quote, idempotency_key: order });
    } else {
      d = await uber(path);
      if (action === "cancel") {
        if (!["pending","pickup"].includes(d.status) || d.pickup?.status === "completed")
          return fail("A retirada pode já ter ocorrido. Confira a entrega na Uber.");
        await uber(path + "/cancel", {});
        d = await uber(path);
      }
    }
    if (!d.id || (row.delivery_id && d.id !== row.delivery_id)) throw Error();
    const phase = ["delivered","canceled","returned"].includes(d.status) ? d.status : "active";
    const saved = await table().update({ delivery_id: d.id, phase }).eq("order_id", order)
      .eq("phase", action === "send" ? "sending" : row.phase).select().single();
    if (saved.error) throw Error();
    return reply({ ...base, status: d.status, fee: row.fee, eta: d.dropoff_eta,
      tracking: /^https:\/\/([a-z0-9-]+\.)*(uber|ubereats)\.com\//i.test(d.tracking_url) ? d.tracking_url : null });
  } catch {
    return fail("Não foi possível confirmar com a Uber. Atualize e confira o painel Uber antes de repetir.");
  }
});
