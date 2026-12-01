CREATE TABLE public.whatsapp_campaigns (
  id uuid PRIMARY KEY,
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 850),
  media text CHECK (octet_length(media) <= 2796204),
  media_type text CHECK (media_type IN ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((media IS NULL) = (media_type IS NULL))
);

CREATE INDEX whatsapp_campaign_history ON public.whatsapp_campaigns (restaurant_id, created_at DESC, id DESC);

CREATE TABLE public.whatsapp_campaign_recipients (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campaign_id uuid NOT NULL REFERENCES public.whatsapp_campaigns(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  name text NOT NULL,
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','skipped','unknown')),
  claimed_at timestamptz,
  sent_at timestamptz,
  UNIQUE (campaign_id, phone)
);

CREATE INDEX whatsapp_campaign_pending ON public.whatsapp_campaign_recipients (campaign_id, id) WHERE status = 'pending';
CREATE INDEX whatsapp_campaign_sending ON public.whatsapp_campaign_recipients (claimed_at) WHERE status = 'sending';
CREATE INDEX whatsapp_campaign_recent_delivery ON public.whatsapp_campaign_recipients (phone, sent_at DESC) WHERE status = 'sent';
CREATE INDEX whatsapp_campaign_recipient_history ON public.whatsapp_campaign_recipients (campaign_id, id);

CREATE TABLE public.whatsapp_campaign_opt_outs (
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  phone text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (restaurant_id, phone)
);

ALTER TABLE public.whatsapp_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_campaign_opt_outs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.whatsapp_campaigns, public.whatsapp_campaign_recipients,
  public.whatsapp_campaign_opt_outs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.whatsapp_campaigns, public.whatsapp_campaign_recipients,
  public.whatsapp_campaign_opt_outs TO service_role;

CREATE FUNCTION public.whatsapp_campaign_contacts(_store uuid, _search text, _segment text, _page integer)
RETURNS TABLE(id uuid, name text, phone text, last_order timestamptz, segment text, total_count bigint)
LANGUAGE sql STABLE SET search_path = '' AS $$
  WITH contacts AS (
    SELECT c.id, c.name, c.phone, purchase.last_order,
      CASE WHEN purchase.last_order IS NULL THEN 'never'
        WHEN purchase.last_order >= now() - interval '30 days' THEN 'active'
        WHEN purchase.last_order >= now() - interval '60 days' THEN 'risk'
        ELSE 'inactive' END AS segment
    FROM public.customers c
    LEFT JOIN LATERAL (
      SELECT o.created_at AS last_order FROM public.orders o
      WHERE o.restaurant_id = _store AND o.customer_id = c.id
        AND o.status = 'completed' AND o.payment_status IN ('pago', 'not_required')
      ORDER BY o.created_at DESC LIMIT 1
    ) purchase ON true
    WHERE c.restaurant_id = _store
      AND NOT EXISTS (SELECT 1 FROM public.whatsapp_campaign_opt_outs x WHERE x.restaurant_id = _store AND x.phone = c.phone)
      AND (_search = '' OR strpos(lower(c.name), lower(_search)) > 0 OR
        strpos(c.phone, nullif(regexp_replace(_search, '[^0-9]', '', 'g'), '')) > 0)
  )
  SELECT c.*, count(*) OVER () FROM contacts c
  WHERE _segment = 'all' OR c.segment = _segment
  ORDER BY lower(c.name), c.id LIMIT 50 OFFSET _page::bigint * 50
$$;

CREATE FUNCTION public.whatsapp_campaign_start(
  _id uuid, _store uuid, _title text, _message text, _media text, _media_type text, _contacts uuid[]
) RETURNS uuid LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE _inserted integer;
BEGIN
  IF coalesce(cardinality(_contacts), 0) NOT BETWEEN 1 AND 30 THEN
    RAISE EXCEPTION 'Selecione até 30 contatos' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.whatsapp_campaigns (id, restaurant_id, title, message, media, media_type)
  VALUES (_id, _store, _title, _message, _media, _media_type) ON CONFLICT (id) DO NOTHING;
  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.whatsapp_campaigns WHERE id = _id AND restaurant_id = _store) THEN
      PERFORM public.whatsapp_campaign_wake(_store);
      RETURN _id;
    END IF;
    RAISE EXCEPTION 'Campanha inválida' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.whatsapp_campaign_recipients (campaign_id, customer_id, name, phone)
  SELECT _id, c.id, c.name, c.phone FROM public.customers c
  WHERE c.restaurant_id = _store AND c.id = ANY (_contacts)
    AND NOT EXISTS (SELECT 1 FROM public.whatsapp_campaign_opt_outs x WHERE x.restaurant_id = _store AND x.phone = c.phone);
  GET DIAGNOSTICS _inserted = ROW_COUNT;
  IF _inserted = 0 OR _inserted <> cardinality(_contacts) THEN
    RAISE EXCEPTION 'A seleção contém contatos indisponíveis' USING ERRCODE = '22023';
  END IF;
  PERFORM public.whatsapp_campaign_wake(_store);
  RETURN _id;
END $$;

