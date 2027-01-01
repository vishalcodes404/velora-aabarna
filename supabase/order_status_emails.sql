-- =====================================================================
-- VELORA AABARNA — ORDER STATUS EMAIL DEDUPLICATION COLUMNS (IDEMPOTENT)
-- Adds tracking flags for Confirmed and Cancelled customer emails.
-- Safe to run on top of schema.sql and production_upgrade.sql.
-- Preserves all existing tables, columns, rows, and RLS policies.
-- Run in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =====================================================================

alter table public.orders
  add column if not exists email_sent_confirmed boolean not null default false,
  add column if not exists email_sent_cancelled boolean not null default false;
