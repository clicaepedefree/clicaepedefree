CREATE FUNCTION public.reorder_menu_categories(_restaurant_id uuid, _previous uuid[], _ordered uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  current_ids uuid[];
  updated_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT (
    coalesce(public.is_super_admin(), false) OR EXISTS (
      SELECT 1 FROM public.restaurants r WHERE r.id = _restaurant_id AND r.user_id = auth.uid()
    )
  ) THEN
    RAISE EXCEPTION 'Acesso negado' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(_restaurant_id::text, 22022));
  SELECT coalesce(array_agg(c.id ORDER BY c.display_order, c.id), '{}'::uuid[])
    INTO current_ids
    FROM public.categories c WHERE c.restaurant_id = _restaurant_id;

  IF current_ids IS DISTINCT FROM _previous THEN
    RAISE EXCEPTION 'A lista mudou. Atualize as categorias e tente novamente.' USING ERRCODE = '40001';
  END IF;
  IF _ordered IS NULL OR cardinality(_ordered) <> cardinality(current_ids) OR NOT (_ordered @> current_ids) THEN
    RAISE EXCEPTION 'Ordem de categorias inválida.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.categories c
    SET display_order = (position.ordinal - 1)::integer
    FROM unnest(_ordered) WITH ORDINALITY AS position(id, ordinal)
    WHERE c.restaurant_id = _restaurant_id AND c.id = position.id;
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> cardinality(current_ids) THEN
    RAISE EXCEPTION 'Não foi possível atualizar todas as categorias.' USING ERRCODE = '40001';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.reorder_menu_categories(uuid, uuid[], uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reorder_menu_categories(uuid, uuid[], uuid[]) TO authenticated;
