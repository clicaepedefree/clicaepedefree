import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Dispatch = {
  disabled?: boolean; error?: string; live?: boolean; pickup?: string;
  status?: string; tracking?: string; eta?: string;
  quote?: string; expires?: string; fee?: number;
};
const labels: Record<string,string> = {
  pending: "Buscando entregador", pickup: "A caminho da loja",
  pickup_complete: "Retirado", dropoff: "A caminho do cliente",
  delivered: "Entregue", canceled: "Cancelada", returned: "Devolvida",
};
const money = (n: number) => (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR");

export function UberDirect({ order, freight }: { order: string; freight: number }) {
  const [state, setState] = useState<Dispatch>({});
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (action: string, quote?: string) => {
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("uber-direct", {
        body: { action, order, quote },
      });
      if (error || !data) throw Error();
      setState(data);
    } catch {
      setState({ error: "Falha de comunicação. Confira a solicitação antes de tentar novamente." });
    } finally {
      setBusy(false);
    }
  }, [order]);
  useEffect(() => { void run("read"); }, [run]);
  if (state.disabled || (!state.pickup && !state.error)) return null;
  const { status, fee, quote } = state;
  return (
    <section aria-busy={busy} className="rounded-xl border bg-muted/30 p-4 space-y-3 text-sm">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">Uber Direct</h4>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => run("read")}>
          {busy ? "Consultando…" : "Atualizar"}
        </Button>
      </div>
      {state.error && <p role="alert">{state.error}</p>}
      {state.pickup && <p>Retirada em {state.pickup}</p>}
      {fee != null && <div>
        <p className="font-semibold">Cotação da Uber · {money(fee)}</p>
        <p>Frete do cliente · {money(Math.round(freight * 100))}</p>
        <p>Diferença para a loja · {money(Math.round(freight * 100) - fee)}</p>
      </div>}
      {status && <>
        <p role="status">{labels[status] || status}</p>
        {state.eta && <p>Previsão de entrega às {time(state.eta)}</p>}
        {state.tracking && <a className="block underline" href={state.tracking}
          target="_blank" rel="noopener noreferrer">Rastrear entrega</a>}
        <p>O status do pedido é separado. Cancelar o pedido não cancela a corrida.</p>
        {state.live && ["pending","pickup"].includes(status) &&
          <Button variant="outline" disabled={busy} onClick={() => {
            if (window.confirm("Cancelar somente a entrega na Uber? Pode haver cobrança.")) void run("cancel");
          }}>Cancelar corrida</Button>}
      </>}
      {!status && !state.error && <>
        {!state.live && <p>Somente cotação. Solicitações desativadas.</p>}
        {state.expires && <p>Válida até {time(state.expires)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy} onClick={() => run("quote")}>
            {quote ? "Recotar" : "Cotar entrega"}
          </Button>
          {quote && state.live && fee != null && <Button disabled={busy} onClick={() => {
            if (window.confirm("Confirmou os endereços? Solicitar entrega por " + money(fee) + "?"))
              void run("send", quote);
          }}>Solicitar entregador</Button>}
        </div>
      </>}
    </section>
  );
}
