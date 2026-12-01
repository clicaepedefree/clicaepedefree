import { supabase } from "@/integrations/supabase/client";

export const plans = {
  monthly: { label: "Mensal", price: "R$ 39,90", amount: 39.9, days: 30 },
  annual: { label: "Anual", price: "R$ 199,00", amount: 199, days: 364 },
} as const;
export type Plan = keyof typeof plans;
export const accessLabels = {
  trial: "Em teste", active: "Assinatura ativa", expired: "Teste expirado",
  pending: "Pendente", late: "Atrasado", inactive: "Inativo", blocked: "Bloqueado",
} as const;
export type Subscription = {
  state: keyof typeof accessLabels;
  plan: Plan | null;
  trial_until: string;
  paid_until: string | null;
  manual_status: "pending" | "late" | "inactive" | null;
};

export async function billing<T>(action: string, body: object = {}) {
  const { data, error } = await supabase.functions.invoke<T>("platform-subscription", { body: { ...body, action } });
  if (error) {
    const response = "context" in error ? error.context : null;
    const data = response instanceof Response ? await response.json().catch(() => null) : null;
    throw new Error(data?.error ?? "Não foi possível consultar a assinatura.");
  }
  if (!data) throw new Error("Não foi possível consultar a assinatura.");
  return data;
}
