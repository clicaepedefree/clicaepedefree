import { ProductPrice } from "@/components/menu/ProductPrice";
import { CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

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
  display_order: number;
  is_featured?: boolean;
}

interface FeaturedProductsProps {
  products: Product[];
  cart: { [key: string]: { quantity: number; addons: any[]; unitPrice: number } };
  onProductClick: (product: Product) => void;
}

export function FeaturedProducts({ products, cart, onProductClick }: FeaturedProductsProps) {
  const featuredProducts = products.filter(p => p.is_featured);

  if (featuredProducts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold">Destaques</h2>
      </div>
      
      <div className="overflow-x-auto pb-2">
        <div className="flex gap-3" style={{ minWidth: 'min-content' }}>
          {featuredProducts.map((product) => {
            const totalQuantity = Object.entries(cart)
              .filter(([key]) => key.startsWith(product.id))
              .reduce((sum, [, item]) => sum + item.quantity, 0);

            return (
              <button type="button"
                key={product.id}
                className="w-40 shrink-0 self-stretch overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md sm:w-52"
                onClick={() => onProductClick(product)}
              >
                <CardContent className="p-0">
                  {product.image_url && (
                    <div className="relative w-full aspect-square">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      {totalQuantity > 0 && (
                        <Badge 
                          variant="default" 
                          className="absolute top-2 right-2 bg-primary text-primary-foreground shadow-lg"
                        >
                          {totalQuantity}
                        </Badge>
                      )}
                      <div className="absolute top-2 left-2">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      </div>
                    </div>
                  )}
                  
                  <div className="p-3 space-y-1">
                    <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                    {product.description && (
                      <p className="text-muted-foreground text-sm line-clamp-2">{product.description}</p>
                    )}
                    
                    <div className="pt-2">
                      <span className="text-base font-bold text-primary">
                        <ProductPrice product={product} />
                      </span>
                    </div>
                  </div>
                </CardContent>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
