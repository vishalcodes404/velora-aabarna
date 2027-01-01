-- =====================================================================
-- VELORA AABARNA — MINIMAL NEW-ORDER EMAIL & PAYMENT TRACKING MIGRATION
-- Safe & idempotent: adds ONLY missing columns on public.orders.
-- Supports customer order confirmation + admin alert (veloraaabarna@gmail.com).
-- Does NOT modify existing data, tables, or RLS policies.
-- Run manually in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =====================================================================

-- 1. ADD MISSING COLUMNS (safe & idempotent; uniqueness enforced in Step 3)
alter table public.orders
  add column if not exists razorpay_order_id text,
  add column if not exists razorpay_payment_id text,
  add column if not exists email_sent_new_order boolean not null default false,
  add column if not exists email_sent_new_order_customer boolean not null default false,
  add column if not exists email_sent_new_order_admin boolean not null default false;

-- 2. SAFE DUPLICATE CHECK (run first or inspect output if Step 3 raises an exception)
-- Returns any non-null razorpay_order_id values appearing more than once.
-- Does NOT delete or modify any records.
select razorpay_order_id, count(*) as duplicate_count
from public.orders
where razorpay_order_id is not null
group by razorpay_order_id
having count(*) > 1;

-- 3. ENFORCE UNIQUENESS WITHOUT REDUNDANT INDEXES
-- Checks for existing duplicates first; raises a clear exception if found
-- so you can investigate manually before enforcing uniqueness.
do $$
declare
  v_has_duplicates boolean;
  v_has_unique_idx boolean;
begin
  select exists (
    select 1
    from public.orders
    where razorpay_order_id is not null
    group by razorpay_order_id
    having count(*) > 1
  ) into v_has_duplicates;

  if v_has_duplicates then
    raise exception 'Duplicate non-null razorpay_order_id values exist in public.orders. No records were modified. Run the SELECT query in Step 2 and resolve duplicates manually before re-running this migration.';
  end if;

  -- Skip creating a new unique index if an existing unique index/constraint already covers razorpay_order_id
  select exists (
    select 1
    from pg_index i
    join pg_class t on t.oid = i.indrelid
    join pg_namespace n on n.oid = t.relnamespace
    join pg_attribute a on a.attrelid = t.oid and a.attnum = any(i.indkey)
    where n.nspname = 'public'
      and t.relname = 'orders'
      and i.indisunique
      and a.attname = 'razorpay_order_id'
      and array_length(i.indkey, 1) = 1
  ) into v_has_unique_idx;

  if not v_has_unique_idx then
    execute 'create unique index idx_orders_razorpay_order_id_unique on public.orders(razorpay_order_id) where razorpay_order_id is not null';
  end if;
end $$;
