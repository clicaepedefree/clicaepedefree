import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { billing, plans, type Plan, type Subscription } from "@/lib/platform-subscription";

const modes = {
  trial: "Estender teste",
  paid: "Registrar pagamento recebido",
  extend: "Alterar vencimento da assinatura",
  pending: "Marcar como pendente",
  late: "Marcar como atrasado",
  inactive: "Marcar como inativo",
};
type Mode = keyof typeof modes;
const dateInBrazil = (date: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(date);

export function SubscriptionEditor({ store, subscription, close, saved }: {
  store: { id: string; name: string }; subscription?: Subscription; close: () => void; saved: () => void;
}) {
  const [mode, setMode] = useState<Mode>("trial");
  const [plan, setPlan] = useState<Plan>(subscription?.plan ?? "monthly");
  const [date, setDate] = useState(subscription ? dateInBrazil(new Date(subscription.trial_until)) : "");
  const [amount, setAmount] = useState(String(plans[plan].amount));
  const [id] = useState(() => crypto.randomUUID());
  const requiresDate = mode === "trial" || mode === "paid" || mode === "extend";
  const save = useMutation({
    mutationFn: () => billing("adjust", {
      store: store.id, status: mode, plan: mode === "paid" || mode === "extend" ? plan : null,
      due: requiresDate && date ? `${date}T23:59:59.999-03:00` : null,
      amount: mode === "paid" ? Number(amount) : null, id,
    }),
    onSuccess: saved,
  });
  const changeMode = (next: Mode) => {
    setMode(next);
    if (next === "paid") setDate(dateInBrazil(new Date(Date.now() + plans[plan].days * 86400000)));
    else if (next === "trial" && subscription) setDate(dateInBrazil(new Date(subscription.trial_until)));
    else if (next === "extend") setDate(subscription?.paid_until ? dateInBrazil(new Date(subscription.paid_until)) : "");
  };
  const submit = (event: FormEvent) => { event.preventDefault(); if (!save.isPending) save.mutate(); };

  return <Dialog open onOpenChange={open => { if (!open && !save.isPending) close(); }}>
    <DialogContent>
      <DialogHeader><DialogTitle>Gerenciar assinatura</DialogTitle><DialogDescription>{store.name}</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <fieldset disabled={save.isPending} className="space-y-3">
          <label className="block text-sm font-medium">Ação
            <select className="mt-1 block h-10 w-full rounded border bg-background px-2" value={mode}
              onChange={event => changeMode(event.target.value as Mode)}>
              {Object.entries(modes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {(mode === "paid" || mode === "extend") && <label className="block text-sm font-medium">Plano
            <select className="mt-1 block h-10 w-full rounded border bg-background px-2" value={plan} onChange={event => {
              const next = event.target.value as Plan;
              setPlan(next);
              if (mode === "paid") {
                setAmount(String(plans[next].amount));
                setDate(dateInBrazil(new Date(Date.now() + plans[next].days * 86400000)));
              }
            }}>
              <option value="monthly">Mensal</option><option value="annual">Anual</option>
            </select>
          </label>}
          {requiresDate && <label className="block text-sm font-medium">Válido até (horário de Brasília)
            <Input type="date" className="mt-1" required value={date} onChange={event => setDate(event.target.value)} />
          </label>}
          {mode === "paid" && <label className="block text-sm font-medium">Valor recebido (R$)
            <Input type="number" className="mt-1" min="0.01" max="10000" step="0.01" required
              value={amount} onChange={event => setAmount(event.target.value)} />
          </label>}
        </fieldset>
        {save.isError && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>}
        <Button type="submit" disabled={save.isPending}>{save.isPending ? "Salvando..." : "Salvar"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
