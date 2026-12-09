import { Store } from "lucide-react";

interface MenuHeaderProps {
  restaurantName: string;
  logoUrl?: string;
  bannerUrl?: string;
  isOpen?: boolean;
  isBlocked?: boolean;
  onInfo: () => void;
}

export function MenuHeader({ restaurantName, logoUrl, bannerUrl, isOpen, isBlocked, onInfo }: MenuHeaderProps) {
  return (
    <header className="mx-auto max-w-5xl">
      {bannerUrl && <img src={bannerUrl} alt="" className="h-44 w-full object-cover sm:h-64 sm:rounded-b-3xl" />}
      <div className={`relative mx-auto flex max-w-2xl flex-col items-center rounded-2xl border bg-card px-4 pb-5 text-center shadow-sm ${bannerUrl ? "-mt-8 mx-3 pt-2 sm:mx-auto" : "mx-3 mt-4 pt-4 sm:mx-auto"}`}>
        <div className={`grid size-20 place-items-center overflow-hidden rounded-full border-4 border-card bg-muted shadow-sm ${bannerUrl ? "-mt-10" : ""}`}>
          {logoUrl ? <img src={logoUrl} alt="" className="size-full object-cover" /> : <Store className="size-8 text-muted-foreground" aria-hidden="true" />}
        </div>
        <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{restaurantName}</h1>
        <button type="button" onClick={onInfo} className="min-h-10 px-2 text-sm text-muted-foreground underline-offset-4 hover:underline">Mais informações</button>
        <p className={`text-sm font-semibold ${isOpen && !isBlocked ? "text-emerald-700" : "text-destructive"}`}>
          {isBlocked ? "Temporariamente indisponível" : isOpen ? "Aberto para pedidos" : "Fechado no momento"}
        </p>
      </div>
    </header>
  );
}
