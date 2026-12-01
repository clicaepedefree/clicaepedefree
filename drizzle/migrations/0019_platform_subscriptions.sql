CREATE TABLE public.platform_subscriptions (
  restaurant_id uuid PRIMARY KEY REFERENCES public.restaurants(id) ON DELETE CASCADE,
  trial_until timestamptz NOT NULL DEFAULT now() + interval '240 hours',
  plan text CHECK (plan IN ('monthly','annual')),
  paid_until timestamptz,
  manual_status text CHECK (manual_status IN ('pending','late','inactive'))
);

CREATE TABLE public.platform_subscription_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid REFERENCES public.restaurants(id) ON DELETE SET NULL,
  plan text NOT NULL CHECK (plan IN ('monthly','annual')),
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  source text NOT NULL CHECK (source IN ('validapay','manual')),
  provider_id text UNIQUE,
  pix_code text,
  qr_image text,
  expires_at timestamptz,
  paid_at timestamptz,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX platform_subscription_payments_store ON public.platform_subscription_payments(restaurant_id, created_at DESC);
CREATE INDEX platform_subscription_payments_paid ON public.platform_subscription_payments(paid_at) WHERE paid_at IS NOT NULL;

ALTER TABLE public.platform_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_subscription_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.platform_subscriptions, public.platform_subscription_payments FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.platform_subscriptions, public.platform_subscription_payments TO service_role;

-- Give existing shops a full transition period and honor any later legacy extension.
INSERT INTO public.platform_subscriptions(restaurant_id, trial_until)
SELECT id, greatest(now() + interval '240 hours', revenue_block_exempt_until) FROM public.restaurants;

CREATE FUNCTION public.platform_subscription_init()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.platform_subscriptions(restaurant_id) VALUES (NEW.id);
  RETURN NEW;
END $$;
CREATE TRIGGER platform_subscription_init AFTER INSERT ON public.restaurants
FOR EACH ROW EXECUTE FUNCTION public.platform_subscription_init();

CREATE FUNCTION public.platform_access_state(_blocked boolean, _status text, _paid timestamptz, _trial timestamptz)
RETURNS text LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT CASE WHEN _blocked IS TRUE THEN 'blocked'
    WHEN _status = 'inactive' THEN 'inactive'
    WHEN _status = 'late' THEN 'late'
    WHEN _paid > now() THEN 'active'
    WHEN _trial > now() THEN 'trial'
    WHEN _status = 'pending' THEN 'pending'
    WHEN _paid IS NOT NULL THEN 'late'
    ELSE 'expired' END
$$;

