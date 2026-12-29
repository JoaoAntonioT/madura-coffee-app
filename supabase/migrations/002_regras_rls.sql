-- Quem é da equipe? "security definer" deixa a função consultar a tabela team
-- mesmo sem existir regra de leitura pública para ela.
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.team where user_id = (select auth.uid())) $$;

-- Clientes não gravam mais direto no banco (o servidor faz isso)
drop policy "Permitir inserção anônima de pedidos" on public.orders;
drop policy "Permitir inserção anônima de itens" on public.order_items;
drop policy "Permitir inserção anônima de pagamentos" on public.payment_attempts;

-- Fim das leituras públicas de dados sensíveis
drop policy "Leitura publica orders" on public.orders;
drop policy "Permitir leitura de pedidos" on public.orders;
drop policy "Leitura publica order_items" on public.order_items;
drop policy "Permitir leitura de itens" on public.order_items;
drop policy "Permitir leitura de pagamentos" on public.payment_attempts;
drop policy "Leitura publica team" on public.team;
drop policy "Permitir leitura da equipe" on public.team;
drop policy "Leitura publica inventory" on public.inventory;
drop policy "Permitir leitura de inventory" on public.inventory;
drop policy "Permitir leitura de inventory_entries" on public.inventory_entries;

-- Só a equipe logada lê pedidos e estoque. Estar logado não basta:
-- um cliente com conta Google não passa no is_staff().
create policy "Equipe le pedidos" on public.orders for select to authenticated using ((select public.is_staff()));
create policy "Equipe le itens" on public.order_items for select to authenticated using ((select public.is_staff()));
create policy "Equipe le estoque" on public.inventory for select to authenticated using ((select public.is_staff()));
create policy "Equipe le entradas" on public.inventory_entries for select to authenticated using ((select public.is_staff()));
