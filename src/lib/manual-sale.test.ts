import { describe, expect, it } from 'vitest';
import { manualSaleTotals, validChangeFor } from './manual-sale';
describe('ajustes de pedidos manuais', () => {
  it('calcula percentuais somente nos produtos, preservando a entrega', () => expect(manualSaleTotals(100, 8, 10, 5)).toEqual({ discount: 10, surcharge: 5, total: 103 }));
  it('aceita valores em reais separados', () => expect(manualSaleTotals(100, 8, 12, 3, 'fixed', 'fixed')).toEqual({ discount: 12, surcharge: 3, total: 99 }));
  it('permite misturar reais e porcentagem', () => expect(manualSaleTotals(80, 8, 5, 10, 'fixed', 'percent')).toEqual({ discount: 5, surcharge: 8, total: 91 }));
  it('não cobra entrega na retirada', () => expect(manualSaleTotals(50, 0, 0, 0).total).toBe(50));
  it('arredonda os ajustes em centavos', () => expect(manualSaleTotals(19.9, 8, 5, 0).discount).toBe(1));
  it('não permite desconto acima dos produtos nem percentuais inválidos', () => { expect(() => manualSaleTotals(10, 8, 11, 0, 'fixed')).toThrow(); expect(() => manualSaleTotals(10, 0, 101, 0)).toThrow(); expect(() => manualSaleTotals(10, 0, 0, -1)).toThrow(); });
  it('troco somente em dinheiro, sem valor menor que o total', () => { expect(validChangeFor('cash', 100, 75)).toBe(true); expect(validChangeFor('cash', 50, 75)).toBe(false); expect(validChangeFor('pix', 100, 75)).toBe(false); expect(validChangeFor('pix', null, 75)).toBe(true); });
});
