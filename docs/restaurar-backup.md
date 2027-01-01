# Restaurar um backup

O botão **Baixar backup**, nas Configurações do painel, gera um ZIP com contos, livros, gibis, configurações, redirecionamentos e imagens. Mensagens e e-mails de inscritos não vão.

## Antes

- O banco de destino precisa ter as tabelas criadas: `npx supabase db push --remote`.
- O destino é o que estiver em `SUPABASE_URL` e `SUPABASE_SECRET_KEY` no `.env.local`. Para restaurar em produção, use os valores de produção só durante a restauração.

## Passos

Primeiro confira, sem alterar nada:

```bash
npm run restaurar -- caminho/para/backup-2027-01-01.zip
```

Veja o destino e as quantidades. Se estiver certo, restaure:

```bash
npm run restaurar -- caminho/para/backup-2027-01-01.zip --confirmar
```

## O que acontece

- Itens com o mesmo endereço são **substituídos** pela versão do backup.
- Itens que só existem no site continuam lá. Nada é apagado.
- Itens apagados de vez depois do backup voltam.
