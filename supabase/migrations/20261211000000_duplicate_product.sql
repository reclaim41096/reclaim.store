-- Copies a product with its photos, options and variants in one transaction.
-- SECURITY INVOKER: existing RLS policies still apply to the caller.
create or replace function public.duplicate_product(source_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  src public.products%rowtype;
  new_id uuid;
  base_slug text;
  new_slug text;
  new_name text;
  n int := 1;
  opt record;
  val record;
  var record;
  new_opt_id uuid;
  new_val_id uuid;
  new_var_id uuid;
  new_sku text;
  sku_n int;
  value_map jsonb := '{}'::jsonb;
  i int := 0;
begin
  select * into src from public.products where id = source_id;
  if not found then
    raise exception 'Product not found';
  end if;

  base_slug := regexp_replace(src.slug, '-copy(-[0-9]+)?$', '') || '-copy';
  new_slug := base_slug;
  while exists (select 1 from public.products where slug = new_slug) loop
    n := n + 1;
    new_slug := base_slug || '-' || n;
  end loop;
  new_name := regexp_replace(src.name, ' \(Copy( [0-9]+)?\)$', '')
    || case when n = 1 then ' (Copy)' else ' (Copy ' || n || ')' end;

  insert into public.products (category_id, slug, name, description, sku_prefix, cover_image_url,
    base_price, wholesale_price, wholesale_available, status, weight_g)
  values (src.category_id, new_slug, new_name, src.description, src.sku_prefix, src.cover_image_url,
    src.base_price, src.wholesale_price, src.wholesale_available, 'draft', src.weight_g)
  returning id into new_id;

  insert into public.product_images (product_id, url, position)
  select new_id, url, position from public.product_images where product_id = source_id;

  for opt in select * from public.product_options where product_id = source_id order by position loop
    insert into public.product_options (product_id, name, position)
    values (new_id, opt.name, opt.position) returning id into new_opt_id;

    for val in select * from public.product_option_values where option_id = opt.id order by position loop
      insert into public.product_option_values (option_id, value, position)
      values (new_opt_id, val.value, val.position) returning id into new_val_id;
      value_map := value_map || jsonb_build_object(val.id::text, new_val_id);
    end loop;
  end loop;

  for var in select * from public.product_variants where product_id = source_id order by created_at, id loop
    new_sku := null;
    if var.sku is not null then
      sku_n := 1;
      new_sku := var.sku || '-C';
      while exists (select 1 from public.product_variants where sku = new_sku) loop
        sku_n := sku_n + 1;
        new_sku := var.sku || '-C' || sku_n;
      end loop;
    end if;

    i := i + 1;
    insert into public.product_variants (product_id, sku, price, stock, image_url, price_unit, created_at)
    values (new_id, new_sku, var.price, var.stock, var.image_url, var.price_unit,
      now() + i * interval '1 microsecond')
    returning id into new_var_id;

    insert into public.variant_option_values (variant_id, option_value_id)
    select new_var_id, (value_map ->> option_value_id::text)::uuid
    from public.variant_option_values where variant_id = var.id;
  end loop;

  return new_id;
end;
$$;

revoke execute on function public.duplicate_product(uuid) from public, anon;
grant execute on function public.duplicate_product(uuid) to authenticated;
