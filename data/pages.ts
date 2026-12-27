/**
 * Lista única de todas as páginas do site. Usada pelo rodapé, pelo sitemap,
 * pelos links relacionados e pelos metadados. Ao criar uma página nova,
 * adicione-a aqui para que ela nunca fique órfã.
 */

export type PageGroup = "home" | "ferramenta" | "guia" | "institucional" | "legal";

export interface SitePage {
  path: string;
  /** Rótulo curto para menus e rodapé. */
  label: string;
  /** <title> (≤ ~60 caracteres; o nome do site não é acrescentado). */
  title: string;
  /** Meta description (≤ ~160 caracteres). */
  description: string;
  /** Texto curto para cartões de páginas relacionadas. */
  summary: string;
  group: PageGroup;
  /** true para páginas com a ferramenta embutida (recebem schema WebApplication). */
  hasTool?: boolean;
  priority: number;
  /**
   * Data (AAAA-MM-DD) da última mudança real no conteúdo da página; vira o lastmod do sitemap.
   * Só mude quando o conteúdo mudar: o Google ignora o lastmod de sites que o atualizam sem motivo.
   * No /blog/, vale a data do artigo mais novo, se for posterior a esta.
   */
  updated: string;
}

export const PAGES = {
  home: {
    path: "/",
    label: "Início",
    title: "Contador de Dias e Calculadora de Dias Entre Datas",
    description:
      "Contador de dias e calculadora de dias entre datas, online e grátis: faça a contagem de dias corridos e úteis com feriados, some dias e veja quanto falta.",
    summary: "Conte dias corridos e úteis entre duas datas, com feriados nacionais.",
    group: "home",
    hasTool: true,
    priority: 1,
    updated: "2026-12-27",
  },
  uteis: {
    path: "/contador-de-dias-uteis/",
    label: "Dias úteis",
    title: "Contador e Calculadora de Dias Úteis com Feriados",
    description:
      "Calculadora de dias úteis grátis: conte dias úteis entre duas datas ou some dias úteis a uma data, sem fins de semana e feriados nacionais.",
    summary: "Dias úteis entre datas e prazos em dias úteis, sem fins de semana e feriados.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.9,
    updated: "2026-12-28",
  },
  prazos: {
    path: "/calculadora-de-prazos/",
    label: "Calculadora de prazos",
    title: "Calculadora de Prazos Processuais – CPC, CLT e Penal",
    description:
      "Calculadora de prazo processual grátis: conte prazos em dias úteis (CPC e CLT) ou corridos (CPP), com suspensão de fim de ano, DJe, feriados e prazo em dobro.",
    summary: "Vencimento de prazos processuais em dias úteis ou corridos, com recesso e DJe.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.9,
    updated: "2026-12-13",
  },
  somar: {
    path: "/somar-dias-a-uma-data/",
    label: "Somar dias",
    title: "Somar Dias a uma Data – Calculadora de Datas",
    description:
      "Some ou subtraia dias de uma data e descubra a data final com o dia da semana. Dias corridos ou úteis, com atalhos para 30, 60 e 90 dias.",
    summary: "Descubra a data daqui a 30, 60 ou 90 dias — ou qualquer outro prazo.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.9,
    updated: "2026-12-28",
  },
  faltam: {
    path: "/quantos-dias-faltam/",
    label: "Quantos dias faltam",
    title: "Quantos Dias Faltam? Contagem Regressiva Online",
    description:
      "Veja quantos dias faltam para o Natal, Ano Novo, Carnaval ou qualquer data, com contagem regressiva em dias, horas, minutos e segundos.",
    summary: "Contagem regressiva para datas comemorativas ou para o seu evento.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  daqui30: {
    path: "/daqui-a-30-dias/",
    label: "Daqui a 30 dias",
    title: "Daqui a 30 Dias É Que Dia? Data a Partir de Hoje",
    description:
      "Veja que data será daqui a 30 dias a partir de hoje, com o dia da semana, a data em 30 dias úteis e uma tabela para 7, 15, 45, 60, 90 e 180 dias.",
    summary: "A data exata daqui a 30 dias (ou qualquer outro número), contando a partir de hoje.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  anoNovo: {
    path: "/quantos-dias-faltam-para-o-ano-novo/",
    label: "Faltam para o Ano Novo",
    title: "Quantos Dias Faltam para o Ano Novo? Contagem Regressiva",
    description:
      "Veja quantos dias, horas e minutos faltam para o Ano Novo, quantos dias faltam para acabar o ano e o horário da virada em cada fuso do Brasil e do mundo.",
    summary: "Contagem regressiva para o Ano Novo e quantos dias faltam para acabar o ano.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-13",
  },
  semanas: {
    path: "/contar-semanas-entre-datas/",
    label: "Semanas entre datas",
    title: "Contar Semanas Entre Datas – Calculadora de Semanas",
    description:
      "Calcule quantas semanas e dias existem entre duas datas, com exemplos de contagem para projetos, cursos e acompanhamento de gestação.",
    summary: "Quantas semanas e dias há entre duas datas.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.7,
    updated: "2026-12-28",
  },
  diaSemana: {
    path: "/dia-da-semana/",
    label: "Dia da semana",
    title: "Que Dia da Semana Foi? Descubra o Dia de Qualquer Data",
    description:
      "Descubra em que dia da semana caiu ou vai cair qualquer data: aniversário, data histórica ou feriado. Veja também o dia do ano e a semana.",
    summary: "Em que dia da semana caiu (ou vai cair) qualquer data.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-12",
  },
  diaAno: {
    path: "/dia-do-ano/",
    label: "Dia do ano",
    title: "Que Dia do Ano É Hoje? Dias que Passaram e que Faltam",
    description:
      "Veja que dia do ano é hoje (de 1 a 366), quantos dias do ano já passaram, quantos restam e a semana do ano. Com tabela de data juliana e datas marcantes.",
    summary: "Número do dia no ano, dias que já passaram e quantos faltam para o ano acabar.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.7,
    updated: "2026-12-28",
  },
  idade: {
    path: "/calculadora-de-idade/",
    label: "Calculadora de idade",
    title: "Calculadora de Idade – Idade Exata em Anos, Meses e Dias",
    description:
      "Calcule sua idade exata em anos, meses e dias, quantos dias você já viveu e quando é o próximo aniversário. Também mostra a idade em qualquer data.",
    summary: "Idade exata em anos, meses e dias, dias vividos e próximo aniversário.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  tempoServico: {
    path: "/calculadora-de-tempo-de-servico/",
    label: "Calculadora de tempo de serviço",
    title: "Calculadora de Tempo de Serviço – Anos, Meses e Dias",
    description:
      "Calculadora de tempo de serviço grátis: some vários períodos de trabalho, desconte os dias sobrepostos e veja o total em anos, meses e dias.",
    summary: "Soma de vários períodos de trabalho em anos, meses e dias, sem contar sobreposições.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  diasTrabalhados: {
    path: "/calculadora-de-dias-trabalhados/",
    label: "Calculadora de dias trabalhados",
    title: "Calculadora de Dias Trabalhados – Salário Proporcional",
    description:
      "Calculadora de dias trabalhados grátis: veja o salário proporcional aos dias, o saldo de salário na rescisão, o valor do dia e da hora e o desconto de faltas.",
    summary: "Salário proporcional aos dias trabalhados, saldo de salário, valor do dia e da hora e desconto de faltas.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-26",
  },
  minutos: {
    path: "/calculadora-de-minutos/",
    label: "Calculadora de minutos",
    title: "Calculadora de Minutos – Converter Minutos em Horas",
    description:
      "Calculadora de minutos grátis: converta minutos em horas e horas em minutos, conte os minutos entre dois horários e some minutos a um horário.",
    summary: "Minutos em horas e horas em minutos, minutos entre horários e soma de minutos a um horário.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  ferias: {
    path: "/calculadora-de-ferias/",
    label: "Calculadora de férias",
    title: "Calculadora de Férias – Valor Líquido com 1/3 e Abono",
    description:
      "Calculadora de férias grátis: veja o valor líquido com 1/3, abono de 10 dias, desconto de INSS e IR, o prazo de pagamento e o dia da volta ao trabalho.",
    summary: "Valor bruto e líquido das férias, com 1/3, abono, INSS, imposto de renda e as datas.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-22",
  },
  gravidez: {
    path: "/calculadora-de-gravidez/",
    label: "Calculadora de gravidez",
    title: "Calculadora de Gravidez: Semanas e Data Provável do Parto",
    description:
      "Calcule de quantas semanas você está e a data provável do parto (DPP) pela última menstruação, pelo ultrassom ou pela concepção. Veja trimestre e exames.",
    summary: "Semanas de gestação, data provável do parto, trimestre e datas dos exames.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-12",
  },
  horas: {
    path: "/calculadora-de-horas/",
    label: "Calculadora de horas",
    title: "Calculadora de Horas e Tempo – Somar Horas Trabalhadas",
    description:
      "Calculadora de horas e tempo: some e subtraia horas, minutos e segundos, calcule as horas trabalhadas com intervalo e converta horas em decimal.",
    summary: "Horas trabalhadas, soma e subtração de horas e conversão para decimal.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  corridosUteis: {
    path: "/dias-corridos-e-dias-uteis/",
    label: "Calculadora de dias corridos",
    title: "Calculadora de Dias Corridos e Úteis – Grátis e Online",
    description:
      "Calculadora de dias corridos grátis: some dias corridos a uma data ou conte os dias entre datas, compare com dias úteis e veja quais prazos usam cada regra.",
    summary: "Some dias corridos a uma data e compare com a contagem em dias úteis.",
    group: "ferramenta",
    hasTool: true,
    priority: 0.8,
    updated: "2026-12-28",
  },
  feriados: {
    path: "/feriados-nacionais/",
    label: "Feriados nacionais",
    title: "Feriados Nacionais do Brasil – Calendário Completo",
    description:
      "Lista dos feriados nacionais e pontos facultativos do Brasil deste ano e do próximo, com dia da semana, datas móveis e base legal.",
    summary: "Calendário de feriados e pontos facultativos deste ano e do próximo.",
    group: "guia",
    priority: 0.7,
    updated: "2026-12-28",
  },
  blog: {
    path: "/blog/",
    label: "Blog",
    title: "Blog – Prazos, Datas e Calendário | Contador de Dias",
    description:
      "Artigos práticos sobre contagem de prazos, dias úteis, feriados e datas importantes, com exemplos e links para as ferramentas do site.",
    summary: "Artigos sobre prazos, dias úteis, feriados e datas.",
    group: "guia",
    priority: 0.6,
    updated: "2026-12-24",
  },
  autor: {
    path: "/autor/ashfaq-ahmed/",
    label: "Ashfaq Ahmed, autor",
    title: "Ashfaq Ahmed – Autor e Criador do Contador de Dias",
    description:
      "Conheça Ashfaq Ahmed, desenvolvedor web que cria as ferramentas e escreve os guias do Contador de Dias, e veja como os cálculos e os artigos são revisados.",
    summary: "Quem cria as ferramentas e escreve os artigos do site.",
    group: "institucional",
    priority: 0.4,
    updated: "2026-12-20",
  },
  sobre: {
    path: "/sobre/",
    label: "Sobre",
    title: "Sobre o Contador de Dias: Como os Cálculos São Feitos",
    description:
      "Conheça o Contador de Dias: o que a ferramenta faz, como os cálculos funcionam, quais regras seguimos e como mantemos os feriados atualizados.",
    summary: "Como o site funciona e como os cálculos são feitos.",
    group: "institucional",
    priority: 0.4,
    updated: "2026-12-28",
  },
  contato: {
    path: "/contato/",
    label: "Contato",
    title: "Contato: Fale com o Contador de Dias e Relate Erros",
    description:
      "Fale com o Contador de Dias por e-mail para relatar erros de cálculo, sugerir melhorias ou tirar dúvidas sobre as ferramentas e os artigos do site.",
    summary: "Relate erros ou envie sugestões.",
    group: "institucional",
    priority: 0.3,
    updated: "2026-12-28",
  },
  privacidade: {
    path: "/politica-de-privacidade/",
    label: "Política de Privacidade",
    title: "Política de Privacidade – Contador de Dias",
    description:
      "Saiba como o Contador de Dias trata dados pessoais conforme a LGPD: cálculos no navegador, sem cadastro e sem armazenamento de datas.",
    summary: "Como tratamos dados pessoais (LGPD).",
    group: "legal",
    priority: 0.2,
    updated: "2026-12-28",
  },
  termos: {
    path: "/termos-de-uso/",
    label: "Termos de Uso",
    title: "Termos de Uso – Contador de Dias",
    description: "Condições de uso do Contador de Dias: serviço oferecido, uso permitido, precisão das informações e responsabilidades.",
    summary: "Condições de uso do site.",
    group: "legal",
    priority: 0.2,
    updated: "2026-12-28",
  },
  cookies: {
    path: "/politica-de-cookies/",
    label: "Política de Cookies",
    title: "Política de Cookies – Contador de Dias",
    description:
      "Veja o que o Contador de Dias armazena no seu navegador, quais categorias de cookies existem e como alterar a sua escolha a qualquer momento.",
    summary: "O que fica salvo no seu navegador.",
    group: "legal",
    priority: 0.2,
    updated: "2026-12-28",
  },
  aviso: {
    path: "/aviso-legal/",
    label: "Aviso Legal",
    title: "Aviso Legal – Contador de Dias",
    description:
      "Os resultados do Contador de Dias são informativos. Veja o que os cálculos consideram e quando confirmar prazos com um profissional.",
    summary: "Limites dos cálculos e quando confirmar prazos.",
    group: "legal",
    priority: 0.2,
    updated: "2026-12-28",
  },
} satisfies Record<string, SitePage>;

