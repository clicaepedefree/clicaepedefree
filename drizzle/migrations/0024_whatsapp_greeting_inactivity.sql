ALTER TABLE public.whatsapp_robot_contacts
  ADD COLUMN last_inbound_at timestamptz,
  ADD COLUMN last_inbound_event_key text;

CREATE FUNCTION public.enqueue_whatsapp_conversation_reply(
  _restaurant_id uuid, _phone text, _profile_name text, _event_key text,
  _received_at timestamptz, _welcome text, _reply text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  contact public.whatsapp_robot_contacts%ROWTYPE;
  previous_activity timestamptz;
  received_at timestamptz := least(coalesce(_received_at, now()), now());
  outgoing text;
  sending_welcome boolean;
  queued bigint;
BEGIN
  INSERT INTO public.whatsapp_robot_contacts (restaurant_id, phone, profile_name)
  VALUES (_restaurant_id, _phone, _profile_name)
  ON CONFLICT (restaurant_id, phone) DO NOTHING;

  SELECT c.* INTO contact FROM public.whatsapp_robot_contacts c
  WHERE c.restaurant_id = _restaurant_id AND c.phone = _phone
  FOR UPDATE;

  IF contact.last_inbound_event_key = _event_key OR EXISTS (
    SELECT 1 FROM public.whatsapp_robot_outbox o WHERE o.restaurant_id = _restaurant_id AND o.event_key = _event_key
  ) THEN RETURN false; END IF;

  previous_activity := coalesce(contact.last_inbound_at, contact.last_auto_reply_at);
  IF received_at < contact.last_inbound_at THEN RETURN false; END IF;

  UPDATE public.whatsapp_robot_contacts c SET
    profile_name = coalesce(nullif(_profile_name, ''), c.profile_name),
    last_inbound_at = received_at,
    last_inbound_event_key = _event_key
  WHERE c.restaurant_id = _restaurant_id AND c.phone = _phone;

  sending_welcome := _welcome IS NOT NULL AND
    (previous_activity IS NULL OR received_at - previous_activity >= interval '6 hours');
  IF sending_welcome THEN
    outgoing := _welcome;
  ELSIF _reply IS NOT NULL AND
    (contact.last_auto_reply_at IS NULL OR contact.last_auto_reply_at <= now() - interval '5 minutes') THEN
    outgoing := _reply;
  END IF;

  IF outgoing IS NULL THEN RETURN false; END IF;
  INSERT INTO public.whatsapp_robot_outbox (restaurant_id, phone, event_key, message)
  VALUES (_restaurant_id, _phone, _event_key, outgoing)
  ON CONFLICT (restaurant_id, event_key) DO NOTHING RETURNING id INTO queued;

  IF queued IS NOT NULL AND NOT sending_welcome THEN
    UPDATE public.whatsapp_robot_contacts c SET last_auto_reply_at = now()
    WHERE c.restaurant_id = _restaurant_id AND c.phone = _phone;
  END IF;
  RETURN queued IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.enqueue_whatsapp_conversation_reply(uuid,text,text,text,timestamptz,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_whatsapp_conversation_reply(uuid,text,text,text,timestamptz,text,text) TO service_role;
