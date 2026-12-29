import { UberDirect } from "./UberDirect";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { printStationReceipt, readPrintSettings } from "@/lib/qz-printing";
import { ManualOrderDialog } from "@/components/customers/ManualOrderDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  ShoppingCart,
  User,
  Phone,
  MapPin,
  Clock,
  Printer,
  Truck,
  CreditCard,
  CheckCircle,
  AlertTriangle,
  Search,
  Store,
  Bike,
  Inbox,
  CookingPot,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatPaymentMethod } from "@/lib/payment-labels";
import { toast } from "sonner";
import { COUNTER_CUSTOMER_NAME } from "@/lib/customers";
import { cn } from "@/lib/utils";

interface Order {
  id: string;
  restaurant_id?: string;
  order_number: number | null;
  customer_name: string;
  customer_phone: string;
  items: any;
  subtotal: number;
  delivery_fee: number;
  total: number;
  observations?: string;
  order_source?: string;
  fulfillment_type?: string;
  change_for?: number | null;
  discount_amount?: number;
  surcharge_amount?: number;
  address: string;
  payment_method: string;
  payment_status?: string | null;
  pix_paid_at?: string | null;
  status: string;
  created_at: string;
}

const formatOrderNumber = (order: Order) =>
  order.order_number ? `#${String(order.order_number).padStart(2, "0")}` : `#${order.id.slice(-8)}`;

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending_payment: { label: "Aguardando pagamento", className: "bg-amber-100 text-amber-700 border-amber-200" },
  new: { label: "Novo", className: "bg-blue-100 text-blue-700 border-blue-200" },
  preparing: { label: "Preparando", className: "bg-amber-100 text-amber-700 border-amber-200" },
  delivered: { label: "Em entrega", className: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  completed: { label: "Finalizado", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Cancelado", className: "bg-red-100 text-red-700 border-red-200" },
};

const OPEN_STATUSES = ["new", "preparing", "delivered"];

const ORDER_COLUMNS: { status: string; title: string; icon: LucideIcon; tone: string; empty: string }[] = [
  { status: "new", title: "Novos pedidos", icon: Inbox, tone: "border-t-blue-500", empty: "Nenhum pedido novo." },
  { status: "preparing", title: "Em preparação", icon: CookingPot, tone: "border-t-amber-500", empty: "Nenhum pedido em preparação." },
  { status: "delivered", title: "Em entrega", icon: Truck, tone: "border-t-indigo-500", empty: "Nenhum pedido saiu para entrega." },
  { status: "pending_payment", title: "Aguardando pagamento", icon: CreditCard, tone: "border-t-orange-500", empty: "Nenhum pedido aguardando pagamento." },
  { status: "completed", title: "Finalizados", icon: CheckCircle, tone: "border-t-emerald-500", empty: "Nenhum pedido finalizado." },
  { status: "cancelled", title: "Cancelados", icon: AlertTriangle, tone: "border-t-rose-500", empty: "Nenhum pedido cancelado." },
];
const escapeReceipt = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character] ?? character));
const autoEligibleAt = (order: Order) => {
  if (order.payment_method === "pix_online" && order.payment_status !== "pago") return 0;
  return Date.parse(order.pix_paid_at || order.created_at);
};
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const isDeliveryOrder = (order: Order) => Boolean(order.address?.trim()) || Number(order.delivery_fee) > 0;
const isCounterOrder = (order: Order) =>
  order.fulfillment_type === "counter" || (!order.fulfillment_type && order.customer_name === COUNTER_CUSTOMER_NAME && !order.customer_phone && !isDeliveryOrder(order));


interface OrdersKanbanProps {
  restaurant: any;
  storeControl?: ReactNode;
}

