-- One dispatch per order. No customer data or provider credentials here.
create table public.uber_dispatches (
  order_id uuid primary key references public.orders(id) on delete restrict,
  restaurant_id uuid not null references public.restaurants(id),
  quote_id text not null,
  fingerprint text not null,
  fee integer not null check (fee >= 0),
  expires timestamptz not null,
  phase text not null check (phase in ('quoted','sending','active','delivered','canceled','returned')),
  delivery_id text unique,
  created_at timestamptz not null default now()
);
alter table public.uber_dispatches enable row level security;
revoke all on public.uber_dispatches from public, anon, authenticated;
grant select, insert, update on public.uber_dispatches to service_role;

-- Serialize dispatch with order edits and reject stale snapshots.
create function public.uber_claim(p_order uuid, p_quote text, p_hash text, p_snapshot jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id=p_order for update;
  if not found or to_jsonb(o) is distinct from p_snapshot or
     o.status is distinct from 'preparing' or o.payment_status is distinct from 'pago'
     or o.payment_method is distinct from 'pix_online' or o.refunded_at is not null
     or nullif(trim(o.address),'') is null then return false; end if;
  update public.uber_dispatches set phase='sending'
    where order_id=p_order and restaurant_id=o.restaurant_id and phase='quoted'
    and expires > now() and quote_id=p_quote and fingerprint=p_hash;
  return found;
end $$;
revoke all on function public.uber_claim(uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.uber_claim(uuid,text,text,jsonb) to service_role;
