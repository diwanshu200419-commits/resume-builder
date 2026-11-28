-- supabase/migrations/20261128_resume_drafts_and_utr_fix.sql
--
-- VayloAI — Persistent Resume Drafts & UTR Uniqueness Fix
-- Closes the Resume Builder client-state volatility gap with Row Level Security (RLS) multi-tenant isolation.
-- Enforces global uniqueness on payment UTR numbers to prevent cross-account duplicate claims.

-- 1. Resume Drafts Table (One active draft per user with debounced autosave)
create table if not exists resume_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  draft_data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Index for fast user draft lookup
create index if not exists idx_resume_drafts_user_id on resume_drafts(user_id);

-- Enable RLS
alter table resume_drafts enable row level security;

-- Multi-Tenant RLS Policy (User can only read, insert, update, or delete their own draft)
drop policy if exists "Users manage own resume draft" on resume_drafts;
create policy "Users manage own resume draft" on resume_drafts
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Payment Requests UTR Global Unique Constraint Fix
-- Drops the composite (utr_number, user_id) constraint and establishes global uniqueness
alter table if exists payment_requests drop constraint if exists payment_requests_utr_number_user_id_key;
alter table if exists payment_requests drop constraint if exists payment_requests_utr_number_key;
alter table if exists payment_requests drop constraint if exists payment_requests_utr_number_unique;
alter table if exists payment_requests add constraint payment_requests_utr_number_unique unique (utr_number);
