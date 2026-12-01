import { supabase } from "@/integrations/supabase/client";
import { FunctionRegion } from "@supabase/supabase-js";

export async function robot<T>(restaurantId: string, action: string, config?: object): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>("whatsapp-robot", {
    body: { ...config, restaurantId, action },
    // Run near the Evolution server (us-east-2) instead of the nearest edge region.
    region: FunctionRegion.UsEast1,
  });
  if (error) {
    const context = "context" in error ? error.context : null;
    const payload = context instanceof Response ? await context.json().catch(() => null) : null;
    throw new Error(payload?.error ?? "Não foi possível acessar a integração com WhatsApp.");
  }
  if (!data) throw new Error("O servidor não retornou a configuração.");
  return data;
}
