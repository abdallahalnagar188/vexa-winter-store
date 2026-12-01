-- 0002 — "before discount" price on products + color swatch data on order items.
--
-- 1. products.compare_at_price: the struck-through price shown next to the live
--    price on the storefront. NULL = no strikethrough.
-- 2. order_items.color_hex: snapshot of the variant's colour so the admin
--    dashboard can draw a real swatch next to the colour name instead of
--    showing bare text.

-- ============ 1. COMPARE-AT PRICE ============
alter table public.products
  add column if not exists compare_at_price integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'products_compare_at_price_check'
  ) then
    alter table public.products
      add constraint products_compare_at_price_check
      check (compare_at_price is null or compare_at_price > base_price);
  end if;
end $$;

-- ============ 2. ORDER ITEM COLOUR HEX ============
alter table public.order_items
  add column if not exists color_hex text;

-- Filled automatically on insert so both create_guest_order and
-- admin_create_manual_order snapshot the colour without needing a rewrite.
create or replace function public.fill_order_item_color_hex() returns trigger
language plpgsql
security definer
set search_path = public, pg_temp as $$
begin
  if new.color_hex is null and new.variant_id is not null then
    select v.color_hex into new.color_hex
    from public.product_variants v
    where v.id = new.variant_id;
  end if;

  if new.color_hex is null and new.product_id is not null then
    select v.color_hex into new.color_hex
    from public.product_variants v
    where v.product_id = new.product_id
      and lower(btrim(v.color_name)) = lower(btrim(new.color))
    limit 1;
  end if;

  return new;
end $$;

drop trigger if exists order_items_color_hex on public.order_items;
create trigger order_items_color_hex
  before insert on public.order_items
  for each row execute function public.fill_order_item_color_hex();

-- Backfill anything already on file.
update public.order_items oi
set color_hex = v.color_hex
from public.product_variants v
where oi.variant_id = v.id
  and oi.color_hex is null
  and v.color_hex is not null;
