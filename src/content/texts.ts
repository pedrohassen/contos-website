// Textos fixos da interface. Dados do autor ficam em src/data.
export const texts = {
  nav: [
    { to: '/', label: 'Início' },
    { to: '/contos', label: 'Contos' },
    { to: '/livros', label: 'Livros' },
    { to: '/gibis', label: 'Gibis' },
    { to: '/sobre', label: 'Sobre' },
    { to: '/contato', label: 'Contato' },
  ],
  menu: 'Menu',
  skip: 'Pular para o conteúdo',
  mainNav: 'Principal',
  moreStories: 'Mais contos',
  featured: 'Contos em destaque',
  search: {
    placeholder: 'Digite aqui para pesquisar',
    button: 'Pesquisar',
    empty: 'Nada encontrado para essa busca.',
  },
  pages: {
    stories: {
      title: 'Contos',
      description: 'Contos de suspense, horror e fantasia.',
    },
    books: { title: 'Livros', description: 'Livros do autor.' },
    comics: { title: 'Gibis', description: 'Gibis do autor.' },
    about: { title: 'Sobre' },
    contact: { title: 'Contato', description: 'Fale com o autor.' },
    privacy: {
      title: 'Privacidade',
      description: 'Quais dados o site guarda.',
    },
  },
  story: {
    back: 'Voltar para os contos',
    readingTime: (minutes: number) => `Leitura de ${minutes} min`,
    share: 'Compartilhar',
    whatsapp: 'WhatsApp',
    facebook: 'Facebook',
    copy: 'Copiar link',
    copied: 'Link copiado',
    neighbors: 'Outros contos',
    previous: 'Conto anterior',
    next: 'Próximo conto',
  },
  work: {
    backBooks: 'Voltar para os livros',
    backComics: 'Voltar para os gibis',
  },
  contact: {
    formTitle: 'Envie uma mensagem',
    name: 'Nome',
    email: 'E-mail',
    phone: 'Telefone (opcional)',
    subject: 'Assunto',
    message: 'Mensagem',
    send: 'Enviar mensagem',
    facebook: 'Facebook',
  },
  newsletter: {
    title: 'Cadastre seu e-mail e receba as novidades.',
    label: 'Seu e-mail',
    placeholder: 'digite seu e-mail aqui',
    button: 'Cadastrar meu e-mail',
  },
  notYet: 'O envio ainda não está disponível nesta demonstração.',
  footer: {
    rights: (year: number, name: string) =>
      `© ${year} ${name}. Todos os direitos reservados.`,
    privacy: 'Privacidade',
    admin: 'Gerenciar site',
  },
  admin: {
    title: 'Painel do autor',
    home: 'Ver o site',
    logout: 'Sair',
    login: {
      title: 'Entrar no painel',
      google: 'Entrar com Google',
      or: 'ou com e-mail e senha',
      email: 'E-mail',
      password: 'Senha',
      submit: 'Entrar',
      errors: {
        credentials: 'E-mail ou senha incorretos.',
        denied: 'Este e-mail não tem acesso ao painel.',
        google: 'Não foi possível entrar com o Google. Tente de novo.',
      },
    },
    dashboard: {
      newStory: 'Escrever novo conto',
      soon: 'O editor chega na próxima etapa.',
      drafts: 'Rascunhos',
      noDrafts: 'Nenhum rascunho.',
      messages: 'Mensagens',
      unread: (total: number) =>
        total === 1 ? '1 mensagem não lida' : `${total} mensagens não lidas`,
    },
  },
  notFound: {
    title: 'Página não encontrada',
    body: 'A porta que você abriu não leva a lugar nenhum.',
    home: 'Voltar ao início',
  },
  error: { title: 'Algo deu errado', body: 'Tente recarregar a página.' },
  privacy: [
    {
      title: 'O que será guardado',
      body: 'Quando os formulários estiverem ativos: o e-mail de quem se cadastrar para receber novidades e, no contato, o nome, o e-mail, o telefone (se informado), o assunto e a mensagem.',
    },
    {
      title: 'Para que serve',
      body: 'Somente para enviar as novidades e responder às mensagens. Nada é vendido ou repassado para publicidade.',
    },
    {
      title: 'Como pedir a exclusão',
      body: 'Escreva para o e-mail da página de contato pedindo a exclusão dos seus dados.',
    },
  ],
}
