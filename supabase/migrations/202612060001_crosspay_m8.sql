create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (length(display_name) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  address text not null check (address ~* '^0x[0-9a-f]{40}$'),
  chain text not null default 'sepolia' check (chain = 'sepolia'),
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(chain, address)
);
create table if not exists public.identifiers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('email','phone')),
  value text not null,
  normalized_value text not null unique,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  sender_user_id uuid references public.users(id),
  sender_wallet_address text not null check (sender_wallet_address ~* '^0x[0-9a-f]{40}$'),
  recipient_user_id uuid references public.users(id),
  recipient_wallet_address text not null check (recipient_wallet_address ~* '^0x[0-9a-f]{40}$'),
  identifier_used text not null,
  token_address text not null check (token_address ~* '^0x[0-9a-f]{40}$'),
  token_symbol text not null,
  amount numeric(36,18) not null check (amount > 0),
  chain text not null default 'sepolia' check (chain = 'sepolia'),
  transaction_hash text unique check (transaction_hash is null or transaction_hash ~* '^0x[0-9a-f]{64}$'),
  status text not null check (status in ('pending','confirmed','failed','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.wallets enable row level security;
alter table public.identifiers enable row level security;
alter table public.transactions enable row level security;

-- Recipient lookup returns only public display/identifier/wallet data.
create or replace function public.resolve_crosspay_identifier(input_value text)
returns table(display_name text, identifier text, verified boolean, wallet_address text)
language sql stable security definer set search_path = public as $$
  select u.display_name, i.value, i.verified, w.address
  from public.identifiers i
  join public.users u on u.id = i.user_id
  join public.wallets w on w.user_id = u.id and w.is_primary and w.chain = 'sepolia'
  where i.normalized_value = case when position('@' in trim(input_value)) > 0 then lower(trim(input_value)) else regexp_replace(trim(input_value), '[^0-9+]', '', 'g') end
  limit 1;
$$;
grant execute on function public.resolve_crosspay_identifier(text) to anon, authenticated;

-- Transaction writes are intentionally server-only until a verified auth/signature flow exists.
revoke all on public.transactions from anon, authenticated;
grant select on public.transactions to authenticated;
