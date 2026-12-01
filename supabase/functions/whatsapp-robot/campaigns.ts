import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.104.1";

export const campaignStoreId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const mediaTypes = ["image/jpeg", "image/png", "image/webp"];
const pageNumber = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 100000 ? value : 0;

function readImage(value: unknown) {
  if (typeof value !== "string" || value.length > 2_796_240) return null;
  const parts = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!parts || parts[2].length % 4 !== 0) return null;
  const [, type, content] = parts;
  const size = content.length / 4 * 3 - (content.endsWith("==") ? 2 : content.endsWith("=") ? 1 : 0);
  if (size > 2 * 1024 * 1024) return null;
  const header = atob(content.slice(0, 16));
  const valid = type === "image/jpeg" ? header.startsWith("\xff\xd8\xff") :
    type === "image/png" ? header.startsWith("\x89PNG\r\n\x1a\n") :
      header.startsWith("RIFF") && header.slice(8, 12) === "WEBP";
  return valid ? { type, content } : null;
}

type Reply = (payload: Record<string, unknown>, status?: number) => Response;
type Connection = (instance: string) => Promise<string>;
type Send = (path: string, method: string, body: unknown) => Promise<unknown>;
type Task = {
  id: number; campaign_id: string; restaurant_id: string; customer_id: string | null;
  phone: string; name: string; message: string; media_type: string | null;
};

export async function manageCampaigns(
  client: SupabaseClient, store: string, body: Record<string, unknown>,
  connected: () => Promise<boolean>, reply: Reply,
) {
  const page = pageNumber(body.page);
  if (body.action === "campaign-contacts") {
    const search = typeof body.search === "string" ? body.search.trim().slice(0, 100) : "";
    const segment = String(body.segment ?? "all");
    if (!["all", "active", "risk", "inactive", "never"].includes(segment)) return reply({ error: "Filtro inválido." }, 400);
    const { data, error } = await client.rpc("whatsapp_campaign_contacts", {
      _store: store, _search: search, _segment: segment, _page: page,
    });
    if (error) throw error;
    return reply({ items: data });
  }
  if (body.action === "campaign-history") {
    const { data, error } = await client.rpc("whatsapp_campaign_history", { _store: store, _page: page });
    if (error) throw error;
    return reply({ items: data });
  }
  if (body.action === "campaign-details") {
    if (typeof body.id !== "string" || !campaignStoreId.test(body.id)) return reply({ error: "Campanha inválida." }, 400);
    const campaign = await client.from("whatsapp_campaigns").select("id,media,media_type")
      .eq("id", body.id).eq("restaurant_id", store).maybeSingle();
    if (campaign.error) throw campaign.error;
    if (!campaign.data) return reply({ error: "Campanha não encontrada." }, 404);
    const recipients = await client.from("whatsapp_campaign_recipients")
      .select("id,name,phone,status", { count: "exact" }).eq("campaign_id", body.id)
      .order("id").range(page * 50, page * 50 + 49);
    if (recipients.error) throw recipients.error;
    const { media, media_type } = campaign.data;
    return reply({ items: recipients.data, total: recipients.count,
      image: media && mediaTypes.includes(media_type) ? `data:${media_type};base64,${media}` : null });
  }
  if (body.action === "campaign-resume") {
    if (!await connected()) return reply({ error: "Conecte o WhatsApp da loja antes de retomar." }, 409);
    const { data, error } = await client.rpc("whatsapp_campaign_wake", { _store: store });
    if (error) throw error;
    return reply({ queued: data === true });
  }
  if (body.action !== "campaign-start") return reply({ error: "Ação inválida." }, 400);
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const ids = Array.isArray(body.contacts) ? [...new Set(body.contacts)] : [];
  const image = body.image == null ? null : readImage(body.image);
  if (typeof body.id !== "string" || !campaignStoreId.test(body.id) || !title || title.length > 120 ||
    !message || message.length > 850 || ids.length === 0 || ids.length > 30 ||
    !ids.every(id => typeof id === "string" && campaignStoreId.test(id)) || (body.image != null && !image) || body.permission !== true) {
    return reply({ error: "Confira o título, a mensagem, a imagem e a autorização dos contatos selecionados." }, 400);
  }
  if (!await connected()) return reply({ error: "Conecte o WhatsApp da loja antes de iniciar o disparo." }, 409);
  const { data, error } = await client.rpc("whatsapp_campaign_start", {
    _id: body.id, _store: store, _title: title, _message: message,
    _media: image?.content ?? null, _media_type: image?.type ?? null, _contacts: ids,
  });
  if (error?.code === "22023") return reply({ error: "A seleção mudou. Revise os contatos e tente novamente." }, 409);
  if (error) throw error;
  return reply({ id: data });
}

