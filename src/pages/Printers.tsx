import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Printer } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PrintStationDialog } from "@/components/orders/PrintStationDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { listStationPrinters, readPrintSettings, savePrintSettings } from "@/lib/qz-printing";

export default function Printers() {
  const { user, restaurant, loading, logout } = useAuth();
  if (loading) return <p className="p-6" role="status">Carregando...</p>;
  if (!user) return <Navigate to="/entrar" replace />;
  if (!restaurant) return <Navigate to="/admin" replace />;
  return <AppShell restaurant={restaurant} onLogout={logout} title="Impressoras">
    <PrintStation key={restaurant.id} store={restaurant.id} />
  </AppShell>;
}

function PrintStation({ store }: { store: string }) {
  const [settings, setSettings] = useState(() => readPrintSettings(store));
  const [editing, setEditing] = useState(false);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const check = async () => {
    setChecking(true);
    try { await listStationPrinters(); setConnected(true); }
    catch { setConnected(false); }
    finally { setChecking(false); }
  };

  return <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 p-4 sm:p-8">
    <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-5">
      <div>
        <h1 className="text-2xl font-bold">Gerenciar impressoras</h1>
        <p className="mt-1 text-sm text-muted-foreground">Configure a impressora que este navegador usa no Gestor de Pedidos.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={connected === false ? "destructive" : "secondary"} role="status">
          {checking ? "Verificando QZ Tray…" : connected === null ? "QZ Tray não verificado" : connected ? "QZ Tray conectado" : "QZ Tray indisponível"}
        </Badge>
        <Button size="sm" variant="outline" disabled={checking} onClick={() => void check()}>Verificar conexão</Button>
      </div>
    </header>
    <section aria-label="Impressora desta estação" className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold"><Printer className="size-5" aria-hidden="true" />
          {settings.printer ? settings.name : "Impressora desta estação"}
        </h2>
        <Button onClick={() => setEditing(true)}>{settings.printer ? "Editar impressora" : "Configurar impressora"}</Button>
      </div>
      <dl className="grid gap-4 text-sm sm:grid-cols-4">
        <div><dt className="text-muted-foreground">Dispositivo</dt><dd>{settings.printer || "Impressão pelo navegador"}</dd></div>
        <div><dt className="text-muted-foreground">Largura do papel</dt><dd>{settings.width} mm</dd></div>
        <div><dt className="text-muted-foreground">Impressão automática</dt><dd>{settings.printer && settings.printSince ? "Ativa" : "Desativada"}</dd></div>
        <div><dt className="text-muted-foreground">Aceite automático</dt><dd>{settings.acceptSince ? "Ativo" : "Desativado"}</dd></div>
      </dl>
    </section>
    <Button variant="outline" asChild><Link to="/admin/orders">Ir ao Gestor de Pedidos</Link></Button>
    {editing && <PrintStationDialog settings={settings} onConnection={setConnected} close={() => setEditing(false)} save={next => {
      savePrintSettings(store, next);
      setSettings(next);
      setEditing(false);
    }} />}
  </div>;
}