export type PageKey = keyof typeof PAGES;

export const ALL_PAGES: SitePage[] = Object.values(PAGES);

/** Links simples do menu principal. O menu "Ferramentas" (TOOL_MENU) entra depois de "Início". */
export const MAIN_NAV: PageKey[] = ["home", "sobre"];

/** Menu "Ferramentas" do cabeçalho, em grupos. Toda página de ferramenta nova deve entrar aqui. */
export const TOOL_MENU: { title: string; items: PageKey[] }[] = [
  { title: "Contar dias", items: ["home", "uteis", "corridosUteis", "somar", "daqui30", "semanas"] },
  { title: "Prazos e trabalho", items: ["prazos", "horas", "minutos", "tempoServico", "ferias", "diasTrabalhados", "feriados"] },
  { title: "Datas e contagem regressiva", items: ["faltam", "anoNovo", "diaSemana", "diaAno"] },
  { title: "Pessoal", items: ["idade", "gravidez"] },
];

/** Rótulos do menu quando o "label" da página não serve (ex.: a home). */
export const MENU_LABELS: Partial<Record<PageKey, string>> = { home: "Contador de dias" };

/** Atalhos do rodapé: só as ferramentas principais (a lista completa fica no menu "Ferramentas"). */
export const FOOTER_TOOLS: PageKey[] = ["home", "uteis", "prazos", "somar", "faltam", "feriados"];
export const FOOTER_INSTITUTIONAL: PageKey[] = ["sobre", "contato", "privacidade", "termos", "cookies", "aviso"];
