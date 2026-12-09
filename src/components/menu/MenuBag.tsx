import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { numberToCurrency } from "@/components/ui/currency-input";
import { ChevronRight, MapPin, Minus, Plus } from "lucide-react";

type Item = { quantity: number; unitPrice: number; addons: { option?: { name?: string } }[]; observations?: string };
type Product = { id: string; name: string; price: number; image_url?: string };
const amount = (value: number) => `R$ ${numberToCurrency(value)}`;

export function MenuBag<T extends Product>({ name, products, cart, subtotal, delivery, fee, blocked, open, close, onDelivery, onCheckout, onProduct, onQuantity, onRemove, onClear }: {
  name: string; products: T[]; cart: Record<string, Item>; subtotal: number; delivery: boolean; fee: number | null;
  blocked: string | null; open: boolean; close: () => void; onDelivery: () => void; onCheckout: () => void;
  onProduct: (product: T) => void; onQuantity: (key: string, quantity: number) => void; onRemove: (key: string) => void; onClear: () => void;
}) {
  const entries = Object.entries(cart);
  const suggestions = products.filter(product => !entries.some(([key]) => key.startsWith(`${product.id}-`))).slice(0, 6);
  return <Dialog open={open} onOpenChange={next => { if (!next) close(); }}>
    <DialogContent className="menu-mobile-panel flex flex-col gap-0 overflow-hidden border bg-background p-0">
      <DialogHeader className="border-b px-4 py-4 pr-12 text-left">
        <DialogTitle>{name}</DialogTitle><DialogDescription>Sua sacola</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/45 p-4">
        {delivery && <button type="button" onClick={onDelivery} className="mb-4 flex min-h-12 w-full items-center gap-3 rounded-lg border bg-card px-3 text-left text-sm font-medium">
          <MapPin className="size-4 shrink-0" aria-hidden="true" /><span className="flex-1">{fee === null ? "Calcular taxa de entrega" : `Taxa estimada · ${amount(fee)}`}</span><ChevronRight className="size-4" aria-hidden="true" />
        </button>}
        <div className="space-y-2">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Itens do pedido</h3>
            {entries.length > 0 && <Button size="sm" variant="ghost" onClick={onClear}>Limpar sacola</Button>}</div>
          {!entries.length && <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">Sua sacola está vazia.</p>}
          {entries.map(([key, item]) => {
            const product = products.find(candidate => key.startsWith(`${candidate.id}-`));
            return <article key={key} className="rounded-lg border bg-card p-3">
              <div className="flex justify-between gap-3">
                <div className="min-w-0 space-y-1 text-sm"><h4 className="break-words font-semibold">{product?.name ?? "Produto indisponível"}</h4>
                  {item.addons.length > 0 && <p className="text-muted-foreground">{item.addons.map(addon => addon.option?.name).filter(Boolean).join(" · ")}</p>}
                  {item.observations && <p className="break-words text-muted-foreground">{item.observations}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2 text-sm font-semibold">{amount(item.unitPrice * item.quantity)}
                  {product?.image_url && <img src={product.image_url} alt="" className="size-12 rounded object-cover" loading="lazy" />}
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Button variant="outline" size="icon" className="size-9" disabled={item.quantity <= 1}
                  aria-label={`Diminuir ${product?.name ?? "quantidade"}`} onClick={() => onQuantity(key, item.quantity - 1)}><Minus className="size-4" /></Button>
                <span className="min-w-5 text-center text-sm tabular-nums">{item.quantity}</span>
                <Button variant="outline" size="icon" className="size-9"
                  aria-label={`Aumentar ${product?.name ?? "quantidade"}`} onClick={() => onQuantity(key, item.quantity + 1)}><Plus className="size-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => onRemove(key)}>Remover</Button>
              </div>
            </article>;
          })}
          <Button variant="outline" className="w-full" onClick={close}>Adicionar mais itens</Button>
        </div>
        {suggestions.length > 0 && <section className="mt-5 space-y-2">
          <h3 className="font-semibold">Peça também</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {suggestions.map(product => <button type="button" key={product.id} onClick={() => onProduct(product)}
              className="w-28 shrink-0 overflow-hidden rounded-lg border bg-card text-left text-sm">
              {product.image_url && <img src={product.image_url} alt="" loading="lazy" className="aspect-square w-full object-cover" />}
              <span className="block p-2"><span className="line-clamp-2">{product.name}</span><strong className="block pt-1">{amount(product.price)}</strong></span>
            </button>)}
          </div>
        </section>}
        <dl className="mt-4 space-y-2 rounded-lg border bg-card p-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{amount(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Entrega</dt><dd>{!delivery ? "Retirada" : fee === null ? "A calcular" : amount(fee)}</dd></div>
          <div className="flex justify-between border-t pt-2 font-bold"><dt>{delivery ? "Total estimado" : "Total"}</dt><dd>{amount(subtotal + (delivery ? fee ?? 0 : 0))}</dd></div>
        </dl>
      </div>
      <div className="border-t bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button className="h-12 w-full bg-slate-900 text-white hover:bg-slate-800" disabled={!!blocked || !entries.length || entries.some(([key]) => !products.some(product => key.startsWith(`${product.id}-`)))}
          onClick={onCheckout}>{blocked || "Continuar para o checkout"}</Button>
      </div>
    </DialogContent>
  </Dialog>;
}
