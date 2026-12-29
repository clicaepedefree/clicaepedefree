export function manualSaleTotals(subtotal: number, fee: number, discountPercent: number, surchargePercent: number, discountMode: 'percent' | 'fixed' = 'percent', surchargeMode: 'percent' | 'fixed' = 'percent') {
  if (![subtotal, fee, discountPercent, surchargePercent].every(Number.isFinite) || subtotal < 0 || fee < 0 || discountPercent < 0 || discountPercent > (discountMode === 'percent' ? 100 : 100000) || surchargePercent < 0 || surchargePercent > (surchargeMode === 'percent' ? 100 : 100000)) throw new Error('Confira os valores e percentuais (0 a 100).');
  const cents = Math.round(subtotal * 100);
  const discount = Math.round(discountMode === 'percent' ? cents * discountPercent / 100 : discountPercent * 100);
  const surcharge = Math.round(surchargeMode === 'percent' ? cents * surchargePercent / 100 : surchargePercent * 100);
  if (discount > cents) throw new Error('Desconto não pode exceder o subtotal dos produtos.');
  if (cents + Math.round(fee * 100) - discount + surcharge > 10000000) throw new Error('Total excede o limite.');
  return { discount: discount / 100, surcharge: surcharge / 100, total: (cents + Math.round(fee * 100) - discount + surcharge) / 100 };
}
export function validChangeFor(payment: string, change: number | null, total: number) {
  return change === null || (payment === 'cash' && Number.isFinite(change) && change >= total && change <= 100000);
}
