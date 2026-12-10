/**
 * Conteúdo da landing page em português (pt-BR)
 * Fonte: docs/ e dados de produtos
 * Nenhum conteúdo inventado
 */

export const landingContent = {
  meta: {
    title: 'Bonita Alimentos — Pimenta Bonita',
    description:
      'Amendoim crocante, conservas a vinagrete, petiscos e ovos. Peça seu orçamento direto pelo WhatsApp.',
  },

  header: {
    brand: 'Bonita Alimentos',
    tagline: 'Pimenta Bonita',
    links: [
      { label: 'Produtos', href: '/catalogo' },
      { label: 'Como pedir', href: '/#como-pedir' },
      { label: 'Sobre', href: '/#sobre' },
      { label: 'Contato', href: '/#contato' },
    ],
  },

  hero: {
    headline: 'Alimentos de qualidade para seu negócio',
    subheadline:
      'Amendoim crocante, conservas a vinagrete, petiscos e ovos frescos. Monte sua lista e peça orçamento pelo WhatsApp.',
    cta: 'Ver catálogo',
  },

  categories: {
    title: 'Categorias',
    subtitle: 'Escolha a categoria que você busca',
  },

  highlights: {
    title: 'Destaques',
    subtitle: 'Produtos em destaque',
  },

  howToOrder: {
    title: 'Como pedir',
    subtitle: 'Processo simples em 4 passos',
    steps: [
      {
        number: 1,
        title: 'Descobrir',
        description: 'Navegue pelas categorias e veja os detalhes de cada produto',
      },
      {
        number: 2,
        title: 'Adicionar à lista',
        description: 'Escolha as quantidades e adicione à sua lista de compras',
      },
      {
        number: 3,
        title: 'Revisar',
        description: 'Confira sua lista, ajuste quantidades e adicione observações',
      },
      {
        number: 4,
        title: 'Enviar',
        description: 'Preencha seus dados e clique para abrir o WhatsApp com a lista pronta',
      },
    ],
  },

  about: {
    title: 'Sobre a Bonita Alimentos',
    paragraphs: [
      'A Bonita Alimentos (Pimenta Bonita) oferece produtos de qualidade com mais de uma década de experiência no mercado.',
      'Especializamos em amendoim crocante em diversos sabores, conservas a vinagrete artesanais e ovos frescos de galinha caipira.',
      'Nossos produtos são fabricados com ingredientes selecionados e cuidado em cada etapa do processo.',
    ],
  },

  contact: {
    title: 'Contato',
    subtitle: 'Entre em contato conosco',
    whatsapp: {
      label: 'WhatsApp',
      number: '(71) 98612-5301',
      e164: '5571986125301',
    },
    instagram: {
      label: 'Instagram',
      handle: '@pimentabonita.oficial',
      url: 'https://instagram.com/pimentabonita.oficial',
    },
    cnpj: '37.946.003/0001-22',
  },

  footer: {
    copyright: '© 2026 Bonita Alimentos. Todos os direitos reservados.',
    links: [
      { label: 'Privacidade', href: '/privacidade' },
      { label: 'Termos de uso', href: '/termos' },
    ],
  },
};
