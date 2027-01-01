# Site de contos

A casa de um escritor de contos de suspense, horror e fantasia: um lugar para ler as histórias, conhecer os livros e gibis e acompanhar as novidades.

## O que o site tem

- Contos para ler com conforto, principalmente no celular
- Vitrine de livros e gibis, com capa, sinopse e link
- Busca que ignora acentos e maiúsculas
- Página sobre o autor e formulário de contato
- Cadastro para receber novidades

Está em desenvolvimento. O autor já publica pelo painel (`/admin`) contos, livros e gibis, com imagens, faz backup e lê as mensagens do contato e os inscritos da newsletter. Próxima etapa: publicação do site. Os textos e as imagens atuais são de exemplo.

## Tecnologias

React, React Router (renderização no servidor), TypeScript, Tailwind CSS e Supabase (banco e imagens).

## Como rodar

Requer Node.js 22.

```bash
npm install
npm run dev
```

Antes, crie um projeto no Supabase para desenvolvimento, copie `.env.example` para `.env.local` e preencha os valores. Para entrar no painel (`/admin`), crie o seu usuário em Authentication, desligue o cadastro público e, para o botão do Google, ative o provedor. Depois crie as tabelas, com os dados de exemplo:

```bash
npx supabase login
npx supabase link
npx supabase db push --remote --include-seed
```

Os exemplos são só para desenvolvimento: em produção, rode sem `--include-seed`.

Para recuperar o conteúdo a partir de um backup do painel, veja [como restaurar](docs/restaurar-backup.md).

## Verificações

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

## Licença

O código está sob a licença [MIT](LICENSE). Textos, imagens e demais conteúdo do site são reservados.
