import { numberToCurrency } from '@/components/ui/currency-input';
import { DisplayPrices, productDisplayPrice } from '@/lib/product-pricing';

export function ProductPrice({ product }: { product: DisplayPrices }) {
  const current = productDisplayPrice(product);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
      {product.previous_price != null && product.previous_price > current && (
        <del className="text-sm font-normal text-muted-foreground" aria-label={`Preço anterior: R$ ${numberToCurrency(product.previous_price)}`}>
          R$ {numberToCurrency(product.previous_price)}
        </del>
      )}
      <span className="font-bold text-primary">
        {product.starting_price != null && <span className="text-sm font-medium">A partir de </span>}
        R$ {numberToCurrency(current)}
      </span>
    </span>
  );
}