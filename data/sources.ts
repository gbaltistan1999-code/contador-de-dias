/**
 * Fontes oficiais citadas nos artigos (campo "sources" do cabeçalho do Markdown).
 * Só entra aqui endereço aberto e conferido: o título da página precisa bater com a norma.
 */
const PLANALTO = "https://www.planalto.gov.br/ccivil_03";

export const SOURCES = {
  constituicao: { name: "Constituição Federal de 1988", url: `${PLANALTO}/constituicao/constituicao.htm` },
  clt: { name: "CLT – Decreto-Lei 5.452/1943", url: `${PLANALTO}/decreto-lei/del5452compilado.htm` },
  cpc: { name: "Código de Processo Civil – Lei 13.105/2015", url: `${PLANALTO}/_ato2015-2018/2015/lei/l13105.htm` },
  cpp: { name: "Código de Processo Penal – Decreto-Lei 3.689/1941", url: `${PLANALTO}/decreto-lei/del3689compilado.htm` },
  cdc: { name: "Código de Defesa do Consumidor – Lei 8.078/1990", url: `${PLANALTO}/leis/l8078compilado.htm` },
  codigoCivil: { name: "Código Civil – Lei 10.406/2002", url: `${PLANALTO}/leis/2002/l10406compilada.htm` },
  feriados: { name: "Feriados nacionais – Lei 662/1949", url: `${PLANALTO}/leis/l0662.htm` },
  conscienciaNegra: { name: "Dia da Consciência Negra – Lei 14.759/2023", url: `${PLANALTO}/_ato2023-2026/2023/lei/l14759.htm` },
  descansoSemanal: { name: "Descanso semanal remunerado – Lei 605/1949", url: `${PLANALTO}/leis/l0605.htm` },
  emenda141: { name: "Jornada de 40 horas e dois repousos semanais – Emenda Constitucional 141/2026", url: `${PLANALTO}/constituicao/emendas/emc/emc141.htm` },
  decretoJornada: { name: "Regulamento da nova jornada – Decreto 13.173/2026", url: `${PLANALTO}/_ato2023-2026/2026/decreto/d13173.htm` },
  portariaJornada: {
    name: "Jornada e repouso semanal – Portaria MTE 2.041/2026 (compilada)",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/Portaria2041de19denovembrode2026compiladaem11.12.26.pdf",
  },
  avisoPrevio: { name: "Aviso prévio proporcional – Lei 12.506/2011", url: `${PLANALTO}/_ato2011-2014/2011/lei/l12506.htm` },
  decimoTerceiro: { name: "13º salário – Lei 4.090/1962", url: `${PLANALTO}/leis/l4090.htm` },
  decimoTerceiroPagamento: { name: "Pagamento do 13º – Lei 4.749/1965", url: `${PLANALTO}/leis/l4749.htm` },
  seguroDesemprego: { name: "Seguro-desemprego – Lei 7.998/1990", url: `${PLANALTO}/leis/l7998.htm` },
  seguroDesempregoPedido: { name: "Solicitar o seguro-desemprego – portal gov.br", url: "https://www.gov.br/pt-br/servicos/solicitar-o-seguro-desemprego" },
  empresaCidada: { name: "Programa Empresa Cidadã – Lei 11.770/2008", url: `${PLANALTO}/_ato2007-2010/2008/lei/l11770.htm` },
  licencaPaternidade: { name: "Licença-paternidade – Lei 15.371/2026", url: `${PLANALTO}/_ato2023-2026/2026/lei/l15371.htm` },
  licencaInternacao: { name: "Licença-maternidade após internação – Lei 15.222/2025", url: `${PLANALTO}/_ato2023-2026/2025/lei/l15222.htm` },
} satisfies Record<string, { name: string; url: string }>;

export type SourceKey = keyof typeof SOURCES;
