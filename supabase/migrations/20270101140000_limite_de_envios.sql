-- Controle de envios dos formulários públicos. Guarda só um código derivado do
-- endereço IP, e os registros com mais de um dia são apagados.
create table public.envios (
  id integer generated always as identity primary key,
  tipo text not null check (tipo in ('contato', 'newsletter')),
  origem text not null,
  criado_em timestamptz not null default now()
);
create index idx_envios on public.envios (tipo, criado_em);

alter table public.envios enable row level security;
revoke all on public.envios from anon, authenticated;
grant select, insert, update, delete on public.envios to service_role;
