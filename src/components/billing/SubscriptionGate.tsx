import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { billing, plans, type Plan, type Subscription } from "@/lib/platform-subscription";
import { QUESTIONS_WHATSAPP_URL } from "@/lib/signup-cta";

type Charge = { id: string; pix: string; qr: string | null; expiresAt: string };

export default function SubscriptionGate() {
  const { user, restaurant, loading, logout, isSuperAdminMode } = useAuth();
  if (loading) return <p role="status" className="p-6">Carregando...</p>;
  if (!user) return <Navigate to="/entrar" replace />;
  if (!restaurant || isSuperAdminMode) return <Outlet />;
  return <RestaurantAccess key={restaurant.id} store={restaurant.id} logout={logout} />;
}

function RestaurantAccess({ store, logout }: { store: string; logout: () => void }) {
  const [charge, setCharge] = useState<Charge | null>(null);
  const access = useQuery({
    queryKey: ["platform-access", store],
    queryFn: () => billing<Subscription>("status", { store }),
    refetchInterval: charge ? 6000 : false,
  });
  const current = access.data;
  const authorized = current?.state === "active" || current?.state === "trial";
  const cutoff = current?.state === "active" ? current.paid_until : current?.trial_until;
  const [deadlinePassed, setDeadlinePassed] = useState(false);
  const refetch = access.refetch;

  useEffect(() => {
    if (!authorized || !cutoff) return;
    setDeadlinePassed(false);
    const remaining = Date.parse(cutoff) - Date.now();
    const timeout = window.setTimeout(() => {
      if (Date.now() >= Date.parse(cutoff)) setDeadlinePassed(true);
      void refetch();
    }, Math.max(0, Math.min(remaining + 1000, 2_147_000_000)));
    return () => window.clearTimeout(timeout);
  }, [authorized, cutoff, current, refetch]);

  const create = useMutation({
    mutationFn: (plan: Plan) => billing<Charge>("create", { store, plan }),
    onSuccess: setCharge,
  });
  const verify = useMutation({
    mutationFn: () => billing<Subscription>("status", { store, id: charge?.id }),
    onSuccess: async result => {
      if (result.state === "active") await refetch();
      else toast.info("O pagamento ainda aguarda confirmação.");
    },
  });

  if (access.isPending) return <p role="status" className="p-6">Consultando assinatura...</p>;
  if (authorized && !deadlinePassed) return <Outlet />;
  const restricted = current?.state === "blocked" || current?.state === "inactive";
  const title = !current ? "Não foi possível consultar sua assinatura" :
    restricted ? "Acesso suspenso" : current.state === "late" ? "Sua assinatura venceu" :
      current.state === "pending" ? "Seu pagamento está pendente" : "Seu teste grátis acabou";
  const qrSrc = charge?.qr && (/^data:image\/(png|jpeg|webp);base64,/i.test(charge.qr) ? charge.qr :
    /^[A-Za-z0-9+/=]+$/.test(charge.qr) ? `data:image/png;base64,${charge.qr}` : null);

  return <div className="min-h-screen bg-slate-950">
    <Dialog open>
      <DialogContent className="max-h-[90dvh] max-w-[min(92vw,32rem)] overflow-y-auto [&>button]:hidden"
        onEscapeKeyDown={event => event.preventDefault()} onPointerDownOutside={event => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{restricted ? "Fale com o suporte para regularizar o acesso." :
            current ? "Escolha um plano para continuar. O acesso volta automaticamente após a confirmação do Pix." :
              "Tente consultar novamente ou fale com o suporte."}</DialogDescription>
        </DialogHeader>
        {!current && <Button onClick={() => void refetch()}>Tentar novamente</Button>}
        {current && !restricted && <>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.entries(plans) as [Plan, typeof plans[Plan]][]).map(([key, plan]) =>
              <Button key={key} variant={key === "annual" ? "default" : "outline"} disabled={create.isPending}
                onClick={() => create.mutate(key)}>{plan.label} · {plan.price}</Button>)}
          </div>
          {create.isError && <p role="alert" className="text-sm text-destructive">{create.error.message}</p>}
          {charge && <div className="space-y-3 rounded-lg border p-3">
            {qrSrc && <img src={qrSrc} alt="QR Code Pix da assinatura" className="mx-auto size-40 object-contain" />}
            <label className="block text-sm font-medium">Pix copia e cola
              <textarea readOnly value={charge.pix} rows={2} className="mt-1 w-full rounded border bg-background p-2 font-mono text-xs" />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void navigator.clipboard.writeText(charge.pix)
                .then(() => toast.success("Código Pix copiado.")).catch(() => toast.error("Selecione o código para copiar."))}>Copiar Pix</Button>
              <Button disabled={verify.isPending} onClick={() => verify.mutate()}>Já paguei</Button>
            </div>
            {verify.isError && <p role="alert" className="text-sm text-destructive">{verify.error.message}</p>}
            <p className="text-xs text-muted-foreground">Use o código até {new Date(charge.expiresAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}.</p>
          </div>}
        </>}
        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="ghost" asChild><a href={QUESTIONS_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Falar com o suporte</a></Button>
          <Button variant="ghost" onClick={() => void logout()}>Sair</Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>;
}