CREATE FUNCTION public.platform_subscription_allows_orders(_restaurant uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((
    SELECT public.platform_access_state(r.is_blocked, s.manual_status, s.paid_until, s.trial_until) IN ('active','trial')
    FROM public.restaurants r JOIN public.platform_subscriptions s ON s.restaurant_id = r.id
    WHERE r.id = _restaurant
  ), false)
$$;

CREATE FUNCTION public.platform_check_order_access()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NOT public.platform_subscription_allows_orders(NEW.restaurant_id) THEN
    RAISE EXCEPTION 'Esta loja está temporariamente indisponível para novos pedidos.' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER platform_check_order_access BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.platform_check_order_access();

CREATE FUNCTION public.platform_reserve_subscription_pix(_store uuid, _plan text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE charge public.platform_subscription_payments;
BEGIN
  PERFORM 1 FROM public.platform_subscriptions WHERE restaurant_id = _store FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Assinatura indisponível'; END IF;
  SELECT * INTO charge FROM public.platform_subscription_payments
  WHERE restaurant_id = _store AND plan = _plan AND source = 'validapay' AND paid_at IS NULL AND expires_at > now()
  ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN RETURN to_jsonb(charge) || '{"fresh":false}'::jsonb; END IF;
  INSERT INTO public.platform_subscription_payments(restaurant_id, plan, amount, source, expires_at)
  VALUES (_store, _plan, CASE _plan WHEN 'monthly' THEN 39.90 WHEN 'annual' THEN 199 END, 'validapay', now() + interval '10 minutes')
  RETURNING * INTO charge;
  RETURN to_jsonb(charge) || '{"fresh":true}'::jsonb;
END $$;

CREATE FUNCTION public.platform_confirm_subscription_pix(_provider text, _amount numeric)
RETURNS boolean LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE charge public.platform_subscription_payments;
BEGIN
  SELECT * INTO charge FROM public.platform_subscription_payments WHERE provider_id = _provider AND source = 'validapay' FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF charge.amount IS DISTINCT FROM _amount THEN RAISE EXCEPTION 'Valor da assinatura divergente' USING ERRCODE = '22023'; END IF;
  IF charge.paid_at IS NOT NULL THEN RETURN true; END IF;
  UPDATE public.platform_subscriptions SET plan = charge.plan, manual_status = CASE WHEN manual_status = 'inactive' THEN 'inactive' END,
    paid_until = greatest(paid_until, now()) + make_interval(hours => CASE charge.plan WHEN 'monthly' THEN 720 ELSE 8736 END)
    WHERE restaurant_id = charge.restaurant_id;
  UPDATE public.platform_subscription_payments SET paid_at = now() WHERE id = charge.id;
  RETURN true;
END $$;

CREATE FUNCTION public.platform_admin_adjust(_store uuid, _actor uuid, _plan text, _status text, _due timestamptz, _amount numeric, _id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  PERFORM 1 FROM public.platform_subscriptions WHERE restaurant_id = _store FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Assinatura indisponível'; END IF;
  IF _status = 'paid' THEN
    INSERT INTO public.platform_subscription_payments(id,restaurant_id,plan,amount,source,paid_at,recorded_by)
    VALUES (_id,_store,_plan,_amount,'manual',now(),_actor) ON CONFLICT (id) DO NOTHING;
    IF NOT FOUND THEN RETURN; END IF;
    UPDATE public.platform_subscriptions SET plan = _plan, paid_until = _due, manual_status = NULL WHERE restaurant_id = _store;
  ELSIF _status = 'trial' THEN
    UPDATE public.platform_subscriptions SET trial_until = _due, manual_status = NULL WHERE restaurant_id = _store;
  ELSIF _status = 'extend' THEN
    UPDATE public.platform_subscriptions SET plan = _plan, paid_until = _due, manual_status = NULL WHERE restaurant_id = _store;
  ELSE
    UPDATE public.platform_subscriptions SET plan = coalesce(_plan,plan), paid_until = coalesce(_due,paid_until),
      manual_status = _status WHERE restaurant_id = _store;
  END IF;
END $$;

CREATE FUNCTION public.platform_subscription_report()
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'stores', coalesce((SELECT jsonb_object_agg(s.restaurant_id, jsonb_build_object(
      'plan', s.plan, 'state', public.platform_access_state(r.is_blocked,s.manual_status,s.paid_until,s.trial_until),
      'paid_until', s.paid_until, 'trial_until', s.trial_until, 'manual_status', s.manual_status
    )) FROM public.platform_subscriptions s JOIN public.restaurants r ON r.id = s.restaurant_id), '{}'::jsonb),
    'total', coalesce(sum(p.amount),0),
    'month', coalesce(sum(p.amount) FILTER (WHERE p.paid_at >= date_trunc('month',now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo'),0)
  ) FROM public.platform_subscription_payments p WHERE p.paid_at IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.platform_subscription_init(), public.platform_check_order_access(),
  public.platform_reserve_subscription_pix(uuid,text), public.platform_confirm_subscription_pix(text,numeric),
  public.platform_admin_adjust(uuid,uuid,text,text,timestamptz,numeric,uuid), public.platform_subscription_report()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.platform_reserve_subscription_pix(uuid,text), public.platform_confirm_subscription_pix(text,numeric),
  public.platform_admin_adjust(uuid,uuid,text,text,timestamptz,numeric,uuid), public.platform_subscription_report() TO service_role;
REVOKE ALL ON FUNCTION public.platform_subscription_allows_orders(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.platform_subscription_allows_orders(uuid) TO anon, authenticated, service_role;

-- Keep old callers inert until all cached clients and deployed functions have rolled over.
CREATE OR REPLACE FUNCTION public.check_revenue_limits(target_time timestamptz DEFAULT now(), tz text DEFAULT 'America/Sao_Paulo')
RETURNS integer LANGUAGE sql SET search_path = '' AS $$ SELECT 0 $$;
DO $$
BEGIN
  IF to_regprocedure('public.check_revenue_limits(timestamptz)') IS NOT NULL THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION public.check_revenue_limits(target_time timestamptz DEFAULT now()) RETURNS integer LANGUAGE sql AS ''SELECT 0''';
  END IF;
  IF to_regprocedure('public.check_revenue_limits()') IS NOT NULL THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION public.check_revenue_limits() RETURNS integer LANGUAGE sql AS ''SELECT 0''';
  END IF;
  IF to_regclass('cron.job') IS NOT NULL THEN
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'check-revenue-limits-daily';
  END IF;
END $$;
