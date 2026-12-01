import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { MessageCircle, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { dateLabel, maskCustomerPhone } from "@/lib/customers";
import { robot } from "@/lib/whatsapp-robot";

const segments = {
  all: "Todos os clientes",
  active: "Ativos · até 30 dias",
  risk: "Em risco · mais de 30 até 60 dias",
  inactive: "Inativos · mais de 60 dias",
  never: "Sem compras",
} as const;
type Segment = keyof typeof segments;
type Contact = { id: string; name: string; phone: string; last_order: string | null; segment: Exclude<Segment, "all">; total_count: number };
type Campaign = { id: string; title: string; message: string; created_at: string; has_image: boolean;
  sent: number; failed: number; pending: number; skipped: number; unknown: number; total_count: number };
const recipientStatus = {
  pending: "Pendente", sending: "Em processamento", sent: "Enviado", failed: "Falhou",
  skipped: "Ignorado", unknown: "Envio sem confirmação",
};
type Recipient = { id: number; name: string; phone: string; status: keyof typeof recipientStatus };

function Pagination({ page, size, total, update }: { page: number; size: number; total: number; update: (page: number) => void }) {
  if (!page && total <= size) return null;
  return <div className="flex items-center justify-between gap-2 py-2">
    <Button type="button" size="sm" variant="outline" disabled={!page} onClick={() => update(page - 1)}>Anterior</Button>
    <span className="text-sm text-muted-foreground">Página {page + 1}</span>
    <Button type="button" size="sm" variant="outline" disabled={(page + 1) * size >= total} onClick={() => update(page + 1)}>Próxima</Button>
  </div>;
}

export default function WhatsAppCampaigns() {
  const { user, restaurant, loading, logout } = useAuth();
  if (loading) return <p className="p-6" role="status">Carregando...</p>;
  if (!user) return <Navigate to="/entrar" replace />;
  if (!restaurant) return <Navigate to="/admin" replace />;
  return <AppShell restaurant={restaurant} onLogout={logout} title="Disparos de WhatsApp">
    <CampaignHistory key={restaurant.id} store={restaurant.id} />
  </AppShell>;
}

function CampaignHistory({ store }: { store: string }) {
  const client = useQueryClient();
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Campaign | null>(null);
  const connection = useQuery({
    queryKey: ["campaign-connection", store],
    queryFn: () => robot<{ connected: boolean }>(store, "status"),
  });
  const history = useQuery({
    queryKey: ["campaign-history", store, page],
    queryFn: () => robot<{ items: Campaign[] }>(store, "campaign-history", { page }),
    refetchInterval: query => query.state.data?.items.some(item => item.pending > 0) ? 30000 : false,
  });
  const campaigns = history.data?.items ?? [];
  const connected = connection.isSuccess && connection.data.connected;
  const canStart = connected && !connection.isError;
  const resume = useMutation({
    mutationFn: () => robot<{ queued: boolean }>(store, "campaign-resume"),
    onSuccess: () => { void client.invalidateQueries({ queryKey: ["campaign-history", store] }); },
  });

  return <div className="mx-auto w-full min-w-0 max-w-[1500px] space-y-5 p-4 sm:p-6 lg:p-8">
    <header className="flex flex-wrap items-start justify-between gap-5 rounded-2xl bg-slate-900 p-5 text-white sm:p-8">
      <div className="max-w-xl space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Disparos de WhatsApp</h1>
        <p className="text-slate-200">Envie comunicados e promoções aos clientes cadastrados e acompanhe cada campanha.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" asChild><Link to="/admin/robo-whatsapp">
          <MessageCircle className="mr-2 size-4" aria-hidden="true" />
          {connection.isPending ? "Verificando WhatsApp…" : connection.isError ? "Verificar conexão" :
            connected ? "WhatsApp conectado" : "Conectar WhatsApp"}
        </Link></Button>
        <Button disabled={!canStart} onClick={() => setCreating(true)}>
          <Send className="mr-2 size-4" aria-hidden="true" /> Novo disparo
        </Button>
      </div>
    </header>
    {connection.isError && <div className="flex flex-wrap items-center gap-2">
      <p role="alert" className="text-sm">{connection.error.message}</p>
      <Button size="sm" variant="outline" onClick={() => void connection.refetch()}>Verificar novamente</Button>
    </div>}
    <section className="space-y-3" aria-labelledby="campaign-history">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="campaign-history" className="text-lg font-semibold">Histórico de campanhas</h2>
        {canStart && (campaigns.length > 0 || page > 0) && <Button variant="outline" size="sm"
          disabled={resume.isPending} onClick={() => resume.mutate()}>Retomar pendentes</Button>}
      </div>
      {resume.isError && <p role="alert" className="text-sm">{resume.error.message}</p>}
      {resume.isSuccess && <p role="status" className="text-sm">{resume.data.queued ? "Fila acionada." : "Nenhuma campanha aguardando retomada."}</p>}
      {history.isPending && <p role="status">Carregando campanhas…</p>}
      {history.isError && <div className="flex flex-wrap items-center gap-2">
        <p role="alert" className="text-sm">{history.error.message}</p>
        <Button size="sm" variant="outline" onClick={() => void history.refetch()}>Tentar novamente</Button>
      </div>}
      {history.isSuccess && campaigns.length === 0 && <div className="rounded-xl border bg-card p-6 text-muted-foreground">Nenhuma campanha nesta página.</div>}
      {campaigns.length > 0 && <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[690px] text-left text-sm">
          <thead className="bg-muted/60"><tr>
            {["Campanha", "Criada em", "Enviados", "Falhas", "Pendentes", "Detalhes"].map(label => <th key={label} scope="col" className="px-4 py-3">{label}</th>)}
          </tr></thead>
          <tbody>{campaigns.map(campaign => <tr key={campaign.id} className="border-t">
            <td className="max-w-72 px-4 py-3"><p className="break-words font-semibold">{campaign.title}</p><p className="truncate text-muted-foreground">{campaign.message}</p></td>
            <td className="whitespace-nowrap px-4 py-3">{dateLabel(campaign.created_at, true)}</td>
            <td className="px-4 py-3 tabular-nums">{campaign.sent}</td>
            <td className="px-4 py-3 tabular-nums">{campaign.failed}</td>
            <td className="px-4 py-3 tabular-nums">{campaign.pending}</td>
            <td className="px-4 py-3"><Button variant="outline" size="sm" onClick={() => setSelected(campaign)}
              aria-label={`Ver campanha ${campaign.title}`}>Ver</Button></td>
          </tr>)}</tbody>
        </table>
      </div>}
      <Pagination page={page} size={25} total={campaigns[0]?.total_count ?? 0} update={setPage} />
    </section>

    {creating && <NewCampaign store={store} connected={canStart} close={() => setCreating(false)} onStarted={() => {
      setCreating(false);
      setPage(0);
      void client.invalidateQueries({ queryKey: ["campaign-history", store] });
    }} />}
    {selected && <CampaignDetails store={store} campaign={campaigns.find(item => item.id === selected.id) ?? selected} close={() => setSelected(null)} />}
  </div>;
}

function NewCampaign({ store, connected, close, onStarted }: { store: string; connected: boolean; close: () => void; onStarted: () => void }) {
  const [id] = useState(() => crypto.randomUUID());
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [segment, setSegment] = useState<Segment>("all");
  const [selected, setSelected] = useState<Record<string, Contact>>({});
  const [permission, setPermission] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => { setPage(0); setQuery(search); }, 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const contacts = useQuery({
    queryKey: ["campaign-contacts", store, query, segment, page],
    queryFn: () => robot<{ items: Contact[] }>(store, "campaign-contacts", { search: query, segment, page }),
  });
  const rows = contacts.data?.items ?? [];
  const chosen = Object.values(selected);
  const newRows = rows.filter(contact => !selected[contact.id]);
  const maxRecipients = 30;
  const fileError = image && (!["image/jpeg", "image/png", "image/webp"].includes(image.type) || image.size === 0 ||
    image.size > 2 * 1024 * 1024) ? "Escolha uma imagem JPG, PNG ou WebP de até 2 MB." : "";

  const start = useMutation({
    mutationFn: async () => {
      const attachment = image ? await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
        reader.readAsDataURL(image);
      }) : null;
      return robot<{ id: string }>(store, "campaign-start", {
        id, title, message, image: attachment, contacts: Object.keys(selected), permission,
      });
    },
    onSuccess: onStarted,
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (connected && permission && title.trim() && message.trim() && chosen.length && !fileError && !start.isPending) start.mutate();
  };
  const toggle = (contact: Contact) => setSelected(previous => {
    const next = { ...previous };
    if (next[contact.id]) delete next[contact.id];
    else if (Object.keys(next).length < maxRecipients) next[contact.id] = contact;
    return next;
  });

  return <Dialog open onOpenChange={open => { if (!open && !start.isPending) close(); }}>
    <DialogContent className="max-h-[90dvh] max-w-4xl overflow-y-auto">
      <DialogHeader><DialogTitle>Novo disparo</DialogTitle>
        <DialogDescription>Selecione até 30 contatos. O envio respeita um intervalo de 72 horas entre campanhas recebidas pelo mesmo número.</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <fieldset className="min-w-0 space-y-4" disabled={start.isPending}>
          <label className="block space-y-1 text-sm font-medium">
            Nome interno da campanha
            <Input className="mt-1" value={title} maxLength={120} required onChange={event => setTitle(event.target.value)} />
          </label>
          <div className="space-y-1">
            <label htmlFor="campaign-message" className="text-sm font-medium">Mensagem</label>
            <Textarea id="campaign-message" className="min-h-24" value={message} maxLength={850} required
              onChange={event => setMessage(event.target.value)} placeholder="Olá, [nome]! Temos novidades no cardápio." />
            <p className="text-xs text-muted-foreground">[nome] insere o primeiro nome do cliente. O envio inclui a opção de responder SAIR.</p>
          </div>
          <label className="block space-y-1 text-sm font-medium">
            Foto (opcional)
            <Input className="mt-1" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setImage(event.target.files?.[0] ?? null)} />
          </label>
          {fileError && <p role="alert" className="text-sm text-destructive">{fileError}</p>}
          <section className="space-y-2 border-t pt-4" aria-labelledby="campaign-recipients">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="campaign-recipients" className="font-semibold">Selecionar clientes <Badge variant="secondary">{chosen.length}</Badge></h3>
              <Button type="button" size="sm" variant="outline" disabled={newRows.length === 0 ||
                chosen.length >= maxRecipients || query !== search}
                onClick={() => setSelected(previous => ({ ...previous, ...Object.fromEntries(newRows.slice(0, maxRecipients - chosen.length).map(contact => [contact.id, contact])) }))}>
                Adicionar desta página
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input aria-label="Buscar clientes" placeholder="Nome ou telefone" value={search} maxLength={100} onChange={event => setSearch(event.target.value)} />
              <select aria-label="Faixa da última compra" value={segment}
                className="h-10 min-w-0 rounded-md border bg-background px-3 text-sm"
                onChange={event => { setSegment(event.target.value as Segment); setPage(0); }}>
                {Object.entries(segments).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
              </select>
            </div>
            {(contacts.isPending || query !== search) && <p role="status" className="text-sm">Buscando clientes…</p>}
            {contacts.isError && <div className="flex items-center gap-2">
              <p role="alert" className="text-sm">{contacts.error.message}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => void contacts.refetch()}>Tentar novamente</Button>
            </div>}
            {contacts.isSuccess && query === search && <>
              {rows.length === 0 && <p className="rounded-lg border p-3 text-sm text-muted-foreground">Nenhum cliente encontrado nesta página.</p>}
              {rows.length > 0 && <ul className="max-h-56 divide-y overflow-y-auto rounded-lg border">
                {rows.map(contact => <li key={contact.id}>
                  <label className="flex cursor-pointer items-center justify-between gap-2 p-3 text-sm hover:bg-muted/50">
                    <span className="min-w-0 break-words"><strong>{contact.name}</strong><br />
                      <span className="text-muted-foreground">{maskCustomerPhone(contact.phone)} · {segments[contact.segment].split(" · ")[0]}</span>
                    </span>
                    <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={Boolean(selected[contact.id])}
                      disabled={!selected[contact.id] && chosen.length >= maxRecipients} onChange={() => toggle(contact)} />
                  </label>
                </li>)}
              </ul>}
            </>}
            <Pagination page={page} size={50} total={rows[0]?.total_count ?? 0} update={setPage} />
            {chosen.length > 0 && <div className="space-y-2 rounded-lg bg-muted/40 p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Selecionados ({chosen.length})</p>
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelected({})}>Limpar seleção</Button>
              </div>
              <ul className="flex max-h-28 flex-wrap gap-2 overflow-y-auto">
                {chosen.map(contact => <li key={contact.id}>
                  <button type="button" className="rounded-md border bg-background px-2 py-1 text-sm"
                    aria-label={`Remover ${contact.name} (${maskCustomerPhone(contact.phone)})`} onClick={() => toggle(contact)}>{contact.name} ×</button>
                </li>)}
              </ul>
            </div>}
            {chosen.length >= maxRecipients && <p className="text-sm text-muted-foreground">Limite de {maxRecipients} contatos por campanha atingido.</p>}
          </section>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" required checked={permission}
              onChange={event => setPermission(event.target.checked)} />
            Os contatos selecionados autorizaram receber comunicados e promoções desta loja pelo WhatsApp.
          </label>
        </fieldset>
        {!connected && <p role="alert" className="text-sm">Conecte o WhatsApp da loja para iniciar o disparo.</p>}
        {start.isError && <p role="alert" className="text-sm text-destructive">{start.error.message}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={start.isPending} onClick={close}>Cancelar</Button>
          <Button type="submit" disabled={!connected || !title.trim() || !message.trim() || !chosen.length || !permission || Boolean(fileError) || start.isPending}>
            {start.isPending ? "Iniciando…" : "Iniciar disparo"}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}

