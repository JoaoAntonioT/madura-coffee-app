-- Liga cada membro da equipe a uma conta do Supabase Auth.
-- Só acrescenta: o login antigo por PIN continua funcionando até a publicação.
alter table public.team add column user_id uuid unique references auth.users (id) on delete set null;
alter table public.team alter column pin drop not null;
