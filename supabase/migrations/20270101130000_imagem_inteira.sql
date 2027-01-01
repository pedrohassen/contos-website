-- Escolha do autor: mostrar a imagem inteira no card, sem o corte 16:9.
alter table public.contos
  add column imagem_inteira boolean not null default false;
