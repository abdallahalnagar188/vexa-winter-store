-- Homepage testimonials ("آراء عملائنا") — neo-style customer reviews carousel.
-- Safe to run more than once.

create table if not exists public.homepage_testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  handle text not null default '',
  media_url text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  poster_url text not null default '',
  quote_ar text not null default '',
  quote_en text not null default '',
  rating int not null default 5 check (rating between 1 and 5),
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists homepage_testimonials_order_idx
  on public.homepage_testimonials (display_order);

alter table public.homepage_testimonials enable row level security;
alter table public.homepage_testimonials force row level security;

drop policy if exists "testimonials_public_read" on public.homepage_testimonials;
create policy "testimonials_public_read" on public.homepage_testimonials
  for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists "testimonials_admin_write" on public.homepage_testimonials;
create policy "testimonials_admin_write" on public.homepage_testimonials
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- The homepage_* RLS policies call public.is_admin() in their USING clause for
-- anon. Without execute permission PostgREST answers 401
-- ("permission denied for function is_admin") and every CMS-driven homepage
-- section silently falls back to its hardcoded default.
grant execute on function public.is_admin() to anon, authenticated;

-- Brand contact number customers order on: 01022437824 (wa.me needs the
-- international form, 20 + the number without its leading 0).
insert into public.store_settings (key, value, is_public)
values ('whatsapp_number', '"201022437824"', true)
on conflict (key) do update
  set value = excluded.value, is_public = excluded.is_public;
