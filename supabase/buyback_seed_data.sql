create table if not exists public.buyback_seed_data (
  key text primary key check (key in ('may', 'thu-cu')),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.buyback_seed_data enable row level security;

grant select, insert, update on table public.buyback_seed_data to service_role;

-- All reads and writes go through the Next.js server using SUPABASE_SECRET_KEY.
-- Do not add a public insert/update policy for this table.
