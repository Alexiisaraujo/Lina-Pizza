-- Banco de dados mínimo para compartilhar a configuração da Lina Pizza.
-- Execute no SQL Editor do Supabase. A política permite leitura pública do site
-- e escrita somente por usuários autenticados. Crie os usuários no painel Supabase.
create table if not exists public.site_config (
  id integer primary key check (id = 1),
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_config enable row level security;

drop policy if exists "Configuração pública pode ser lida" on public.site_config;
create policy "Configuração pública pode ser lida"
on public.site_config for select
to anon, authenticated
using (id = 1);

drop policy if exists "Somente usuários autenticados podem alterar configuração" on public.site_config;
create policy "Somente usuários autenticados podem alterar configuração"
on public.site_config for all
to authenticated
using (id = 1)
with check (id = 1);

insert into public.site_config (id, config)
values (1, '{"brand":"LINA PIZZA","whatsapp":"5541985406475","theme":"dark"}'::jsonb)
on conflict (id) do nothing;
