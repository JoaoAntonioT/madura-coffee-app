-- Perfil do cliente (base do cartão fidelidade e do CRM)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 100),
  phone text check (char_length(phone) <= 20),
  accepts_news boolean not null default false,
  created_at timestamptz not null default now()
);

-- Cada cliente só lê o próprio perfil; gravações passam pelo servidor
alter table public.profiles enable row level security;
create policy "Cliente le o proprio perfil" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

-- Dono do pedido (vazio para quem pede sem conta)
alter table public.orders add column user_id uuid references auth.users (id) on delete set null;
create index orders_user_id_idx on public.orders (user_id);
