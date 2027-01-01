-- Exemplos SÓ para o banco de desenvolvimento. Nunca aplicar em produção.

insert into public.contos
  (slug, titulo, resumo, conteudo_html, imagem_alt, situacao, destaque, publicado_em)
select
  'exemplo-' || n,
  'Exemplo do banco: conto ' || n,
  'Resumo curto do conto.',
  repeat('<p>Este é um texto de exemplo, lido do banco de dados.</p><p>— Aqui entra um diálogo — disse o texto de exemplo.</p><hr><p>Os parágrafos podem ter <em>itálico</em> e <strong>negrito</strong>.</p>', 4),
  'Espaço reservado para a imagem do conto',
  'publicado',
  n <= 5,
  timestamptz '2026-07-15 12:00-03' - make_interval(months => n - 1)
from generate_series(1, 6) as n
on conflict (slug) do nothing;

insert into public.obras
  (tipo, slug, titulo, sinopse_html, capa_alt, botao_texto, botao_url, ordem, situacao)
select
  tipo,
  'exemplo-' || n,
  'Exemplo do banco: ' || tipo || ' ' || n,
  '<p>Aqui entra a sinopse, escrita pelo autor.</p>',
  'Espaço reservado para a capa',
  'Baixe grátis aqui',
  'https://example.com/',
  n,
  'publicado'
from (values ('livro', 1), ('livro', 2), ('livro', 3), ('gibi', 1)) as v (tipo, n)
on conflict (tipo, slug) do nothing;