export async function dispatchCampaigns(
  client: SupabaseClient, store: string, instanceName: (id: string) => string, connectionState: Connection, send: Send,
) {
  const { data, error } = await client.rpc("whatsapp_campaign_claim", { _store: store });
  if (error) throw error;

  if (!data?.length) return;
  let paused = false;
  const images = new Map<string, string>();
  for (const task of (data ?? []) as Task[]) {
    let status = "pending";
    let attempted = false;
    try {
      await new Promise(resolve => setTimeout(resolve, 30_000 + Math.floor(Math.random() * 30_001)));
      const optOut = await client.from("whatsapp_campaign_opt_outs").select("phone")
        .eq("restaurant_id", task.restaurant_id).eq("phone", task.phone).maybeSingle();
      const customer = task.customer_id ? await client.from("customers").select("id").eq("id", task.customer_id)
        .eq("restaurant_id", task.restaurant_id).eq("phone", task.phone).maybeSingle() : null;
      const restaurant = await client.from("restaurants").select("is_blocked").eq("id", task.restaurant_id).maybeSingle();
      const recent = await client.rpc("whatsapp_campaign_recent", { _store: store, _phone: task.phone });
      if (optOut.error || customer?.error || restaurant.error || recent.error) throw Error("Falha ao conferir destinatário.");
      if (optOut.data || recent.data === true || !customer?.data || !restaurant.data || restaurant.data.is_blocked) {
        status = "skipped";
      } else {
        const instance = instanceName(task.restaurant_id);
        if (await connectionState(instance) === "open") {
          const firstName = task.name.trim().split(/\s+/)[0];
          const personalized = task.message.replace(/\[nome\]/gi, () => firstName);
          const text = Array.from(personalized).slice(0, 970).join("") + "\n\nPara parar de receber campanhas, responda SAIR.";
          const number = task.phone.replace(/^\+/, "");
          if (task.media_type) {
            if (!images.has(task.campaign_id)) {
              const image = await client.from("whatsapp_campaigns").select("media")
                .eq("id", task.campaign_id).eq("restaurant_id", task.restaurant_id).single();
              if (image.error || !image.data.media) throw Error("Imagem da campanha indisponível.");
              images.set(task.campaign_id, image.data.media);
            }
            attempted = true;
            await send(`/message/sendMedia/${instance}`, "POST", {
              number, mediatype: "image", mimetype: task.media_type, caption: text, media: images.get(task.campaign_id),
            });
          } else {
            attempted = true;
            await send(`/message/sendText/${instance}`, "POST", { number, text });
          }
          status = "sent";
        }
      }
    } catch (cause) {
      if (attempted) {
        const code = (cause as { status?: number })?.status;
        status = code && code >= 400 && code < 500 ? "failed" : "unknown";
      }
      console.error("Falha no processamento de destinatário da campanha", task.id);
    }
    if (status === "pending") paused = true;
    const update = status === "pending" ? { status, claimed_at: null } :
      status === "sent" ? { status, sent_at: new Date().toISOString() } : { status };
    const saved = await client.from("whatsapp_campaign_recipients").update(update).eq("id", task.id).eq("status", "sending");
    if (saved.error) {
      paused = true;
      console.error("Falha ao registrar resultado da campanha", task.id);
    }
  }
  if (!paused) {
    const { error: wakeError } = await client.rpc("whatsapp_campaign_wake", { _store: store });
    if (wakeError) throw wakeError;
  }
}