export function OrdersKanban({ restaurant, storeControl }: OrdersKanbanProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [refunding, setRefunding] = useState(false);
  const [filter, setFilter] = useState<string>("open");
  const [search, setSearch] = useState("");
  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [station, setStation] = useState(() => readPrintSettings(restaurant.id));
  const [printing, setPrinting] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const openedFrom = useRef<HTMLButtonElement>(null);

  const playNewOrderSound = () => {
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const beep = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration + 0.05);
      };
      beep(880, 0, 0.25);
      beep(1175, 0.28, 0.35);
    } catch (e) {
      console.warn("Audio playback failed:", e);
    }
  };

  const isVisibleOrder = (o: any) =>
    o && o.restaurant_id === restaurant.id &&
    (o.status === "new" || (o.payment_status === "pago" && o.status !== "cancelled"));

  useEffect(() => {
    setOrders([]);
    setStation(readPrintSettings(restaurant.id));
    setSelectedId(null);
    setCancelTarget(null);
    setManualOrderOpen(false);
    setLoading(true);
    setLoadFailed(false);
    fetchOrders(restaurant.id);
    const channel = supabase
      .channel("orders-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurant.id}` },
        (payload: any) => {
          const newRow = payload.new;
          const oldRow = payload.old;
          const becameVisible =
            (payload.eventType === "INSERT" && isVisibleOrder(newRow)) ||
            (payload.eventType === "UPDATE" && isVisibleOrder(newRow) && !isVisibleOrder(oldRow));
          if (becameVisible) {
            playNewOrderSound();
            toast.success("🔔 Novo pedido recebido!", {
              description: newRow?.customer_name ? `Cliente: ${newRow.customer_name}` : undefined,
              duration: 8000,
            });
          }
          fetchOrders(restaurant.id);
        },
      )
      .subscribe();

    const pollId = setInterval(() => fetchOrders(restaurant.id), 20000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(pollId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurant.id]);

  useEffect(() => {
    const reload = () => setStation(readPrintSettings(restaurant.id));
    window.addEventListener("storage", reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("storage", reload);
      window.removeEventListener("focus", reload);
    };
  }, [restaurant.id]);

  const fetchOrders = async (restaurantId = restaurant.id) => {
    try {
      const { data, error } = await supabase
        .from("secure_orders_view")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setOrders(data || []);
      setLoadFailed(false);
    } catch (error: any) {
      console.error("Erro ao buscar pedidos:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (
      newStatus === "cancelled" &&
      order?.payment_method === "pix_online" &&
      order?.payment_status === "pago"
    ) {
      setCancelTarget(order);
      return;
    }
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .eq("restaurant_id", restaurant.id);
      if (error) throw error;
      fetchOrders();
      toast.success("Status atualizado");
    } catch (error: any) {
      console.error("Erro ao atualizar status do pedido:", error);
      toast.error("Erro ao atualizar status");
    }
  };

  const handleConfirmRefund = async () => {
    if (!cancelTarget) return;
    setRefunding(true);
    try {
      const { data, error } = await supabase.functions.invoke("validapay-refund-order", {
        body: { order_id: cancelTarget.id, reason: "Pedido cancelado pela loja" },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success("Reembolso solicitado. O valor será estornado ao cliente.");
      setCancelTarget(null);
      fetchOrders();
    } catch (err: any) {
      console.error("Refund error:", err);
      toast.error(err?.message || "Falha ao processar reembolso");
    } finally {
      setRefunding(false);
    }
  };

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (filter === "open") list = list.filter((o) => OPEN_STATUSES.includes(o.status));
    else if (filter !== "all") list = list.filter((o) => o.status === filter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          formatOrderNumber(o).toLowerCase().includes(q) ||
          (o.customer_name || "").toLowerCase().includes(q) ||
          (o.customer_phone || "").toLowerCase().includes(q),
      );
    }
    return list;
  }, [orders, filter, search]);

  const selectedOrder = orders.find(order => order.id === selectedId);
  const totalValue = filteredOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const otherOrders = filter === "all"
    ? filteredOrders.filter(order => !ORDER_COLUMNS.some(column => column.status === order.status))
    : [];
  const columns = ORDER_COLUMNS.filter(column => filter === "all"
    ? OPEN_STATUSES.includes(column.status) || filteredOrders.some(order => order.status === column.status)
    : filter === "open" ? OPEN_STATUSES.includes(column.status) : filter === column.status);

  const refreshBoard = async () => {
    setRefreshing(true);
    try {
      await fetchOrders();
    } finally {
      setRefreshing(false);
    }
  };

  const generateReceiptHTML = (order: Order, width = 80) => {
    const orderType = isDeliveryOrder(order) ? "ENTREGA" : isCounterOrder(order) ? "PDV BALCÃO" : "RETIRADA";
    let itemsHTML = "";
    if (Array.isArray(order.items) && order.items.length > 0) {
      itemsHTML = order.items
        .map((item: any, index: number) => {
          const productName =
            item.productName || item.product_name || item.name || item.product?.name || `Produto #${index + 1}`;
          const unitPrice = Number(item.unitPrice || item.price || 0);
          const quantity = Number(item.quantity) || 1;
          const itemTotal = unitPrice * quantity;
          let addonsHTML = "";
          if (Array.isArray(item.addons) && item.addons.length > 0) {
            addonsHTML = item.addons
              .map((addon: any, ai: number) => {
                const an = addon.option?.name || addon.name || `Adicional ${ai + 1}`;
                const ap = Number(addon.option?.price || addon.price || 0);
                return `<div style="margin-left:5mm;display:flex;justify-content:space-between;font-size:10px;"><div>+ ${escapeReceipt(an)}</div><div>R$ ${(ap * quantity).toFixed(2)}</div></div>`;
              })
              .join("");
          }
          return `<div style="margin-bottom:1mm;"><div style="display:flex;justify-content:space-between;"><div>${quantity}x ${escapeReceipt(productName)}</div><div>R$ ${itemTotal.toFixed(2)}</div></div>${addonsHTML}</div>`;
        })
        .join("");
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Cupom ${escapeReceipt(formatOrderNumber(order))}</title><style>@page{margin:0}*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Courier New',monospace;font-size:12px;line-height:1.2;color:#000;background:#fff;padding:3mm;width:${width}mm;overflow-wrap:anywhere}.tc{text-align:center}.tb{font-weight:bold}.sep{border-top:1px dashed #000;margin:3mm 0}</style></head><body><div class="tc"><div class="tb" style="font-size:14px">${escapeReceipt(restaurant.name)}</div></div><div class="sep"></div><div class="tc"><div class="tb">CUPOM NÃO FISCAL</div><div>Pedido ${escapeReceipt(formatOrderNumber(order))}</div><div>${format(new Date(order.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}</div></div><div class="sep"></div><div class="tc tb">${orderType}</div>${order.customer_name ? `<div><div><strong>Cliente:</strong> ${escapeReceipt(order.customer_name)}</div>${order.customer_phone ? `<div><strong>Telefone:</strong> ${escapeReceipt(order.customer_phone)}</div>` : ""}${orderType === "ENTREGA" && order.address ? `<div><strong>Endereço:</strong> ${escapeReceipt(order.address)}</div>` : ""}</div>` : ""}<div class="sep"></div><div><div class="tb">ITENS:</div>${itemsHTML}</div><div class="sep"></div><div><div style="display:flex;justify-content:space-between"><div>Subtotal:</div><div>R$ ${Number(order.subtotal || 0).toFixed(2)}</div></div>${Number(order.delivery_fee || 0) > 0 ? `<div style="display:flex;justify-content:space-between"><div>Taxa de entrega:</div><div>R$ ${Number(order.delivery_fee).toFixed(2)}</div></div>` : ""}${Number(order.discount_amount) > 0 ? `<div>Desconto: R$ ${Number(order.discount_amount).toFixed(2)}</div>` : ""}${Number(order.surcharge_amount) > 0 ? `<div>Acréscimo: R$ ${Number(order.surcharge_amount).toFixed(2)}</div>` : ""}<div class="sep"></div><div style="display:flex;justify-content:space-between" class="tb"><div>TOTAL:</div><div>R$ ${Number(order.total || 0).toFixed(2)}</div></div></div>${order.payment_method ? `<div class="sep"></div><div><strong>Pagamento:</strong> ${escapeReceipt(formatPaymentMethod(order.payment_method))}</div>` : ""}${order.observations ? `<div class="sep"></div><div><strong>Observação:</strong> ${escapeReceipt(order.observations)}</div>` : ""}${order.change_for != null ? `<div>Troco para: R$ ${Number(order.change_for).toFixed(2)} — Troco: R$ ${(Number(order.change_for)-Number(order.total)).toFixed(2)}</div>` : ""}<div class="sep"></div><div class="tc"><div>Obrigado pela preferência!</div></div></body></html>`;
  };

  const printWithBrowser = (order: Order) => {
    const w = window.open("", "_blank");
    if (!w) {
      toast.error("Permita pop-ups para imprimir.");
      return;
    }
    w.onload = () => setTimeout(() => { if (!w.closed) { w.print(); w.close(); } }, 100);
    w.document.write(generateReceiptHTML(order, station.width));
    w.document.close();
  };

  const handlePrintReceipt = async (order: Order) => {
    if (!station.printer) { printWithBrowser(order); return; }
    setPrinting(true);
    try {
      await printStationReceipt(station, generateReceiptHTML(order, station.width), `Pedido ${formatOrderNumber(order)}`,
        () => localStorage.setItem(`qz-printed:${restaurant.id}:${order.id}`, "1"));
      toast.success("Comanda enviada à fila da impressora.");
    } catch {
      toast.error("Impressão não confirmada. Verifique a fila antes de reimprimir ou use o navegador.");
    } finally {
      setPrinting(false);
    }
  };

  useEffect(() => {
    if (!station.acceptSince && !station.printSince) return;
    let stopped = false;
    const pending = orders.filter(order => order.restaurant_id === restaurant.id &&
      ["new", "preparing"].includes(order.status) && autoEligibleAt(order) > 0);
    void (async () => {
      for (const order of [...pending].reverse()) {
        if (stopped) return;
        const eligible = autoEligibleAt(order);
        if (station.acceptSince && eligible >= station.acceptSince && order.status === "new") {
          let update = supabase.from("orders").update({ status: "preparing" })
            .eq("restaurant_id", restaurant.id).eq("id", order.id).eq("status", "new");
          if (order.payment_method === "pix_online") update = update.eq("payment_status", "pago");
          const { error } = await update;
          if (error) toast.error("Não foi possível aceitar o pedido automaticamente.", { id: `auto-accept:${order.id}` });
        }
        if (stopped || !station.printer || !station.printSince || eligible < station.printSince || !navigator.locks) continue;
        const marker = `qz-printed:${restaurant.id}:${order.id}`;
        await navigator.locks.request(marker, { ifAvailable: true }, async lock => {
          if (!lock || stopped) return;
          try {
            if (localStorage.getItem(marker)) return;
            await printStationReceipt(station, generateReceiptHTML(order, station.width), `Pedido ${formatOrderNumber(order)}`, () => {
              if (stopped) throw new Error("Estação fechada");
              localStorage.setItem(marker, "1");
            });
          } catch {
            if (!stopped) toast.error("Impressão automática não confirmada. Confira a fila e reimprima pelo pedido se necessário.", { id: marker });
          }
        });
      }
    })();
    return () => { stopped = true; };
    // The order feed and station preferences define the current automation batch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, restaurant.id, station]);

  const StatusBadge = ({ status }: { status: string }) => {
    const meta = STATUS_META[status] ?? { label: "Outro status", className: "border-border text-muted-foreground" };
    return (
      <Badge variant="outline" className={cn("font-medium border", meta.className)}>
        {meta.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando pedidos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-1">
      <div className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Gestor de Pedidos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {filteredOrders.length} {filteredOrders.length === 1 ? "pedido" : "pedidos"} · {money.format(totalValue)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => void refreshBoard()} disabled={refreshing} aria-label="Atualizar pedidos">
              <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden="true" />
            </Button>
            {storeControl}
            <Button asChild variant="outline" size="sm"><Link to="/admin/impressoras" className="gap-1.5">
              <Printer className="size-4" aria-hidden="true" /> Impressoras
            </Link></Button>
            <Button size="sm" className="gap-1.5" onClick={() => setManualOrderOpen(true)}>
              <Plus className="size-4" aria-hidden="true" /> Lançar pedido
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <div className="relative min-w-40 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden="true" />
            <Input ref={searchInput} aria-label="Buscar pedidos" placeholder="Número, nome ou telefone"
              value={search} onChange={event => setSearch(event.target.value)} className="h-9 pl-9" />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="h-9 w-auto max-w-full" aria-label="Filtrar por status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Abertos</SelectItem>
              <SelectItem value="all">Todos</SelectItem>
              {ORDER_COLUMNS.map(column => (
                <SelectItem key={column.status} value={column.status}>{column.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loadFailed && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          Não foi possível atualizar os pedidos. Use o botão Atualizar pedidos para tentar novamente.
        </p>
      )}

      <div className="grid min-w-0 gap-4 lg:flex-1 lg:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
        {[...columns, ...(otherOrders.length ? [{ status: "other", title: "Outros pedidos", icon: ShoppingCart, tone: "border-t-muted-foreground", empty: "" }] : [])].map(column => {
          const entries = column.status === "other" ? otherOrders : filteredOrders.filter(order => order.status === column.status);
          const Icon = column.icon;
          return (
            <section key={column.status} aria-labelledby={`order-column-${column.status}`}
              className={cn("min-w-0 overflow-hidden rounded-xl border border-t-4 bg-muted/40 shadow-sm", column.tone)}>
              <div className="flex items-center justify-between gap-2 border-b bg-card px-4 py-3">
                <h2 id={`order-column-${column.status}`} className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> {column.title}
                </h2>
                <Badge variant="secondary" className="tabular-nums" aria-label={`${entries.length} pedidos`}>{entries.length}</Badge>
              </div>
              <div className="min-h-32 space-y-2 p-3 lg:min-h-64">
                {!entries.length && (
                  <div className="flex flex-col items-center justify-center gap-2 py-6 text-center text-sm text-muted-foreground lg:py-12">
                    <Icon className="size-7 opacity-60" aria-hidden="true" />
                    <p>{loadFailed ? "Atualização indisponível." : search.trim() ? "Nenhum resultado nesta etapa." : column.empty}</p>
                  </div>
                )}
                {entries.map(order => {
                  const ModalityIcon = isDeliveryOrder(order) ? Bike : Store;
                  return (
                    <button key={order.id} type="button" aria-haspopup="dialog" onClick={event => {
                      openedFrom.current = event.currentTarget;
                      setSelectedId(order.id);
                    }} className="w-full rounded-lg border bg-card p-3 text-left shadow-sm transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                        <span className="flex items-center gap-2">
                          <ModalityIcon className="size-4 text-primary" aria-hidden="true" />
                          <span className="sr-only">Pedido </span>{formatOrderNumber(order)}
                        </span>
                        <span className="tabular-nums">{money.format(Number(order.total))}</span>
                      </span>
                      <span className="mt-1 block truncate text-sm">{order.customer_name || "Cliente"}</span>
                      <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" aria-hidden="true" />
                        {format(new Date(order.created_at), "dd/MM 'às' HH:mm", { locale: ptBR })}
                        <span aria-hidden="true">·</span> {isDeliveryOrder(order) ? "Entrega" : isCounterOrder(order) ? "PDV Balcão" : "Retirada"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <Sheet open={Boolean(selectedOrder)} onOpenChange={open => { if (!open) setSelectedId(null); }}>
        <SheetContent className="flex w-full max-w-none flex-col gap-0 p-0 sm:max-w-xl" onCloseAutoFocus={event => {
          event.preventDefault();
          (openedFrom.current?.isConnected ? openedFrom.current : searchInput.current)?.focus();
        }}>
          {selectedOrder && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 pr-12">
                <div>
                  <SheetTitle>Pedido {formatOrderNumber(selectedOrder)}</SheetTitle>
                  <SheetDescription>
                    Feito {format(new Date(selectedOrder.created_at), "dd/MM 'às' HH:mm", { locale: ptBR })}
                  </SheetDescription>
                </div>
                <StatusBadge status={selectedOrder.status} />
              </div>
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
                  {/* Tipo + Cliente */}
                  <div className="rounded-lg border border-border/50 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {isDeliveryOrder(selectedOrder) ? (
                        <>
                          <Truck className="h-4 w-4 text-primary" />
                          <span>Entrega (Delivery)</span>
                        </>
                      ) : (
                        <>
                          <Store className="h-4 w-4 text-primary" />
                          <span>{isCounterOrder(selectedOrder) ? "PDV Balcão" : "Retirada no local"}</span>
                        </>
                      )}
                    </div>
                    <Separator />
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedOrder.customer_name || "Não informado"}</span>
                      </div>
                      {!isCounterOrder(selectedOrder) && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedOrder.customer_phone || "Não informado"}</span>
                        </div>
                      )}
                      {isDeliveryOrder(selectedOrder) && selectedOrder.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span>{selectedOrder.address}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {import.meta.env.VITE_UBER_DIRECT === "true" && selectedOrder.address &&
                    selectedOrder.payment_method === "pix_online" && (
                      <UberDirect key={selectedOrder.id} order={selectedOrder.id} freight={Number(selectedOrder.delivery_fee || 0)} />
                    )}

                  {/* Itens */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Itens do pedido</h4>
                    <div className="space-y-2">
                      {selectedOrder.items?.map((item: any, index: number) => {
                        const name =
                          item.productName || item.product_name || item.name || item.product?.name || `Produto #${index + 1}`;
                        const qty = item.quantity || 1;
                        const unit = Number(item.unitPrice || item.price || 0);
                        return (
                          <div key={index} className="rounded-lg border border-border/50 p-3">
                            <div className="flex justify-between font-medium text-sm">
                              <span>
                                {qty}x {name}
                              </span>
                              <span>R$ {(unit * qty).toFixed(2).replace(".", ",")}</span>
                            </div>
                            {item.addons?.length > 0 && (
                              <div className="mt-2 space-y-0.5">
                                {item.addons.map((addon: any, ai: number) => (
                                  <div key={ai} className="flex justify-between text-xs text-muted-foreground">
                                    <span>+ {addon.option?.name || addon.name}</span>
                                    <span>R$ {Number(addon.option?.price || addon.price || 0).toFixed(2).replace(".", ",")}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {item.observations && (
                              <div className="mt-2 text-xs text-muted-foreground">
                                <strong>Obs:</strong> {item.observations}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {selectedOrder.observations && <div className="rounded-lg border p-3 text-sm whitespace-pre-wrap"><strong>Observação do pedido:</strong><p>{selectedOrder.observations}</p></div>}
                  {selectedOrder.fulfillment_type && <p className="text-xs text-muted-foreground">Modalidade: {{ delivery: 'Entrega', pickup: 'Retirada', counter: 'Balcão' }[selectedOrder.fulfillment_type]} · Origem: {{ panel: 'Painel', whatsapp: 'WhatsApp', phone: 'Telefone' }[selectedOrder.order_source || 'panel']}</p>}
                  {/* Resumo */}
                  <div className="rounded-lg border border-border/50 p-4 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>R$ {Number(selectedOrder.subtotal).toFixed(2).replace(".", ",")}</span>
                    </div>
                    {Number(selectedOrder.delivery_fee) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Taxa de entrega</span>
                        <span>R$ {Number(selectedOrder.delivery_fee).toFixed(2).replace(".", ",")}</span>
                      </div>
                    )}
                    {Number(selectedOrder.discount_amount) > 0 && <div className="flex justify-between"><span>Desconto</span><span>− {money.format(selectedOrder.discount_amount)}</span></div>}
                    {Number(selectedOrder.surcharge_amount) > 0 && <div className="flex justify-between"><span>Acréscimo</span><span>+ {money.format(selectedOrder.surcharge_amount)}</span></div>}
                    {selectedOrder.change_for != null && <div className="flex justify-between"><span>Troco para</span><span>{money.format(selectedOrder.change_for)} (troco: {money.format(selectedOrder.change_for - selectedOrder.total)})</span></div>}
                    <Separator className="my-2" />
                    <div className="flex justify-between font-semibold text-base">
                      <span>Total</span>
                      <span>R$ {Number(selectedOrder.total).toFixed(2).replace(".", ",")}</span>
                    </div>
                    {selectedOrder.payment_method && (
                      <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
                        <CreditCard className="h-3.5 w-3.5" />
                        <span>{formatPaymentMethod(selectedOrder.payment_method)}</span>
                        {selectedOrder.payment_method === "pix_online" && selectedOrder.payment_status === "pago" && (
                          <Badge className="h-5 px-1.5 text-[10px] bg-green-600 hover:bg-green-600 text-white">
                            <CheckCircle className="h-3 w-3 mr-0.5" /> Pago
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
              </div>

              {/* Actions */}
              <div className="border-t border-border/50 p-4 bg-muted/10 flex flex-wrap items-center gap-2">
                <Select
                  value={selectedOrder.status}
                  onValueChange={(v) => updateOrderStatus(selectedOrder.id, v)}
                >
                  <SelectTrigger className="h-9 w-auto" aria-label="Status do pedido">
                    <SelectValue placeholder="Alterar status" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedOrder.status === "pending_payment" && (
                      <SelectItem value="pending_payment" disabled>Aguardando pagamento</SelectItem>
                    )}
                    <SelectItem value="new">Novo</SelectItem>
                    <SelectItem value="preparing">Preparando</SelectItem>
                    <SelectItem value="delivered">Em entrega</SelectItem>
                    <SelectItem value="completed">Finalizado</SelectItem>
                    <SelectItem value="cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" disabled={printing} onClick={() => void handlePrintReceipt(selectedOrder)}>
                  <Printer className="h-4 w-4 mr-2" /> {printing ? "Enviando..." : "Imprimir"}
                </Button>
                {station.printer && <Button variant="ghost" size="sm" disabled={printing} onClick={() => printWithBrowser(selectedOrder)}>
                  Imprimir pelo navegador
                </Button>}
                <div className="flex-1" />
                {selectedOrder.status !== "completed" && selectedOrder.status !== "cancelled" && (
                  <Button
                    size="sm"
                    onClick={() => updateOrderStatus(selectedOrder.id, "completed")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" /> Finalizar pedido
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!cancelTarget} onOpenChange={(open) => !open && !refunding && setCancelTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Cancelar pedido pago e reembolsar?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget && (
                <>
                  Este pedido foi pago via PIX ({formatOrderNumber(cancelTarget)}) no valor de{" "}
                  <strong>R$ {Number(cancelTarget.total).toFixed(2)}</strong>. Ao confirmar, o valor será{" "}
                  <strong>estornado automaticamente</strong> para o cliente e descontado do seu saldo na Carteira.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={refunding}>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmRefund();
              }}
              disabled={refunding}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {refunding ? "Processando..." : "Cancelar e reembolsar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ManualOrderDialog
        key={restaurant.id}
        open={manualOrderOpen}
        onOpenChange={setManualOrderOpen}
        restaurantId={restaurant.id}
        onCreated={() => {
          setFilter("open");
          setSearch("");
          void fetchOrders();
        }}
      />
    </div>
  );
}
