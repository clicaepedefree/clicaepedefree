import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
export type CustomerAddress = { id: string; address: string; number: string; complement: string; neighborhood: string; city: string; state: string };
const empty = { address: '', number: '', complement: '', neighborhood: '', city: '', state: '' };
const labels = { address: 'Rua *', number: 'Número *', complement: 'Complemento', neighborhood: 'Bairro', city: 'Cidade *', state: 'UF *' };
export function CustomerAddressDialog({ open, onOpenChange, restaurantId, customerId, onSaved }: { open: boolean; onOpenChange: (value: boolean) => void; restaurantId: string; customerId: string; onSaved: (address: CustomerAddress) => void }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setForm(empty); }, [open]);
  return <Dialog open={open} onOpenChange={value => !busy && onOpenChange(value)}><DialogContent><DialogHeader><DialogTitle>Novo endereço</DialogTitle><DialogDescription>Este endereço ficará salvo para próximos pedidos deste cliente.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={async event => {
    event.preventDefault();
    if (!form.address.trim() || !form.number.trim() || !form.city.trim() || !/^[A-Z]{2}$/.test(form.state)) { toast.error('Informe rua, número, cidade e UF.'); return; }
    setBusy(true);
    try {
      const values = Object.fromEntries(Object.entries(form).map(([key,value]) => [key,value.trim()])) as typeof form;
      const { data, error } = await supabase.from('customer_addresses').insert({ ...values, restaurant_id: restaurantId, customer_id: customerId }).select().single();
      if (error) throw error;
      onSaved(data); onOpenChange(false); toast.success('Endereço salvo');
    } catch { toast.error('Não foi possível salvar o endereço.'); } finally { setBusy(false); }
  }}><div className="grid grid-cols-2 gap-3">{(Object.keys(labels) as (keyof typeof empty)[]).map(field => <div key={field} className={field === 'address' ? 'col-span-2 space-y-1' : 'space-y-1'}><Label htmlFor={`address-${field}`}>{labels[field]}</Label><Input id={`address-${field}`} value={form[field]} disabled={busy} required={['address','number','city','state'].includes(field)} maxLength={field==='state'?2:field==='address'?300:field==='number'?30:field==='city'?80:100} onChange={event => setForm(previous => ({ ...previous,[field]:field==='state'?event.target.value.toUpperCase():event.target.value }))}/></div>)}</div><Button type="submit" disabled={busy}>{busy?'Salvando...':'Salvar endereço'}</Button></form></DialogContent></Dialog>;
}
