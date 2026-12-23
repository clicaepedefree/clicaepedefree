// @ts-expect-error bun test runtime module
import { describe, expect, test } from 'bun:test';
import { productDisplayPrice, validateDisplayPrices } from './product-pricing';

describe('preços de exibição', () => {
  test('anuncia o valor inicial sem alterar o preço base de cobrança', () => {
    const product = { price: 0, starting_price: 25 };
    expect(productDisplayPrice(product)).toBe(25);
    expect(product.price + 30).toBe(30);
  });
  test('produtos existentes continuam exibindo o preço atual', () => {
    expect(productDisplayPrice({ price: 19.9 })).toBe(19.9);
  });
  test('preço anterior precisa ser maior que o atual', () => {
    expect(validateDisplayPrices({ price: 19.9, previous_price: 25 })).toBeNull();
    expect(validateDisplayPrices({ price: 19.9, previous_price: 19.9 })).not.toBeNull();
    expect(validateDisplayPrices({ price: 19.9, previous_price: 15 })).not.toBeNull();
  });
  test('promoção compara com o valor inicial quando informado', () => {
    expect(validateDisplayPrices({ price: 0, starting_price: 30, previous_price: 20 })).not.toBeNull();
    expect(validateDisplayPrices({ price: 0, starting_price: 30, previous_price: 40 })).toBeNull();
  });
  test('valor inicial deve ser positivo e campos podem ser removidos', () => {
    expect(validateDisplayPrices({ price: 0, starting_price: 0 })).not.toBeNull();
    expect(validateDisplayPrices({ price: 0, starting_price: -1 })).not.toBeNull();
    expect(validateDisplayPrices({ price: 10, starting_price: null, previous_price: null })).toBeNull();
  });
});