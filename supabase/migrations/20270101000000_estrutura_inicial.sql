-- Estrutura inicial do banco.
-- Só o servidor do site acessa: as tabelas têm RLS ligado, nenhuma política
-- para visitantes e permissão apenas para service_role (a chave secreta).

create extension if not exists unaccent with schema extensions;

create table public.contos (
  id integer generated always as identity primary key,
  slug text not null unique,
  titulo text not null,
  resumo text,
  conteudo_html text not null default '',    -- versão pública, já limpa
  rascunho_json text,                        -- versão em edição (Tiptap)
  texto_busca text not null default '',      -- preenchido pelo gatilho abaixo
  minutos_leitura integer not null default 1,
  imagem_chave text,
  imagem_alt text,
  imagem_foco_x real not null default 0.5 check (imagem_foco_x between 0 and 1),
  imagem_foco_y real not null default 0.5 check (imagem_foco_y between 0 and 1),
  situacao text not null default 'rascunho'
    check (situacao in ('rascunho', 'publicado', 'lixeira')),
  destaque boolean not null default false,
  id_antigo integer unique,                  -- número no site antigo
  publicado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index idx_contos_lista on public.contos (situacao, publicado_em desc);

create table public.obras (                  -- livros e gibis
  id integer generated always as identity primary key,
  tipo text not null check (tipo in ('livro', 'gibi')),
  slug text not null,
  titulo text not null,
  sinopse_html text not null default '',
  texto_busca text not null default '',
  capa_chave text,
  capa_alt text,
  botao_texto text,
  botao_url text check (botao_url like 'https://%'),
  ordem integer not null default 0,
  situacao text not null default 'rascunho'
    check (situacao in ('rascunho', 'publicado', 'lixeira')),
  id_antigo integer,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (tipo, slug)
);

create table public.redirecionamentos (
  caminho_antigo text primary key,
  caminho_novo text not null
);

create table public.mensagens (
  id integer generated always as identity primary key,
  nome text not null,
  email text not null,
  telefone text,
  assunto text not null,
  mensagem text not null,
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);

create table public.inscritos (
  id integer generated always as identity primary key,
  email text not null,
  consentiu_em timestamptz not null default now()
);
create unique index idx_inscritos_email on public.inscritos (lower(email));

create table public.configuracoes (
  chave text primary key,
  valor text not null
);

-- Texto usado pela busca: sem acentos e em minúsculas.
create function public.sem_acentos(valor text) returns text
language sql stable set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, valor))
$$;

create function public.preencher_busca_conto() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.texto_busca := public.sem_acentos(new.titulo || ' ' || coalesce(new.resumo, ''));
  return new;
end
$$;

create function public.preencher_busca_obra() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.texto_busca := public.sem_acentos(new.titulo);
  return new;
end
$$;

create trigger contos_busca before insert or update on public.contos
  for each row execute function public.preencher_busca_conto();
create trigger obras_busca before insert or update on public.obras
  for each row execute function public.preencher_busca_obra();

alter table public.contos enable row level security;
alter table public.obras enable row level security;
alter table public.redirecionamentos enable row level security;
alter table public.mensagens enable row level security;
alter table public.inscritos enable row level security;
alter table public.configuracoes enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Imagens: leitura pública; só o servidor envia (nenhuma política de escrita).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagens', 'imagens', true, 5242880, array['image/webp'])
on conflict (id) do nothing;
