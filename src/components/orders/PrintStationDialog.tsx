import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listStationPrinters, printStationReceipt, type PrintSettings } from "@/lib/qz-printing";

export function PrintStationDialog({ settings, save, close, onConnection }: {
  settings: PrintSettings; save: (settings: PrintSettings) => void; close: () => void; onConnection: (connected: boolean) => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [printers, setPrinters] = useState<string[]>(settings.printer ? [settings.printer] : []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try { await action(); }
    catch { setFailed(true); setMessage("Verifique se o QZ Tray está aberto, se a impressora está disponível e se o acesso foi autorizado."); }
    finally { setBusy(false); }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    try { save({ ...draft, name: draft.name.trim() || "Padrão" }); }
    catch { setFailed(true); setMessage("Não foi possível salvar as preferências neste navegador."); }
  };

  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent className="max-h-[90dvh] max-w-[min(94vw,32rem)] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Configurar impressora</DialogTitle>
        <DialogDescription>As preferências valem para este navegador. Mantenha o Gestor de Pedidos aberto para executar as automações.</DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={() => void run(async () => {
            const found = await listStationPrinters().catch(error => { onConnection(false); throw error; });
            onConnection(true);
            setPrinters(found);
            if (!found.includes(draft.printer)) setDraft(previous => ({ ...previous, printer: "", printSince: 0 }));
            setMessage(found.length ? "QZ Tray conectado." : "Nenhuma impressora encontrada.");
          })}>Buscar impressoras</Button>
          <a href="https://qz.io/download/" target="_blank" rel="noopener noreferrer" className="text-sm underline">Baixar QZ Tray</a>
        </div>
        <label className="block text-sm font-medium">Nome de identificação
          <input className="mt-1 block h-10 w-full rounded border bg-background px-2" required maxLength={80}
            value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label className="block text-sm font-medium">Dispositivo (QZ Tray)
          <select className="mt-1 block h-10 w-full rounded border bg-background px-2" value={draft.printer}
            onChange={event => setDraft({ ...draft, printer: event.target.value, printSince: event.target.value ? draft.printSince : 0 })}>
            <option value="">Usar impressão do navegador</option>
            {printers.map(printer => <option key={printer}>{printer}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">Largura da comanda
          <select className="mt-1 block h-10 w-full rounded border bg-background px-2" value={draft.width}
            onChange={event => setDraft({ ...draft, width: event.target.value === "58" ? 58 : 80 })}>
            <option value={80}>80 mm</option><option value={58}>58 mm</option>
          </select>
        </label>
        <Button type="button" variant="outline" disabled={!draft.printer || busy} onClick={() => void run(async () => {
          await printStationReceipt(draft, `<html><body style="margin:2mm;font:12px monospace;width:${draft.width - 6}mm"><h2>Clica e Pede</h2><p>Teste de impressão · ${draft.width} mm</p></body></html>`, "Teste Clica e Pede");
          setMessage("Teste enviado à fila da impressora.");
        })}>Imprimir teste</Button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!draft.acceptSince} onChange={event => setDraft({ ...draft, acceptSince: event.target.checked ? Date.now() : 0 })} />
          Aceitar novos pedidos automaticamente
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!draft.printSince} disabled={!draft.printer || !navigator.locks}
            onChange={event => setDraft({ ...draft, printSince: event.target.checked ? Date.now() : 0 })} />
          Imprimir novos pedidos automaticamente
        </label>
        <p className="text-xs text-muted-foreground">Ative a impressão automática em uma única estação por loja. O QZ Tray pode pedir autorização para imprimir.</p>
        {message && <p role={failed ? "alert" : "status"} className="text-sm">{message}</p>}
        <Button type="submit" disabled={busy}>Salvar preferências</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
