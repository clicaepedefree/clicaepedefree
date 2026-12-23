import { ProductCard } from "./ProductCard";

interface Category {
  id: string;
  name: string;
  display_order: number;
}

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

interface MenuCategoriesProps {
  categories: Category[];
  getProductsByCategory: (categoryId: string) => Product[];
  cart: { [key: string]: { quantity: number; addons: any[]; unitPrice: number } };
  onProductClick: (product: Product) => void;
  onRemoveFromCart: (cartKey: string) => void;
}

export function MenuCategories({ 
  categories, 
  getProductsByCategory, 
  cart, 
  onProductClick, 
  onRemoveFromCart 
}: MenuCategoriesProps) {
  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const categoryProducts = getProductsByCategory(category.id);
        
        if (categoryProducts.length === 0) return null;

        return (
          <div key={category.id} id={`category-${category.id}`} className="space-y-4 scroll-mt-20">
            <h2 className="text-lg font-bold">{category.name}</h2>
            
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {categoryProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  cart={cart}
                  onProductClick={onProductClick}
                  onRemoveFromCart={onRemoveFromCart}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}