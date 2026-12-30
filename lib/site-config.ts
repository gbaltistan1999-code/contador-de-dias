/**
 * Configuração central do site. Altere aqui o domínio, o e-mail de contato e
 * os serviços opcionais — o resto do site lê tudo deste arquivo.
 */
export const siteConfig = {
  name: "Contador de Dias",
  /** Domínio de produção, sem barra no final. */
  url: "https://contadordediases.com",
  locale: "pt-BR",
  ogLocale: "pt_BR",
  description:
    "Contador de dias online e gratuito: conte dias entre datas, dias úteis com feriados nacionais, some dias a uma data e veja quantos dias faltam.",
  primaryKeyword: "contador de dias",
  secondaryKeywords: [
    "contar dias",
    "contagem de dias",
    "contar dias entre datas",
    "calculadora de dias",
    "contador de dias úteis",
    "dias corridos",
    "quantos dias faltam",
    "somar dias a uma data",
    "dias a partir de uma data",
    "90 dias a partir de uma data",
    "contar semanas entre datas",
    "calculadora de datas",
  ],

  /** Código do Pinterest para reivindicar o site (meta p:domain_verify, só na página inicial). Não remova: o Pinterest pode conferir de novo. */
  pinterestDomainVerify: "70f3d08f72bfd6a31217028e3d71454d",

  /** Código de verificação do Google Search Console (meta google-site-verification). */
  googleSiteVerification: "3euyemrhoIMAzN9d_0efHdgp5lWW2_6gZszUTRa9bfQ",

  /** Perfis oficiais nas redes sociais (rodapé + schema Organization "sameAs"). Deixe vazio o que não existir. */
  socialLinks: {
    instagram: "https://www.instagram.com/contadordedias1/",
    facebook: "https://www.facebook.com/profile.php?id=61597188805140",
    pinterest: "https://www.pinterest.com/cdedias/",
    youtube: "https://www.youtube.com/channel/UCqiZ0ww8PVZQhMTLpMDt1TQ",
  } as Record<string, string>,

  /** Autor dos artigos (byline, página do autor e schema Person). */
  author: {
    name: "Ashfaq Ahmed",
    path: "/autor/ashfaq-ahmed/",
    image: "/autor/ashfaq-ahmed.jpg",
    jobTitle: "Desenvolvedor web",
    /** Perfis do autor (LinkedIn, Instagram...). Deixe vazio o que não existir. */
    sameAs: [] as string[],
  },

  /** E-mail de contato. Enquanto estiver vazio, o site mostra "e-mail em breve". Nunca invente um endereço. */
  contactEmail: "contadordedias173@gmail.com",

  /** Data da última revisão das páginas legais (dd/mm/aaaa). */
  legalLastUpdated: "28/12/2026",

  /** Conferência do calendário de feriados (revisar todo mês de dezembro). */
  holidaysVerifiedOn: "28/12/2026",
  /** Ano conferido com a portaria acima. Os outros anos são calculados pelas regras da lei. */
  holidaysVerifiedYear: 2026,
  holidaysSource: "Portaria MGI nº 11.460, de 29 de dezembro de 2025 (calendário de feriados nacionais e pontos facultativos de 2026)",

  /** Espaços de anúncio: desligados no lançamento. */
  showAdSlots: false,

  /** Serviços opcionais de terceiros. Só são carregados após consentimento (components/consent/ConsentScripts.tsx). */
  optionalServices: {
    analytics: false,
    marketing: false,
  },
} as const;

export type SiteConfig = typeof siteConfig;