CREATE FUNCTION public.whatsapp_campaign_history(_store uuid, _page integer)
RETURNS TABLE(id uuid, title text, message text, created_at timestamptz, has_image boolean,
  sent bigint, failed bigint, pending bigint, skipped bigint, unknown bigint, total_count bigint)
LANGUAGE sql STABLE SET search_path = '' AS $$
  WITH page AS (
    SELECT c.id, c.title, c.message, c.created_at, c.media_type, count(*) OVER () AS total_count
    FROM public.whatsapp_campaigns c WHERE c.restaurant_id = _store
    ORDER BY c.created_at DESC, c.id DESC LIMIT 25 OFFSET _page::bigint * 25
  )
  SELECT c.id, c.title, c.message, c.created_at, c.media_type IS NOT NULL,
    totals.sent, totals.failed, totals.pending, totals.skipped, totals.unknown, c.total_count
  FROM page c CROSS JOIN LATERAL (
    SELECT count(*) FILTER (WHERE r.status = 'sent') AS sent,
      count(*) FILTER (WHERE r.status = 'failed') AS failed,
      count(*) FILTER (WHERE r.status IN ('pending', 'sending')) AS pending,
      count(*) FILTER (WHERE r.status = 'skipped') AS skipped,
      count(*) FILTER (WHERE r.status = 'unknown') AS unknown
    FROM public.whatsapp_campaign_recipients r WHERE r.campaign_id = c.id
  ) totals ORDER BY c.created_at DESC, c.id DESC
$$;

CREATE FUNCTION public.whatsapp_campaign_claim(_store uuid)
RETURNS TABLE(id bigint, campaign_id uuid, restaurant_id uuid, phone text, name text,
  customer_id uuid, message text, media_type text)
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(_store::text, 70017));
  UPDATE public.whatsapp_campaign_recipients r SET status = 'unknown'
    FROM public.whatsapp_campaigns c
    WHERE r.campaign_id = c.id AND c.restaurant_id = _store
      AND r.status = 'sending' AND r.claimed_at < now() - interval '5 minutes';
  IF EXISTS (
    SELECT 1 FROM public.whatsapp_campaign_recipients r
    JOIN public.whatsapp_campaigns c ON c.id = r.campaign_id
    WHERE c.restaurant_id = _store AND r.status = 'sending'
  ) THEN RETURN; END IF;
  RETURN QUERY
    WITH next AS (
      SELECT r.id FROM public.whatsapp_campaign_recipients r
      JOIN public.whatsapp_campaigns c ON c.id = r.campaign_id
      WHERE c.restaurant_id = _store AND r.status = 'pending'
      ORDER BY r.id LIMIT 1 FOR UPDATE OF r SKIP LOCKED
    )
    UPDATE public.whatsapp_campaign_recipients r SET status = 'sending', claimed_at = now()
      FROM next, public.whatsapp_campaigns c
      WHERE r.id = next.id AND c.id = r.campaign_id
      RETURNING r.id, r.campaign_id, c.restaurant_id, r.phone, r.name, r.customer_id, c.message, c.media_type;
END $$;

REVOKE ALL ON FUNCTION public.whatsapp_campaign_contacts(uuid,text,text,integer),
  public.whatsapp_campaign_start(uuid,uuid,text,text,text,text,uuid[]),
  public.whatsapp_campaign_history(uuid,integer), public.whatsapp_campaign_claim(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_campaign_contacts(uuid,text,text,integer),
  public.whatsapp_campaign_start(uuid,uuid,text,text,text,text,uuid[]),
  public.whatsapp_campaign_history(uuid,integer), public.whatsapp_campaign_claim(uuid) TO service_role;

CREATE FUNCTION public.whatsapp_campaign_wake(_store uuid)
RETURNS boolean LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE _token text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.whatsapp_campaign_recipients r
    JOIN public.whatsapp_campaigns c ON c.id = r.campaign_id
    WHERE c.restaurant_id = _store AND
      (r.status = 'pending' OR (r.status = 'sending' AND r.claimed_at < now() - interval '5 minutes'))
  ) THEN RETURN false; END IF;

  SELECT token INTO _token FROM public.whatsapp_robot_worker WHERE id = true;
  IF _token IS NULL THEN RAISE EXCEPTION 'Token do worker de WhatsApp indisponível'; END IF;

  PERFORM net.http_post(
    url := 'https://defowjmlqmheecydnyrj.supabase.co/functions/v1/whatsapp-robot/campaign-dispatch',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || _token, 'x-region', 'us-east-1'),
    body := jsonb_build_object('restaurantId', _store),
    timeout_milliseconds := 110000
  );
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.whatsapp_campaign_wake(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_campaign_wake(uuid) TO service_role;

CREATE FUNCTION public.whatsapp_campaign_recent(_store uuid, _phone text)
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.whatsapp_campaign_recipients r
    JOIN public.whatsapp_campaigns c ON c.id = r.campaign_id
    WHERE c.restaurant_id = _store AND r.phone = _phone AND r.status = 'sent'
      AND r.sent_at > now() - interval '72 hours'
  )
$$;
REVOKE ALL ON FUNCTION public.whatsapp_campaign_recent(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_campaign_recent(uuid,text) TO service_role;