function CampaignDetails({ store, campaign, close }: { store: string; campaign: Campaign; close: () => void }) {
  const [page, setPage] = useState(0);
  const details = useQuery({
    queryKey: ["campaign-details", store, campaign.id, page],
    queryFn: () => robot<{ items: Recipient[]; image: string | null; total: number }>(store, "campaign-details", { id: campaign.id, page }),
    refetchInterval: campaign.pending > 0 ? 30000 : false,
  });
  return <Dialog open onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="break-words">{campaign.title}</DialogTitle>
        <DialogDescription>{dateLabel(campaign.created_at, true)}</DialogDescription>
      </DialogHeader>
      <p className="whitespace-pre-wrap break-words rounded-lg bg-muted p-3 text-sm">{campaign.message}</p>
      {details.data?.image && <img src={details.data.image} alt="Foto anexada à campanha" className="max-h-56 w-full rounded-lg object-contain" />}
      <p className="text-sm text-muted-foreground">{campaign.sent} enviados · {campaign.failed} falhas · {campaign.pending} pendentes · {campaign.skipped} ignorados · {campaign.unknown} sem confirmação</p>
      {details.isPending && <p role="status">Carregando destinatários…</p>}
      {details.isError && <div className="flex items-center gap-2">
        <p role="alert" className="text-sm">{details.error.message}</p>
        <Button size="sm" variant="outline" onClick={() => void details.refetch()}>Tentar novamente</Button>
      </div>}
      {details.data && <ul className="divide-y rounded-lg border">
        {details.data.items.map(recipient => <li key={recipient.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
          <span>{recipient.name} · {maskCustomerPhone(recipient.phone)}</span>
          <Badge variant="secondary">{recipientStatus[recipient.status]}</Badge>
        </li>)}
      </ul>}
      <Pagination page={page} size={50} total={details.data?.total ?? 0} update={setPage} />
    </DialogContent>
  </Dialog>;
}
