import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { numberToCurrency } from "@/components/ui/currency-input";
import { queryDelivery } from "@/lib/delivery-api";
import { canCalculateDelivery, isCurrentDeliveryQuote, type DeliveryDistanceQuote } from "@/lib/delivery-distance";
import { DistanceAddressFields, type DistanceAddressValue } from "./DistanceAddressFields";

export function DeliveryEstimate({ store, close, onEstimate }: {
  store: string; close: () => void; onEstimate: (fee: number) => void;
}) {
  const [address, setAddress] = useState<DistanceAddressValue>({ street: "", number: "", complement: "", neighborhood: "" });
  const [zone, setZone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mode = useQuery({
    queryKey: ["delivery-distance-mode", store],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("delivery_uses_distance", { _restaurant_id: store });
      if (error) throw error;
      return data;
    },
  });
  const zones = useQuery({
    queryKey: ["checkout-delivery-zones", store], enabled: mode.data === false,
    queryFn: async () => {
      const { data, error } = await supabase.from("delivery_zones").select("id,neighborhood,delivery_fee,is_active")
        .eq("restaurant_id", store).eq("is_active", true).order("neighborhood");
      if (error) throw error;
      return data ?? [];
    },
  });
  const selected = zones.data?.find(item => item.id === zone);
  const calculate = async () => {
    if (!canCalculateDelivery(address) || busy) return;
    setBusy(true);
    setError("");
    try {
      const quote = await queryDelivery<DeliveryDistanceQuote>(store, { ...address, action: "quote" });
      if (!isCurrentDeliveryQuote(quote)) throw new Error("Não foi possível calcular a entrega.");
      onEstimate(quote.fee);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível calcular a entrega.");
    } finally {
      setBusy(false);
    }
  };
  return <Dialog open onOpenChange={next => { if (!next && !busy) close(); }}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl">
      <DialogHeader><DialogTitle>Consultar taxa de entrega</DialogTitle>
        <DialogDescription>A taxa é confirmada com o endereço informado ao finalizar.</DialogDescription></DialogHeader>
      {mode.isPending && <p role="status">Carregando opções de entrega…</p>}
      {(mode.isError || (mode.data === false && zones.isError)) && <Button variant="outline" onClick={() => void (mode.isError ? mode.refetch() : zones.refetch())}>Tentar carregar novamente</Button>}
      {mode.data === false && <>
        <label className="space-y-2 text-sm font-medium">Bairro
          <select value={zone} onChange={event => setZone(event.target.value)} className="mt-1 h-11 w-full rounded-md border bg-background px-2">
            <option value="">Selecione seu bairro</option>
            {zones.data?.map(item => <option key={item.id} value={item.id}>{item.neighborhood} · R$ {numberToCurrency(item.delivery_fee)}</option>)}
          </select>
        </label>
        {zones.isPending && <p role="status">Carregando bairros…</p>}
        {zones.isSuccess && !zones.data.length && <p>Esta loja ainda não cadastrou bairros para entrega.</p>}
        <Button disabled={!selected} onClick={() => { if (selected) onEstimate(selected.delivery_fee); }}>Confirmar taxa</Button>
      </>}
      {mode.data === true && <>
        <DistanceAddressFields restaurantId={store} value={address} disabled={busy} onChange={patch => setAddress(old => ({ ...old, ...patch }))} />
        <Button disabled={busy || !canCalculateDelivery(address)} onClick={() => void calculate()}>{busy ? "Calculando…" : "Calcular taxa"}</Button>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </DialogContent>
  </Dialog>;
}
