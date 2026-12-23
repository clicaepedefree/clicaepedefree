import { MenuBag } from "@/components/menu/MenuBag";
import { DeliveryEstimate } from "@/components/menu/DeliveryEstimate";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { numberToCurrency } from "@/components/ui/currency-input";
import { ChevronRight, Home, Info, MapPin, Search, ShoppingBag } from "lucide-react";
import "./menu-mobile.css";
import { MenuCategories } from "@/components/menu/MenuCategories";
import { MenuEmptyState } from "@/components/menu/MenuEmptyState";
import { MenuHeader } from "@/components/menu/MenuHeader";
import { MenuLoadingState } from "@/components/menu/MenuLoadingState";
import { MenuNotFound } from "@/components/menu/MenuNotFound";
import { OrderConfirmationModal } from "@/components/menu/OrderConfirmationModal";
import { ProductAddonSelector } from "@/components/menu/ProductAddonSelector";
import { FeaturedProducts } from "@/components/menu/FeaturedProducts";
import { PixPaymentModal } from "@/components/menu/PixPaymentModal";
import { useCart } from "@/hooks/useCart";
import { useMenuData } from "@/hooks/useMenuData";
import { useState } from "react";
import { useParams } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  starting_price?: number | null;
  previous_price?: number | null;
  category_id: string;
  image_url?: string;
  is_active: boolean;
  is_featured?: boolean;
  display_order: number;
}

