export interface DisplayPrices {
  price: number;
  starting_price?: number | null;
  previous_price?: number | null;
}

export function productDisplayPrice(product: DisplayPrices) {
  return product.starting_price ?? product.price;
}

export function validateDisplayPrices(product: DisplayPrices): string | null {
  if (product.starting_price != null && (!Number.isFinite(product.starting_price) || product.starting_price <= 0)) {
    return 'O valor “A partir de” deve ser maior que zero.';
  }
  if (product.previous_price != null && (!Number.isFinite(product.previous_price) || product.previous_price <= productDisplayPrice(product))) {
    return 'O preço anterior deve ser maior que o preço exibido no cardápio.';
  }
  return null;
}