-- =====================================================================
-- VELORA AABARNA — COMPLETE PRODUCTION SUPABASE SCHEMA + RLS SECURITY
-- Run this entire script inside: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- =====================================================================
-- 1. PROFILES (Linked 1:1 with Supabase auth.users)
-- =====================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Security helper: checks if the current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Automatically create a profile row when a user signs up (Email OR Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- 2. STOREFRONT CATALOGUE TABLES (Categories, Collections, Hero, Products)
-- =====================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  slug text not null unique,
  subtitle text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  desktop_image_url text not null,
  mobile_image_url text not null default '',
  alt_text text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  collection_id uuid references public.collections(id) on delete set null,
  price numeric(12, 2) not null check (price >= 0),
  previous_price numeric(12, 2) check (previous_price is null or previous_price >= 0),
  short_description text not null default '',
  description text not null default '',
  images jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  care_instructions jsonb not null default '[]'::jsonb,
  stock int not null default 0 check (stock >= 0),
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- 3. PER-USER PERSISTENT TABLES (Addresses, Cart, Wishlist)
-- =====================================================================
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  address_line1 text not null,
  street text not null default '',
  city text not null,
  state text not null,
  pin_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  variant text not null default 'Standard',
  quantity int not null default 1 check (quantity > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, variant)
);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- =====================================================================
-- 4. ORDERS & ORDER ITEMS
-- =====================================================================
create table if not exists public.orders (
  id text primary key, -- e.g. 'VA-482910'
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_line1 text not null,
  street text not null default '',
  city text not null,
  state text not null,
  pin_code text not null,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  delivery_charge numeric(12, 2) not null default 0 check (delivery_charge >= 0),
  total numeric(12, 2) not null check (total >= 0),
  payment_method text not null,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  image_url text not null default '',
  variant text not null default 'Standard',
  price numeric(12, 2) not null check (price >= 0),
  quantity int not null check (quantity > 0)
);

-- =====================================================================
-- 5. CONTACT ENQUIRIES
-- =====================================================================
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 6. PERFORMANCE INDEXES
-- =====================================================================
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_collection on public.products(collection_id);
create index if not exists idx_products_published on public.products(published);
create index if not exists idx_addresses_user on public.addresses(user_id);
create index if not exists idx_cart_items_user on public.cart_items(user_id);
create index if not exists idx_wishlist_items_user on public.wishlist_items(user_id);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_hero_slides_order on public.hero_slides(sort_order);

-- =====================================================================
-- 7. ROW LEVEL SECURITY (RLS) — LOCK DOWN EVERY TABLE
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.hero_slides enable row level security;
alter table public.products enable row level security;
alter table public.addresses enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_enquiries enable row level security;

-- PROFILES: users read/update only their own profile (cannot escalate role!); admins read all
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile safely" on public.profiles;
create policy "Users can update own profile safely" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- PUBLIC CATALOGUE: anyone can read; only admins can insert/update/delete
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (true);
drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read collections" on public.collections;
create policy "Public read collections" on public.collections for select using (true);
drop policy if exists "Admin manage collections" on public.collections;
create policy "Admin manage collections" on public.collections for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active hero slides" on public.hero_slides;
create policy "Public read active hero slides" on public.hero_slides for select using (active = true or public.is_admin());
drop policy if exists "Admin manage hero slides" on public.hero_slides;
create policy "Admin manage hero slides" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read published products" on public.products;
create policy "Public read published products" on public.products for select using (published = true or public.is_admin());
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- ADDRESSES: strictly owner only
drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

-- CART: strictly owner only (persists across logout/login automatically!)
drop policy if exists "Users manage own cart" on public.cart_items;
create policy "Users manage own cart" on public.cart_items
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- WISHLIST: strictly owner only (persists across logout/login automatically!)
drop policy if exists "Users manage own wishlist" on public.wishlist_items;
create policy "Users manage own wishlist" on public.wishlist_items
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ORDERS: users view & create only their own orders; admins view & update all
drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create own orders" on public.orders;
create policy "Users create own orders" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

-- ORDER ITEMS: accessible only if parent order belongs to user or user is admin
drop policy if exists "Users read own order items" on public.order_items;
create policy "Users read own order items" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Users insert own order items" on public.order_items;
create policy "Users insert own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- CONTACT ENQUIRIES: anyone can submit; only admins can read or delete
drop policy if exists "Anyone can submit enquiry" on public.contact_enquiries;
create policy "Anyone can submit enquiry" on public.contact_enquiries
  for insert with check (true);

drop policy if exists "Admin read enquiries" on public.contact_enquiries;
create policy "Admin read enquiries" on public.contact_enquiries
  for select using (public.is_admin());

drop policy if exists "Admin delete enquiries" on public.contact_enquiries;
create policy "Admin delete enquiries" on public.contact_enquiries
  for delete using (public.is_admin());

-- =====================================================================
-- 8. STORAGE BUCKET FOR ADMIN IMAGE UPLOADS (Products, Categories, Collections, Hero)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('velora-media', 'velora-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read velora media" on storage.objects;
create policy "Public read velora media"
  on storage.objects for select
  using (bucket_id = 'velora-media');

drop policy if exists "Admin upload velora media" on storage.objects;
create policy "Admin upload velora media"
  on storage.objects for insert
  with check (bucket_id = 'velora-media' and public.is_admin());

drop policy if exists "Admin delete velora media" on storage.objects;
create policy "Admin delete velora media"
  on storage.objects for delete
  using (bucket_id = 'velora-media' and public.is_admin());

-- =====================================================================
-- 9. PROMOTE YOUR ADMIN ACCOUNT (Run AFTER signing up in the app!)
-- =====================================================================
-- update public.profiles set role = 'admin' where email = 'veloraofficial@admin.in';