export default function Menu() {
  const { slug } = useParams<{ slug: string }>();
  const { restaurant, categories, products, loading, getProductsByCategory } = useMenuData(slug);
  const { cart, addToCart, removeFromCart, updateQuantity, removeItem, getCartTotal, sendWhatsAppOrder, generateWhatsAppMessage, clearCart, getCartItemsCount } = useCart();
  
  const [bagOpen, setBagOpen] = useState(false);
  const [returnToBag, setReturnToBag] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [fee, setFee] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addonSelectorOpen, setAddonSelectorOpen] = useState(false);
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);

  const [pixModalOpen, setPixModalOpen] = useState(false);
  const [pixOrderId, setPixOrderId] = useState<string | null>(null);
  const [pixAmount, setPixAmount] = useState(0);
  const [pendingWhatsApp, setPendingWhatsApp] = useState<{ address: any; payment: any; deliveryFee?: number } | null>(null);

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setAddonSelectorOpen(true);
  };

  const handleSendOrder = async (address: any, payment: any, deliveryFee?: number) => {
    const result = await sendWhatsAppOrder(restaurant, products, address, payment, deliveryFee);
    if (!result.orderId) return false;
    if (result.isPixOnline) {
      setPixOrderId(result.orderId);
      setPixAmount(result.total);
      setPendingWhatsApp({ address, payment, deliveryFee });
      setPixModalOpen(true);
      setConfirmationModalOpen(false);
    }
    return true;
  };

  const handlePixPaid = () => {
    if (restaurant && pendingWhatsApp) {
      const msg = generateWhatsAppMessage(
        restaurant, products,
        pendingWhatsApp.address,
        { ...pendingWhatsApp.payment, type: 'pix_online' },
        pendingWhatsApp.deliveryFee,
      );
      const url = `https://wa.me/${restaurant.whatsapp.replace(/\D/g, '')}?text=${msg}`;
      window.open(url, '_blank');
    }
    clearCart();
    setPixModalOpen(false);
    setPixOrderId(null);
    setPendingWhatsApp(null);
  };

  const handlePixExpired = () => {
    setPixModalOpen(false);
    setPixOrderId(null);
    setPendingWhatsApp(null);
  };

  if (loading) {
    return <MenuLoadingState />;
  }

  if (!restaurant) {
    return <MenuNotFound />;
  }

  const cartItemsCount = getCartItemsCount();

  const delivery = restaurant.delivery_enabled !== false;
  const unavailable = restaurant.is_blocked ? "Loja temporariamente indisponível" : !restaurant.is_open ? "Estabelecimento fechado" : null;
  const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
  const visibleProducts = products.filter(product => !query.trim() || normalize(`${product.name} ${product.description ?? ""}`).includes(normalize(query.trim())));
  const visibleCategories = categories.filter(item => (!category || item.id === category) && visibleProducts.some(product => product.category_id === item.id));
  const showDelivery = () => setDeliveryOpen(true);

  return (
    <div className="min-h-screen bg-muted/40 pb-24">
      <MenuHeader restaurantName={restaurant.name} logoUrl={restaurant.logo_url} bannerUrl={restaurant.banner_url}
        isOpen={restaurant.is_open} isBlocked={restaurant.is_blocked} onInfo={() => setInfoOpen(true)} />
      <main className="mx-auto max-w-5xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
        {delivery && <button type="button" onClick={showDelivery} className="flex min-h-12 w-full items-center gap-3 rounded-xl border bg-card px-4 text-left text-sm font-semibold hover:bg-muted">
          <MapPin className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="flex-1">{fee === null ? "Calcular taxa de entrega" : `Taxa estimada · R$ ${numberToCurrency(fee)}`}</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>}
        {!!categories.length && <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <select aria-label="Lista de categorias" className="h-11 min-w-0 max-w-[80%] rounded-lg border bg-card px-3 text-sm"
              value={category} onChange={event => setCategory(event.target.value)}>
              <option value="">Todas as categorias</option>
              {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <button type="button" aria-label={searchOpen ? "Fechar busca" : "Buscar produtos"} aria-expanded={searchOpen}
              onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) setQuery(""); }}
              className="grid size-11 place-items-center rounded-lg border bg-card"><Search className="size-5" aria-hidden="true" /></button>
          </div>
          {searchOpen && <input autoFocus aria-label="Nome do produto" placeholder="Buscar no cardápio" value={query}
            onChange={event => setQuery(event.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-sm" />}
        </div>}
        {!categories.length ? <MenuEmptyState /> : <>
          {!query.trim() && !category && <FeaturedProducts products={products} cart={cart} onProductClick={handleProductClick} />}
          {visibleCategories.length ? <MenuCategories categories={visibleCategories}
            getProductsByCategory={id => query.trim() ? visibleProducts.filter(product => product.category_id === id) : getProductsByCategory(id)} cart={cart}
            onProductClick={handleProductClick} onRemoveFromCart={removeFromCart} /> :
            <p role="status" className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">Nenhum produto encontrado.</p>}
        </>}
      </main>

      <nav aria-label="Navegação do cardápio" className="fixed inset-x-0 bottom-0 z-30 border-t bg-card shadow-[0_-4px_22px_#0f172a12]">
        <div className="mx-auto grid max-w-lg grid-cols-3 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => { setCategory(""); setQuery(""); setSearchOpen(false); window.scrollTo({ top: 0 }); }}
            className="flex min-h-11 flex-col items-center justify-center gap-1 text-xs font-medium"><Home className="size-5" aria-hidden="true" /> Início</button>
          <button type="button" onClick={() => setBagOpen(true)}
            className="relative flex min-h-11 flex-col items-center justify-center gap-1 text-xs font-semibold text-primary">
            <ShoppingBag className="size-5" aria-hidden="true" />
            <span>Sacola{cartItemsCount > 0 ? ` · ${cartItemsCount}` : ""}</span>
          </button>
          <button type="button" onClick={() => setInfoOpen(true)}
            className="flex min-h-11 flex-col items-center justify-center gap-1 text-xs font-medium"><Info className="size-5" aria-hidden="true" /> Informações</button>
        </div>
      </nav>

      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="w-[calc(100%-1.5rem)] rounded-xl">
          <DialogHeader><DialogTitle>{restaurant.name}</DialogTitle>
            <DialogDescription>{unavailable ?? "Aberto para pedidos"}</DialogDescription></DialogHeader>
          <p className="text-sm">{delivery ? "Entrega disponível" : "Entrega indisponível"} · {restaurant.pickup_enabled === false ? "Sem retirada" : "Retirada disponível"}</p>
          {restaurant.whatsapp && <a className="w-fit rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground"
            href={`https://wa.me/${restaurant.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>}
        </DialogContent>
      </Dialog>

      <MenuBag name={restaurant.name} products={products} cart={cart} subtotal={getCartTotal()} delivery={delivery} fee={fee}
        blocked={unavailable} open={bagOpen} close={() => setBagOpen(false)} onDelivery={() => {
          setBagOpen(false); setReturnToBag(true); showDelivery();
        }} onCheckout={() => { setBagOpen(false); setConfirmationModalOpen(true); }}
        onProduct={product => { setBagOpen(false); setReturnToBag(true); handleProductClick(product); }}
        onQuantity={updateQuantity} onRemove={removeItem} onClear={clearCart} />

      {deliveryOpen && <DeliveryEstimate store={restaurant.id} close={() => {
        setDeliveryOpen(false); if (returnToBag) setBagOpen(true); setReturnToBag(false);
      }} onEstimate={value => {
        setFee(value); setDeliveryOpen(false); if (returnToBag) setBagOpen(true); setReturnToBag(false);
      }} />}

      <OrderConfirmationModal
        open={confirmationModalOpen}
        onOpenChange={setConfirmationModalOpen}
        cart={cart}
        products={products}
        restaurant={restaurant}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onSendWhatsApp={handleSendOrder}
        getCartTotal={getCartTotal}
      />

      {selectedProduct && (
        <ProductAddonSelector
          product={selectedProduct}
          open={addonSelectorOpen}
          onOpenChange={next => {
            setAddonSelectorOpen(next);
            if (!next && returnToBag) { setBagOpen(true); setReturnToBag(false); }
          }}
          onAddToCart={addToCart}
        />
      )}

      <PixPaymentModal
        open={pixModalOpen}
        onOpenChange={(open) => { if (!open) handlePixExpired(); }}
        orderId={pixOrderId}
        amount={pixAmount}
        onPaid={handlePixPaid}
        onExpired={handlePixExpired}
      />
    </div>
  );
}