-- =====================================================================
-- VELORA AABARNA — PRODUCTION BACKEND UPGRADE (IDEMPOTENT)
-- Safe to run on top of existing schema.sql — preserves ALL data!
-- Run in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =====================================================================

-- 1. ENHANCE public.orders WITH PAYMENT & EMAIL DEDUPLICATION COLUMNS
alter table public.orders
  add column if not exists razorpay_order_id text unique,
  add column if not exists razorpay_payment_id text,
  add column if not exists email_sent_new_order boolean not null default false,
  add column if not exists email_sent_shipped boolean not null default false,
  add column if not exists email_sent_delivered boolean not null default false;

create index if not exists idx_orders_razorpay_order_id on public.orders(razorpay_order_id);
create index if not exists idx_orders_payment_status on public.orders(payment_status);

-- 2. WEBHOOK EVENTS TABLE (Prevents Duplicate Razorpay Webhook Processing)
create table if not exists public.webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

alter table public.webhook_events enable row level security;
drop policy if exists "Admin read webhook events" on public.webhook_events;
create policy "Admin read webhook events" on public.webhook_events
  for select using (public.is_admin());

-- 3. ADMIN TRASH ITEMS TABLE (Syncs Deleted Items Across All Admin Devices)
create table if not exists public.trash_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('product', 'category', 'collection', 'hero')),
  name text not null,
  image_url text not null default '',
  data jsonb not null,
  deleted_by uuid references auth.users(id) on delete set null,
  deleted_at timestamptz not null default now()
);

create index if not exists idx_trash_items_deleted_at on public.trash_items(deleted_at desc);

alter table public.trash_items enable row level security;
drop policy if exists "Admin manage trash items" on public.trash_items;
create policy "Admin manage trash items" on public.trash_items
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. ATOMIC ORDER CREATION + PRICE RECALCULATION + STOCK LOCKING RPC
-- Prevents overselling (FOR UPDATE row lock) and prevents frontend price tampering.
create or replace function public.create_order_atomic(
  p_order_id text,
  p_user_id uuid,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_address_line1 text,
  p_street text,
  p_city text,
  p_state text,
  p_pin_code text,
  p_payment_method text,
  p_razorpay_order_id text default null,
  p_notes text default '',
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product record;
  v_qty int;
  v_variant text;
  v_subtotal numeric(12, 2) := 0;
  v_delivery numeric(12, 2) := 0;
  v_total numeric(12, 2) := 0;
  v_line_items jsonb := '[]'::jsonb;
  v_product_id uuid;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  -- Lock & validate every product row atomically (prevents race-condition overselling)
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    v_variant := coalesce(nullif(trim(v_item->>'variant'), ''), 'Standard');

    if v_qty <= 0 then
      raise exception 'Invalid quantity for product %.', v_product_id;
    end if;

    select id, name, price, stock, published, images
      into v_product
      from public.products
     where id = v_product_id
       for update;

    if not found then
      raise exception 'Product % not found.', v_product_id;
    end if;

    if not v_product.published then
      raise exception 'Product "%" is not currently available.', v_product.name;
    end if;

    if v_product.stock < v_qty then
      raise exception 'Insufficient stock for "%" (% available, % requested).',
        v_product.name, v_product.stock, v_qty;
    end if;

    -- Decrement stock safely inside this transaction
    update public.products
       set stock = stock - v_qty,
           updated_at = now()
     where id = v_product_id;

    v_subtotal := v_subtotal + (v_product.price * v_qty);

    v_line_items := v_line_items || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'image_url', coalesce(v_product.images->>0, '/images/prod-necklace-1.jpg'),
      'variant', v_variant,
      'price', v_product.price,
      'quantity', v_qty
    );
  end loop;

  -- Calculate delivery & total strictly on the server
  v_delivery := case when v_subtotal >= 5000 then 0 else 199 end;
  v_total := v_subtotal + v_delivery;

  -- Insert order (always starts payment_status = 'pending' until verified by Razorpay webhook/server)
  insert into public.orders (
    id, user_id, customer_name, customer_email, customer_phone,
    address_line1, street, city, state, pin_code,
    subtotal, delivery_charge, total,
    payment_method, payment_status, status,
    razorpay_order_id, notes
  ) values (
    p_order_id, p_user_id, p_customer_name, p_customer_email, p_customer_phone,
    p_address_line1, p_street, p_city, p_state, p_pin_code,
    v_subtotal, v_delivery, v_total,
    p_payment_method, 'pending', 'Pending',
    nullif(p_razorpay_order_id, ''), coalesce(p_notes, '')
  );

  -- Insert authoritative order_items
  insert into public.order_items (
    order_id, product_id, name, image_url, variant, price, quantity
  )
  select
    p_order_id,
    (elem->>'product_id')::uuid,
    elem->>'name',
    elem->>'image_url',
    elem->>'variant',
    (elem->>'price')::numeric(12, 2),
    (elem->>'quantity')::int
  from jsonb_array_elements(v_line_items) as elem;

  -- Clear user's cart if authenticated
  if p_user_id is not null then
    delete from public.cart_items where user_id = p_user_id;
  end if;

  return jsonb_build_object(
    'id', p_order_id,
    'subtotal', v_subtotal,
    'delivery_charge', v_delivery,
    'total', v_total,
    'payment_status', 'pending',
    'status', 'Pending',
    'items', v_line_items
  );
end;
$$;

-- Restrict direct browser execution of atomic stock RPC to service_role only
revoke all on function public.create_order_atomic(
  text, uuid, text, text, text, text, text, text, text, text, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_order_atomic(
  text, uuid, text, text, text, text, text, text, text, text, text, text, text, jsonb
) to service_role;

-- 5. ENABLE REALTIME FOR CONTACT ENQUIRIES (IDEMPOTENT)
do $$
begin
  alter publication supabase_realtime add table public.contact_enquiries;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
