ALTER TABLE public.orders ADD COLUMN discount_mode text NOT NULL DEFAULT 'percent', ADD COLUMN surcharge_mode text NOT NULL DEFAULT 'percent', ADD COLUMN discount_value numeric NOT NULL DEFAULT 0, ADD COLUMN surcharge_value numeric NOT NULL DEFAULT 0;
CREATE FUNCTION public.create_manual_sale_adjusted(_restaurant_id uuid,_customer_id uuid,_fulfillment text,_details jsonb,_items jsonb,_delivery_fee numeric,_address text,_payment_method text,_observations text DEFAULT '',_source text DEFAULT 'panel',_change_for numeric DEFAULT NULL,_discount_mode text DEFAULT 'percent',_discount_value numeric DEFAULT 0,_surcharge_mode text DEFAULT 'percent',_surcharge_value numeric DEFAULT 0) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE oid uuid; sub numeric; fee numeric; discount numeric; surcharge numeric; final numeric;
BEGIN
IF _discount_mode IS NULL OR _surcharge_mode IS NULL OR _discount_mode NOT IN ('percent','fixed') OR _surcharge_mode NOT IN ('percent','fixed') THEN RAISE EXCEPTION 'Formato de ajuste inválido'; END IF;
IF _discount_value IS NULL OR _surcharge_value IS NULL OR NOT(_discount_value BETWEEN 0 AND 100000 AND _surcharge_value BETWEEN 0 AND 100000) OR (_discount_mode='percent' AND _discount_value>100) OR (_surcharge_mode='percent' AND _surcharge_value>100) THEN RAISE EXCEPTION 'Valor de ajuste inválido'; END IF;
oid:=public.create_manual_sale(_restaurant_id,_customer_id,_fulfillment,_details,_items,_delivery_fee,_address,_payment_method,_observations,_source,NULL,0,0);
SELECT subtotal,delivery_fee INTO sub,fee FROM public.orders WHERE id=oid;
discount:=CASE WHEN _discount_mode='percent' THEN round(sub*_discount_value/100,2) ELSE round(_discount_value,2) END;
surcharge:=CASE WHEN _surcharge_mode='percent' THEN round(sub*_surcharge_value/100,2) ELSE round(_surcharge_value,2) END;
IF discount>sub THEN RAISE EXCEPTION 'Desconto não pode exceder o subtotal dos produtos'; END IF;
final:=round(sub+fee-discount+surcharge,2);
IF NOT(final BETWEEN 0 AND 100000) THEN RAISE EXCEPTION 'Total inválido'; END IF;
IF _change_for IS NOT NULL AND (_payment_method<>'cash' OR NOT(_change_for BETWEEN final AND 100000)) THEN RAISE EXCEPTION 'Troco deve ser em dinheiro e maior ou igual ao total'; END IF;
UPDATE public.orders SET discount_mode=_discount_mode,surcharge_mode=_surcharge_mode,discount_value=_discount_value,surcharge_value=_surcharge_value,discount_percent=CASE WHEN _discount_mode='percent' THEN _discount_value ELSE 0 END,surcharge_percent=CASE WHEN _surcharge_mode='percent' THEN _surcharge_value ELSE 0 END,discount_amount=discount,surcharge_amount=surcharge,total=final,change_for=_change_for WHERE id=oid;
RETURN oid;
END $$;
REVOKE ALL ON FUNCTION public.create_manual_sale_adjusted(uuid,uuid,text,jsonb,jsonb,numeric,text,text,text,text,numeric,text,numeric,text,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_manual_sale_adjusted(uuid,uuid,text,jsonb,jsonb,numeric,text,text,text,text,numeric,text,numeric,text,numeric) TO authenticated,service_role;