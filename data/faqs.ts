/** Perguntas frequentes. O mesmo texto é exibido na página e usado no schema FAQPage. */

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "O que é contador de dias?",
    answer:
      "Um contador de dias é uma ferramenta que calcula quantos dias existem entre duas datas. O nosso também separa dias úteis, fins de semana e feriados nacionais, soma ou subtrai dias de uma data e mostra quantos dias faltam para um evento.",
  },
  {
    question: "Como fazer contador de dias?",
    answer:
      "Basta subtrair a data inicial da data final. Na prática, o jeito mais simples é usar a ferramenta desta página: informe a data inicial e a final e o resultado aparece na hora. Se preferir uma planilha, digite as datas em duas células e use =DIAS(data_final; data_inicial) no Excel ou no Google Sheets.",
  },
  {
    question: "Como usar uma calculadora de dias para contar dias entre duas datas?",
    answer:
      "No topo desta página, deixe selecionado o modo “Diferença entre datas”. No campo “Data inicial”, digite ou escolha no calendário o primeiro dia do período; no campo “Data final”, o último. Se uma das datas for hoje, toque no botão “Hoje” ao lado do campo. O resultado aparece na hora (no celular, toque em “Mostrar resultado” para ir direto a ele), com o total de dias corridos, os dias úteis, as semanas e os feriados do período. Por exemplo, de 10/01/2027 a 25/03/2027 são 74 dias. Por padrão, o dia inicial não entra na conta; se precisar incluí-lo, ative “Contar também o dia inicial (+1 dia)” nas opções de contagem.",
  },
  {
    question: "Como fazer a contagem de dias corretamente?",
    answer:
      "Na contagem de dias entre datas, a regra mais usada é não contar o dia inicial e contar o dia final. Depois, defina se a contagem é em dias corridos, com todos os dias do calendário, ou em dias úteis, sem fins de semana e feriados. Exemplo: de 01/03/2027 a 31/03/2027 são 30 dias corridos, ou 31 se você contar também o primeiro dia. Em dias úteis, são 21, porque a conta tira os fins de semana e a Sexta-feira Santa (26/03). Na ferramenta acima, basta informar as duas datas para ver os dois resultados.",
  },
  {
    question: "Como contar quantos dias se passaram até hoje?",
    answer:
      "Informe a data de início como data inicial e toque em “Hoje” na data final. O contador mostra na hora quantos dias se passaram, além das semanas e do período em anos, meses e dias. De 01/03/2026 a 24/12/2026, por exemplo, são 298 dias. Se o primeiro dia também precisa contar, ative a opção “+1 dia”.",
  },
  {
    question: "Quanto é 90 dias a partir de uma data?",
    answer:
      "Some 90 dias corridos à data de partida, sem contar o próprio dia de partida. Por exemplo, 90 dias a partir de 27/11/2026 caem em 25/02/2027. Use o modo “Adicionar dias” com o atalho 90 para calcular a partir de qualquer data, em dias corridos ou úteis.",
  },
  {
    question: "Sábado é dia útil?",
    answer:
      "Depende da regra. Para prazos processuais e bancários, o sábado normalmente não é dia útil. Já para o pagamento de salário até o 5º dia útil, o sábado costuma ser contado como dia útil. Por isso a ferramenta permite escolher a semana de trabalho de segunda a sexta ou de segunda a sábado.",
  },
  {
    question: "Fevereiro tem quantos dias?",
    answer:
      "Fevereiro tem 28 dias nos anos comuns e 29 nos anos bissextos. São bissextos os anos divisíveis por 4, exceto os terminados em 00 que não são divisíveis por 400. Assim, 2028 é bissexto e 2100 não será. O contador já aplica essa regra automaticamente.",
  },
  {
    question: "Como contar semanas entre datas?",
    answer:
      "Conte os dias entre as datas e divida por 7: o resultado inteiro são as semanas e o resto são os dias. De 02/03/2026 a 14/05/2026 há 73 dias, ou seja, 10 semanas e 3 dias. O contador mostra esse número automaticamente.",
  },
  {
    question: "A data inicial entra na contagem?",
    answer:
      "Por padrão, não: a contagem exclui o dia inicial e inclui o dia final, regra usada na maioria dos prazos no Brasil. Se você quer contar os dois dias (por exemplo, a duração de um evento de 01/10 a 31/10), ative a opção “Contar também o dia inicial (+1 dia)”.",
  },
  {
    question: "O contador considera feriados estaduais e municipais?",
    answer:
      "Os estaduais, sim, se você escolher o estado no campo “Feriados estaduais” das opções de contagem. Entram os feriados criados por lei estadual, como 9 de julho em São Paulo e 23 de abril no Rio de Janeiro. Feriados municipais, recessos forenses, pontos facultativos extras e datas transferidas por decreto não entram, então confirme prazos locais com o órgão responsável.",
  },
  {
    question: "Quantos dias úteis tem um mês?",
    answer:
      "Normalmente entre 19 e 23, dependendo de quantos fins de semana e feriados caem no mês. Outubro de 2026, por exemplo, tem 31 dias corridos e 21 dias úteis. Para saber o número exato de qualquer mês, informe o primeiro e o último dia e ative “Contar também o dia inicial”.",
  },
  {
    question: "Meus dados ficam salvos?",
    answer:
      "Não. Os cálculos são feitos no seu navegador e nenhuma data é enviada ou armazenada pelo site. Só guardamos no seu navegador a sua escolha sobre cookies. Se você copiar um link de compartilhamento, as datas ficam no próprio endereço do link.",
  },
];

export const UTEIS_FAQS: FaqItem[] = [
  {
    question: "Quais dias não contam como dias úteis?",
    answer:
      "Sábados, domingos e feriados nacionais. Se você escolher a semana de segunda a sábado, só o domingo é descanso. Pontos facultativos (Carnaval, Quarta-feira de Cinzas e Corpus Christi) só deixam de ser úteis quando você ativa essa opção.",
  },
  {
    question: "Quantos dias úteis tem 2026?",
    answer:
      "Considerando apenas os feriados nacionais e a semana de segunda a sexta, 2026 tem 252 dias úteis. Se os pontos facultativos de Carnaval, Quarta-feira de Cinzas e Corpus Christi também forem considerados, são 248.",
  },
  {
    question: "Como somar dias úteis a uma data?",
    answer:
      "Use a aba “Adicionar dias úteis”. A data de partida não conta: a contagem começa no próximo dia útil, pulando fins de semana e feriados. Exemplo: 15 dias úteis depois de 16/11/2026 caem em 08/12/2026, porque 20/11 é feriado.",
  },
  {
    question: "Feriado que cai no sábado ou domingo muda a conta?",
    answer:
      "Não. Um feriado no fim de semana não reduz os dias úteis, porque o dia já não seria útil. Na lista de feriados do resultado ele aparece marcado como “cai no fim de semana — não altera a conta”.",
  },
  {
    question: "Por que meu resultado é diferente do da empresa ou do tribunal?",
    answer:
      "Normalmente por causa de feriados locais, recessos, pontos facultativos extras ou de uma regra diferente sobre o dia inicial. O contador usa os feriados nacionais e, se você escolher o estado, os feriados estaduais previstos em lei; os municipais não entram. Para prazos com consequências jurídicas ou financeiras, confirme com um profissional.",
  },
];

export const PRAZOS_FAQS: FaqItem[] = [
  {
    question: "Como usar a calculadora de prazos?",
    answer:
      "Escolha o tipo de prazo (dias úteis, penal ou corridos), informe a data da intimação e a quantidade de dias. Se a data for a da disponibilização no Diário de Justiça eletrônico, ligue a opção do DJe. A calculadora de prazo mostra o vencimento, o primeiro dia contado e a contagem dia a dia, com os fins de semana, feriados e dias de suspensão que ficaram de fora.",
  },
  {
    question: "Como contar um prazo processual no CPC?",
    answer:
      "Em dias úteis (art. 219), excluindo o dia do começo e incluindo o do vencimento (art. 224). Se a intimação foi numa segunda-feira, a contagem começa na terça; sábados, domingos e feriados não entram. Se a intimação cair em dia sem expediente, ela vale como feita no primeiro dia útil seguinte.",
  },
  {
    question: "O dia da intimação conta no prazo?",
    answer:
      "Não. O dia do começo é sempre excluído e o dia do vencimento é incluído. Com intimação na quinta-feira, o primeiro dia do prazo é a sexta-feira, se ela for dia útil.",
  },
  {
    question: "Quando começa o prazo de uma publicação no DJe?",
    answer:
      "A publicação é considerada feita no primeiro dia útil seguinte à disponibilização, e o prazo começa no dia útil depois da publicação (Lei 11.419/2006, art. 4º, e CPC, art. 224). Disponibilização na quinta-feira, 04/03/2027: publicação na sexta, 05/03, e primeiro dia do prazo na segunda, 08/03.",
  },
  {
    question: "Prazo processual conta sábado, domingo e feriado?",
    answer:
      "No processo civil, no trabalhista e nos juizados, não: só contam os dias úteis. No processo penal, sim: os prazos são contínuos e incluem fins de semana e feriados, mas começam e vencem sempre em dia útil.",
  },
  {
    question: "Quem tem prazo em dobro?",
    answer:
      "A Fazenda Pública (União, estados, municípios, autarquias e fundações públicas), o Ministério Público e a Defensoria Pública, em todas as manifestações (CPC, arts. 180, 183 e 186), e os litisconsortes com advogados de escritórios diferentes, mas só em processos físicos (art. 229). Nos Juizados Especiais Federais e da Fazenda Pública, não há prazo em dobro para o poder público.",
  },
  {
    question: "O prazo corre no recesso forense?",
    answer:
      "Não. Os prazos processuais ficam suspensos de 20 de dezembro a 20 de janeiro, inclusive (CPC, art. 220; CLT, art. 775-A; CPP, art. 798-A, com exceções no processo penal). A contagem para e recomeça de onde parou em 21 de janeiro. A calculadora aplica essa suspensão automaticamente.",
  },
  {
    question: "A calculadora considera feriados estaduais e municipais?",
    answer:
      "Não. Ela considera os feriados nacionais e, se você ligar a opção, os feriados forenses da Justiça Federal. Feriados locais e dias sem expediente decretados por cada tribunal precisam ser conferidos no calendário do tribunal. Na dúvida, trabalhe com a data mais cedo.",
  },
];

export const SOMAR_FAQS: FaqItem[] = [
  {
    question: "Como contar dias a partir de uma data?",
    answer:
      "Comece a contar no dia seguinte à data de partida: ela é o ponto de partida e não entra na conta. A partir de sexta-feira, 15/01/2027, por exemplo, o 1º dia é 16/01 e o 30º dia cai no domingo, 14/02/2027. Na calculadora, informe a data, a quantidade de dias e veja o resultado com o dia da semana. Se o primeiro dia também precisar contar, como na duração de um evento, some 1 dia ao total.",
  },
  {
    question: "A data de partida conta quando somo dias?",
    answer:
      "Não. Somar 1 dia a 15/01/2027 resulta em 16/01/2027. É a mesma lógica de “daqui a X dias”: o dia de hoje é o ponto de partida e não entra na contagem.",
  },
  {
    question: "Qual a data daqui a 90 dias?",
    answer:
      "Abra o modo “Adicionar dias”, deixe a data inicial como hoje e toque no atalho 90. O resultado mostra a data e o dia da semana. A partir de 15/01/2027, por exemplo, 90 dias corridos caem em 15/04/2027, uma quinta-feira.",
  },
  {
    question: "Como subtrair dias de uma data?",
    answer:
      "Escolha a operação “Subtrair”. Assim você descobre, por exemplo, que 45 dias antes de 10/03/2027 é domingo, 24/01/2027. Funciona com dias corridos e com dias úteis.",
  },
  {
    question: "E se o resultado cair num fim de semana ou feriado?",
    answer:
      "O contador avisa. Muitos prazos vencidos em dia não útil são prorrogados para o próximo dia útil, mas isso depende da regra do contrato, da lei ou do órgão. Confirme sempre a regra aplicável.",
  },
  {
    question: "Qual a quantidade máxima de dias?",
    answer: "Você pode somar ou subtrair até 36.500 dias, cerca de 100 anos. Aceitamos números inteiros, com ou sem ponto de milhar (1.000).",
  },
  {
    question: "Somar 30 dias é o mesmo que somar 1 mês?",
    answer:
      "Nem sempre. Somar 30 dias avança exatamente 30 dias no calendário, e somar 1 mês leva ao mesmo dia do mês seguinte. Como os meses têm de 28 a 31 dias, os resultados mudam: 31/01/2027 mais 30 dias é 02/03/2027, mas mais 1 mês é 28/02/2027, o último dia de fevereiro.",
  },
  {
    question: "Como somar dias úteis a uma data?",
    answer:
      "Escolha o tipo “Dias úteis” na calculadora. A contagem começa no próximo dia útil e pula sábados, domingos e feriados nacionais. Para incluir os feriados do seu estado, escolha o estado no campo “Feriados estaduais”. A partir de sexta-feira, 15/01/2027, por exemplo, 30 dias úteis terminam em 26/02/2027.",
  },
  {
    question: "Como somar dias a uma data no Excel?",
    answer:
      "Com a data na célula A1, escreva =A1+30 para somar 30 dias corridos ou =A1-30 para subtrair. Para dias úteis, use =DIATRABALHO(A1;30), que pula fins de semana; os feriados só entram se você informar uma lista deles como terceiro argumento. Depois, formate a célula como data.",
  },
];

export const FALTAM_FAQS: FaqItem[] = [
  {
    question: "Como é calculado quantos dias faltam?",
    answer:
      "Contamos os dias de calendário entre a data de hoje no seu dispositivo e a data do evento. Se o evento é amanhã, falta 1 dia. A contagem regressiva em horas, minutos e segundos usa o horário de Brasília.",
  },
  {
    question: "Quantos dias faltam para o Natal?",
    answer:
      "Toque em “Natal” na ferramenta para ver o número atualizado. A tabela de próximos eventos desta página também mostra os dias restantes para Natal, Ano Novo, Carnaval e outras datas.",
  },
  {
    question: "Faltam quantos dias para uma data específica, como 20 de dezembro?",
    answer:
      "Informe a data no campo “Data do evento” e o resultado aparece na hora: quantos dias faltam e a contagem regressiva em horas, minutos e segundos. Funciona para qualquer data, como o dia 20 de dezembro, 31 de outubro, um aniversário ou o fim de um prazo.",
  },
  {
    question: "Tem uma contagem só para o Ano Novo?",
    answer:
      "Sim. A página “Quantos dias faltam para o Ano Novo” tem uma contagem regressiva dedicada até a meia-noite de 1º de janeiro, com os dias que restam no ano, os dias úteis até 31 de dezembro e o horário da virada em cada fuso do Brasil.",
  },
  {
    question: "Por que o horário é o de Brasília?",
    answer:
      "Para que a contagem regressiva seja igual para todos os visitantes. Se você está em outro fuso, ajuste o horário informado. O número de dias restantes usa a data do seu próprio dispositivo.",
  },
  {
    question: "A contagem funciona com a tela bloqueada?",
    answer:
      "A contagem pausa quando a aba não está visível, para economizar bateria, e se atualiza assim que você volta. O resultado é sempre recalculado a partir do relógio do dispositivo.",
  },
];

export const ANO_NOVO_FAQS: FaqItem[] = [
  {
    question: "Quantos dias faltam para o Ano Novo?",
    answer:
      "Depende do dia de hoje: a contagem no topo desta página mostra o número atualizado, com horas, minutos e segundos até a meia-noite de 1º de janeiro no horário de Brasília. Como exemplo, em 13 de dezembro de 2026 faltam 19 dias para o Ano Novo de 2027.",
  },
  {
    question: "Quantos dias faltam para acabar o ano?",
    answer:
      "É sempre 1 a menos do que os dias que faltam para o Ano Novo, porque a conta vai até 31 de dezembro, e não até 1º de janeiro. Em 13 de dezembro de 2026, por exemplo, restam 18 dias no ano depois de hoje (de 14 a 31 de dezembro), e faltam 19 dias para o Ano Novo.",
  },
  {
    question: "Em que dia da semana cai o Ano Novo de 2027?",
    answer:
      "Numa sexta-feira. Como 1º de janeiro é feriado nacional, o Ano Novo de 2027 forma um fim de semana prolongado de sexta a domingo, de 1º a 3 de janeiro. O de 2028 cairá num sábado.",
  },
  {
    question: "1º de janeiro é feriado?",
    answer:
      "Sim. O dia 1º de janeiro, Dia da Confraternização Universal, é feriado nacional em todo o Brasil, pela Lei 662/1949. Em 2027, ele cai numa sexta-feira.",
  },
  {
    question: "31 de dezembro é feriado?",
    answer:
      "Não. A véspera de Ano Novo não é feriado nacional. O governo federal costuma declarar ponto facultativo à tarde para os seus servidores, e muitas empresas e lojas funcionam em horário reduzido, mas para a maioria dos trabalhadores é um dia útil, salvo acordo, convenção coletiva ou lei local.",
  },
  {
    question: "A que horas é a virada do ano em Brasília?",
    answer:
      "À meia-noite (00:00) do dia 1º de janeiro. No Brasil, a virada acontece em quatro horários: Fernando de Noronha chega ao Ano Novo uma hora antes de Brasília, às 23:00 no horário de Brasília; o Amazonas e boa parte do Centro-Oeste, uma hora depois; e o Acre, duas horas depois.",
  },
  {
    question: "Qual lugar comemora o Ano Novo primeiro?",
    answer:
      "A Ilha Christmas (Kiritimati), em Kiribati, no Pacífico, que fica no fuso UTC+14. Lá a meia-noite chega quando ainda são 7 da manhã do dia 31 de dezembro em Brasília. Os últimos lugares habitados são a Samoa Americana e Niue (UTC−11), onde o ano vira às 8 da manhã de 1º de janeiro, no horário de Brasília.",
  },
  {
    question: "2027 será um ano bissexto?",
    answer:
      "Não. 2027 terá 365 dias, e fevereiro terminará no dia 28. O próximo ano bissexto será 2028.",
  },
];

export const SEMANAS_FAQS: FaqItem[] = [
  {
    question: "Como converter dias em semanas?",
    answer: "Divida o número de dias por 7. A parte inteira são as semanas e o resto são os dias. Exemplo: 73 dias = 10 semanas e 3 dias.",
  },
  {
    question: "Quantas semanas tem um ano?",
    answer:
      "Um ano comum tem 52 semanas e 1 dia; um ano bissexto tem 52 semanas e 2 dias. No calendário ISO, alguns anos, como 2026, chegam a ter 53 semanas numeradas.",
  },
  {
    question: "Posso usar a contagem de semanas para a gestação?",
    answer:
      "Como estimativa, sim: a idade gestacional costuma ser contada em semanas a partir da data da última menstruação, e 40 semanas equivalem a 280 dias. A data provável do parto, porém, deve ser definida e acompanhada pelo seu médico. Para a conta completa, use a calculadora de gravidez.",
  },
  {
    question: "A semana ISO é a mesma semana do calendário?",
    answer:
      "Não necessariamente. A semana ISO começa na segunda-feira e a semana 1 é a que contém a primeira quinta-feira do ano. Por isso 31/12/2026 e 01/01/2027 estão na semana 53 de 2026.",
  },
];

export const CORRIDOS_FAQS: FaqItem[] = [
  {
    question: "Como usar a calculadora de dias corridos?",
    answer:
      "Para saber a data final de um prazo, escolha o modo Somar dias, informe a data de partida e a quantidade de dias. Para saber quantos dias existem entre duas datas, escolha o modo Entre datas. A contagem é feita em dias corridos, com sábados, domingos e feriados, e o resultado mostra o dia da semana e o próximo dia útil quando a data final cai em um dia não útil.",
  },
  {
    question: "A calculadora de dias corridos conta o primeiro dia?",
    answer:
      "Não. Como na maioria dos prazos, o dia de partida não entra e o último dia entra. Assim, 30 dias corridos a partir de 04/01/2027 terminam em 03/02/2027. Se você precisa contar também o primeiro dia, como na duração de uma viagem, use o modo Entre datas e marque a opção de contar o dia inicial.",
  },
  {
    question: "O que são dias corridos?",
    answer: "São todos os dias do calendário, sem exceção: dias de semana, sábados, domingos e feriados.",
  },
  {
    question: "7 dias corridos contam sábado e domingo?",
    answer:
      "Sim. Em dias corridos, sábados, domingos e feriados entram na contagem. Exemplo: 7 dias corridos a partir de sexta-feira, 08/01/2027, terminam na sexta seguinte, 15/01/2027, contando o sábado e o domingo do meio. Se fossem 7 dias úteis, o prazo só terminaria na terça-feira, 19/01/2027. O mesmo vale para as férias CLT: 30 dias de férias incluem os fins de semana e os feriados do período.",
  },
  {
    question: "O que significa 30 dias corridos?",
    answer:
      "Significa contar 30 dias seguidos no calendário, sem pular nenhum: dias de semana, sábados, domingos e feriados. Na maioria das regras, o dia de início não entra e a contagem começa no dia seguinte. Assim, 30 dias corridos a partir de segunda-feira, 04/01/2027, terminam na quarta-feira, 03/02/2027. Note que 30 dias corridos não é o mesmo que um mês: a partir de 04/01, um mês terminaria em 04/02.",
  },
  {
    question: "Como contar dias corridos a partir de uma data?",
    answer:
      "Comece no dia seguinte à data de início e conte todos os dias do calendário até chegar ao número de dias do prazo. O jeito mais rápido é usar a calculadora de somar dias a uma data: informe a data de início e a quantidade, como 30, 60 ou 90 dias, e ela mostra a data final com o dia da semana. Por exemplo, 60 dias corridos a partir de 04/01/2027 caem na sexta-feira, 05/03/2027.",
  },
  {
    question: "O que são dias úteis?",
    answer:
      "São os dias de trabalho, normalmente de segunda a sexta, excluindo feriados. Em algumas regras, como o pagamento de salário, o sábado também é considerado dia útil.",
  },
  {
    question: "O prazo do CDC para devolver uma compra online é em dias úteis?",
    answer:
      "Não. O direito de arrependimento do art. 49 do Código de Defesa do Consumidor é de 7 dias corridos, contados da assinatura ou do recebimento do produto.",
  },
  {
    question: "Prazos processuais são em dias corridos ou úteis?",
    answer:
      "Pelo art. 219 do CPC, prazos processuais fixados em dias contam apenas os dias úteis. Na Justiça do Trabalho, o art. 775 da CLT tem regra semelhante. Recessos e feriados forenses locais também influenciam, então confirme com um advogado.",
  },
];

export const FERIADOS_FAQS: FaqItem[] = [
  {
    question: "Quantos feriados nacionais existem?",
    answer:
      "Em 2026 o calendário federal tem 10 feriados nacionais, incluindo a Paixão de Cristo e o Dia Nacional de Zumbi e da Consciência Negra, que se tornou feriado nacional em 2024.",
  },
  {
    question: "Carnaval é feriado nacional?",
    answer:
      "Não. No calendário federal, a segunda e a terça de Carnaval são pontos facultativos, assim como a Quarta-feira de Cinzas (até as 14h) e Corpus Christi. Alguns estados e municípios os declaram feriado por lei própria.",
  },
  {
    question: "Por que algumas datas mudam todo ano?",
    answer:
      "Porque dependem da Páscoa, que cai no primeiro domingo após a primeira lua cheia do outono no hemisfério sul. Carnaval, Paixão de Cristo e Corpus Christi são calculados a partir dela.",
  },
  {
    question: "Os feriados estaduais estão na lista?",
    answer:
      "Não. A tabela mostra apenas feriados e pontos facultativos nacionais. Feriados estaduais e municipais variam conforme o local e devem ser consultados no calendário oficial do seu estado ou cidade.",
  },
];

export const DIA_SEMANA_FAQS: FaqItem[] = [
  {
    question: "Como descobrir o dia da semana de uma data?",
    answer:
      "Informe a data na ferramenta desta página e o dia da semana aparece na hora, junto com a data por extenso, o dia do ano e a semana ISO. Funciona para datas passadas e futuras, de 1000 a 9999.",
  },
  {
    question: "Em que dia da semana foi a Independência do Brasil?",
    answer: "O 7 de setembro de 1822 foi um sábado. A Lei Áurea foi assinada em um domingo, 13 de maio de 1888, e a República foi proclamada em uma sexta-feira, 15 de novembro de 1889.",
  },
  {
    question: "Em que dia da semana cai o Natal de 2027?",
    answer: "O Natal de 2027, 25 de dezembro, cai em um sábado. Em 2026, o Natal é numa sexta-feira.",
  },
  {
    question: "Por que a mesma data muda de dia da semana a cada ano?",
    answer:
      "Porque um ano comum tem 365 dias, ou seja, 52 semanas e 1 dia. Por isso a mesma data avança um dia da semana por ano, e dois dias quando passa por um 29 de fevereiro de ano bissexto.",
  },
  {
    question: "A ferramenta funciona para datas muito antigas?",
    answer:
      "Sim, mas com uma ressalva: datas anteriores a 15 de outubro de 1582 são calculadas no calendário gregoriano estendido para trás. Na época, Portugal e o Brasil usavam o calendário juliano, então documentos históricos podem trazer outro dia da semana. A chegada de Cabral, em 22 de abril de 1500, por exemplo, foi uma quarta-feira no calendário da época.",
  },
];

export const DIA_ANO_FAQS: FaqItem[] = [
  {
    question: "Como saber que dia do ano é hoje?",
    answer:
      "Some os dias dos meses que já terminaram e acrescente o dia de hoje. Em 12 de dezembro de 2026, por exemplo, janeiro a novembro somam 334 dias; mais 12, é o 346º dia do ano. A ferramenta desta página faz essa conta automaticamente com a data do seu dispositivo.",
  },
  {
    question: "Como calcular quantos dias restam no ano?",
    answer:
      "Subtraia o número do dia de hoje do total de dias do ano (365, ou 366 em ano bissexto). Em 12 de dezembro de 2026, o 346º dia, restam 19 dias no ano, sem contar o próprio dia 12. Para a contagem regressiva até a virada, em horas, minutos e segundos, veja a página quantos dias faltam para o Ano Novo.",
  },
  {
    question: "Quantos dias do ano já se passaram?",
    answer:
      "É o número do dia de hoje menos 1, se você não contar o dia atual. No 346º dia do ano, por exemplo, já se passaram 345 dias completos. A ferramenta mostra os dois números e a porcentagem do ano que já passou.",
  },
  {
    question: "Qual é o dia do meio do ano?",
    answer:
      "Em um ano comum, como 2027, é 2 de julho: o 183º dia, com 182 dias antes e 182 depois. Em um ano bissexto, como 2028, o meio do ano fica entre 1º e 2 de julho.",
  },
  {
    question: "Qual é o 100º dia do ano?",
    answer: "Em um ano comum, é 10 de abril. Em um ano bissexto, por causa do 29 de fevereiro, é 9 de abril. Em 2027, o 100º dia cai num sábado.",
  },
  {
    question: "O que é data juliana?",
    answer:
      "No comércio e na indústria, data juliana é a data escrita pelo número do dia no ano, de 001 a 365 (ou 366), em geral precedido do ano com dois dígitos: 27032 é o 32º dia de 2027, ou seja, 1º de fevereiro de 2027. Ela aparece em códigos de lote e de fabricação. Não confunda com o calendário juliano, o antigo calendário de Júlio César.",
  },
  {
    question: "Em que semana do ano estamos?",
    answer:
      "A ferramenta mostra a semana pelo padrão ISO 8601, em que a semana começa na segunda-feira e a semana 1 é a que contém a primeira quinta-feira do ano. Por esse padrão, 2026 tem 53 semanas, e o dia 1º de janeiro de 2027 ainda pertence à semana 53 de 2026.",
  },
];

export const GRAVIDEZ_FAQS: FaqItem[] = [
  {
    question: "Como calcular de quantas semanas estou?",
    answer:
      "Conte os dias desde o 1º dia da última menstruação (DUM) até hoje e divida por 7: o resultado inteiro são as semanas e o resto são os dias. Com DUM em 01/11/2026, em 12/12/2026 a gestação está com 5 semanas e 6 dias, ou seja, na 6ª semana.",
  },
  {
    question: "Como calcular a data provável do parto?",
    answer:
      "Some 280 dias (40 semanas) ao 1º dia da última menstruação. Com DUM em 01/11/2026, a data provável do parto é 08/08/2027. Pela regra de Naegele, que dá praticamente o mesmo resultado, some 7 dias à DUM, volte 3 meses e acrescente 1 ano.",
  },
  {
    question: "Quantas semanas dura uma gravidez?",
    answer:
      "Cerca de 40 semanas, ou 280 dias, contadas a partir da última menstruação. Como a concepção acontece por volta de duas semanas depois da DUM, o bebê se desenvolve por cerca de 38 semanas.",
  },
  {
    question: "40 semanas de gravidez são quantos meses?",
    answer:
      "Cerca de 9 meses. No Brasil, é comum dividir assim: 1º mês até a 4ª semana, 2º até a 8ª, 3º até a 13ª, 4º até a 17ª, 5º até a 22ª, 6º até a 27ª, 7º até a 31ª, 8º até a 35ª e 9º mês da 36ª à 40ª semana.",
  },
  {
    question: "Quando começa cada trimestre da gravidez?",
    answer:
      "O 1º trimestre vai até 13 semanas e 6 dias, o 2º trimestre vai de 14 semanas a 27 semanas e 6 dias, e o 3º trimestre começa com 28 semanas e vai até o parto.",
  },
  {
    question: "Com quantas semanas o bebê é considerado a termo?",
    answer:
      "A partir de 37 semanas completas. Antes disso, o parto é considerado prematuro (pré-termo). De 37 a 38 semanas é o termo precoce, de 39 a 40 semanas, o termo completo, com 41 semanas, o termo tardio, e a partir de 42 semanas, pós-termo.",
  },
  {
    question: "O bebê nasce na data provável do parto?",
    answer:
      "Raramente. A DPP é uma estimativa, e só uma pequena parte dos bebês nasce exatamente nesse dia. A maioria nasce entre 37 e 42 semanas. O ultrassom do 1º trimestre costuma ser o método mais preciso, e o médico pode ajustar a data com base nele.",
  },
  {
    question: "Quando posso começar a licença-maternidade?",
    answer:
      "A partir de 28 dias antes do parto, com atestado médico, ou no dia do parto. A calculadora mostra a data que corresponde a 28 dias antes da DPP. Veja como contar os 120 ou 180 dias no artigo sobre licença-maternidade e paternidade.",
  },
];

export const IDADE_FAQS: FaqItem[] = [
  {
    question: "Como calcular a idade exata?",
    answer:
      "Primeiro conte os anos completos: subtraia o ano de nascimento do ano atual e diminua 1 se o aniversário deste ano ainda não chegou. Depois conte os meses completos desde o último aniversário e, por fim, os dias que sobram. A calculadora desta página faz essa conta na hora e mostra também o total de dias, semanas e meses vividos.",
  },
  {
    question: "Como calcular a idade no Excel ou no Google Sheets?",
    answer:
      "Com a data de nascimento na célula A2, use =DATADIF(A2;HOJE();\"Y\") para os anos completos. Para a idade exata, junte três partes: =DATADIF(A2;HOJE();\"Y\")&\" anos, \"&DATADIF(A2;HOJE();\"YM\")&\" meses e \"&DATADIF(A2;HOJE();\"MD\")&\" dias\". A própria Microsoft avisa que a unidade \"MD\" pode dar resultados imprecisos em alguns casos; na dúvida, confira os dias com a calculadora.",
  },
  {
    question: "Quem nasceu em 29 de fevereiro faz aniversário quando?",
    answer:
      "Nos anos bissextos, no próprio dia 29. Nos outros anos, muita gente comemora em 28 de fevereiro, mas, para efeitos legais, o ano se completa em 1º de março: pelo Código Civil (art. 132, § 3º), um prazo em anos que não tem dia correspondente termina no dia seguinte. Assim, quem nasceu em 29/02/2008 atinge a maioridade em 1º/03/2026.",
  },
  {
    question: "Quantos dias eu já vivi?",
    answer:
      "Informe a sua data de nascimento na calculadora: ela mostra o total de dias vividos, o equivalente em semanas, meses e horas, e a data em que você vai completar o próximo marco, como 10.000 dias, que equivale a cerca de 27 anos e 4 meses.",
  },
  {
    question: "Com quantos anos a pessoa é considerada idosa no Brasil?",
    answer:
      "Aos 60 anos, segundo o Estatuto da Pessoa Idosa (Lei nº 10.741/2003). A partir daí há atendimento prioritário, por exemplo. Alguns direitos têm idade própria: a gratuidade no transporte coletivo urbano vale a partir dos 65 anos, e quem tem 80 anos ou mais tem prioridade especial sobre os demais idosos.",
  },
  {
    question: "Dá para calcular a idade em uma data passada ou futura?",
    answer:
      "Sim. Troque a data do campo “Calcular a idade em”. É útil para conferir se você terá a idade mínima ou máxima exigida por um edital na data da inscrição ou da posse, ou para saber quantos anos alguém tinha em um acontecimento.",
  },
  {
    question: "A calculadora guarda a minha data de nascimento?",
    answer:
      "Não. O cálculo é feito no seu próprio navegador e nenhuma data é enviada ou armazenada. A data só aparece no endereço da página se você usar o botão “Copiar link” para compartilhar o resultado.",
  },
];

export const HORAS_FAQS: FaqItem[] = [
  {
    question: "Como calcular horas trabalhadas?",
    answer:
      "Subtraia o horário de entrada do horário de saída e depois desconte o intervalo. Exemplo: entrada às 8:00, almoço das 12:00 às 13:00 e saída às 17:24 dão 9:24 entre entrada e saída, menos 1:00 de intervalo, ou seja, 8:24 trabalhadas. Na calculadora, basta preencher os quatro horários.",
  },
  {
    question: "Como somar horas e minutos?",
    answer:
      "Some as horas com as horas e os minutos com os minutos. Se os minutos passarem de 59, transforme cada 60 minutos em 1 hora. Exemplo: 7:45 + 8:30 = 15 horas e 75 minutos = 16:15. Na calculadora de horas e minutos, preencha horas, minutos e, se precisar, segundos em cada linha, e o total aparece na hora.",
  },
  {
    question: "Como subtrair horas e minutos?",
    answer:
      "Subtraia os minutos dos minutos e as horas das horas. Se os minutos de cima forem menores, pegue 1 hora emprestada e transforme em 60 minutos. Exemplo: 8:15 − 2:40 vira 7:75 − 2:40 = 5:35. Na calculadora de horas e minutos, toque no sinal de + da linha para trocá-lo por − e o resultado já sai descontado.",
  },
  {
    question: "Como transformar horas em decimal?",
    answer:
      "Divida os minutos por 60 e some às horas. Assim, 7:45 vira 7 + 45/60 = 7,75, e 7:30 vira 7,50. Cuidado com o erro comum de escrever 7h30 como 7,30: em decimal, 7,30 corresponde a 7 horas e 18 minutos.",
  },
  {
    question: "Quantas horas extras posso fazer por dia?",
    answer:
      "Pela CLT (art. 59), até 2 horas extras por dia, com adicional de pelo menos 50% sobre a hora normal, conforme a Constituição. Acordos e convenções coletivas podem prever percentuais maiores, e há exceções previstas em lei.",
  },
  {
    question: "Qual é o intervalo mínimo de almoço pela CLT?",
    answer:
      "Para jornadas acima de 6 horas, o intervalo deve ser de no mínimo 1 hora e no máximo 2 horas (art. 71). Para jornadas de mais de 4 até 6 horas, são 15 minutos. Desde a Reforma Trabalhista, acordo ou convenção coletiva pode reduzir o intervalo para até 30 minutos nas jornadas acima de 6 horas.",
  },
  {
    question: "Por que a jornada de 42 horas dá 8:24 por dia?",
    answer:
      "Porque 42 horas divididas por 5 dias de trabalho dão 8,4 horas por dia, e 0,4 hora são 24 minutos. O limite de 42 horas semanais vale de 16/12/2026 a 15/12/2027. A partir de 16/12/2027, a semana passa a ter 40 horas, ou 8:00 por dia em 5 dias.",
  },
  {
    question: "A calculadora funciona para turnos que passam da meia-noite?",
    answer:
      "Sim. Se a saída for menor que a entrada, como entrada às 22:00 e saída às 6:00, a calculadora entende que o turno virou o dia e conta 8 horas, descontando o intervalo, se houver.",
  },
  {
    question: "Como calcular o tempo entre dois horários?",
    answer:
      "Subtraia o horário de início do horário de fim. De 9:40 às 15:05, por exemplo, são 5 horas e 25 minutos. Na calculadora de tempo desta página, use o modo Horas trabalhadas: informe o início e o fim e deixe o intervalo em branco. Se o fim for no dia seguinte, como de 22:50 às 6:15, ela conta a virada da meia-noite e mostra 7 horas e 25 minutos.",
  },
  {
    question: "Como somar minutos e segundos?",
    answer:
      "Some os minutos e os segundos separadamente e converta o excesso: cada 60 segundos viram 1 minuto, e cada 60 minutos, 1 hora. 3:25 + 4:10 (minutos e segundos) dá 7 minutos e 35 segundos. No modo Somar e subtrair, deixe a caixa h vazia e preencha m e s em cada linha.",
  },
];

export const DAQUI_30_FAQS: FaqItem[] = [
  {
    question: "Que data será daqui a 30 dias?",
    answer:
      "Depende do dia de hoje: basta somar 30 dias ao calendário, sem contar o dia de hoje. A calculadora no topo desta página faz a conta automaticamente com a data do seu dispositivo e mostra também o dia da semana. Por exemplo, a partir de sexta-feira, 15/01/2027, daqui a 30 dias será domingo, 14/02/2027.",
  },
  {
    question: "Daqui a 30 dias conta o dia de hoje?",
    answer:
      "Não. O dia de hoje é o ponto de partida e não entra na contagem: amanhã é o dia 1, e o 30º dia é a data final. É a mesma regra do Código Civil para prazos (art. 132), que exclui o dia do começo e inclui o do vencimento.",
  },
  {
    question: "30 dias é o mesmo que 1 mês?",
    answer:
      "Não necessariamente. Como os meses têm 28, 29, 30 ou 31 dias, 30 dias e 1 mês só terminam na mesma data quando o mês tem 30 dias. Por exemplo, a partir de 15/01/2027, 30 dias terminam em 14/02/2027, e 1 mês, em 15/02/2027. Quando um contrato fala em meses, o prazo vence no mesmo dia do mês seguinte.",
  },
  {
    question: "Quantos dias corridos são 30 dias úteis?",
    answer:
      "Em geral, de 40 a 46 dias corridos, ou cerca de seis semanas. Cada semana tem 5 dias úteis, então 30 dias úteis equivalem a 6 semanas, mais os feriados que caírem no caminho. A partir de 15/01/2027, por exemplo, 30 dias úteis terminam em 26/02/2027, 42 dias corridos depois.",
  },
  {
    question: "Que data será daqui a 45, 60 ou 90 dias?",
    answer:
      "Use os atalhos da calculadora ou a tabela desta página, que mostra as datas daqui a 7, 15, 28, 45, 60, 90, 120, 180 e 365 dias a partir de hoje, em dias corridos e em dias úteis. A partir de 15/01/2027, por exemplo, 45 dias caem em 01/03/2027, 60 dias em 16/03/2027 e 90 dias em 15/04/2027.",
  },
  {
    question: "Como calcular a data daqui a 30 dias no Excel?",
    answer:
      "Digite =HOJE()+30 e formate a célula como data. Para 30 dias úteis, use =DIATRABALHO(HOJE();30), que pula sábados e domingos; para pular também os feriados, informe um intervalo com as datas deles como terceiro argumento. No Google Planilhas, as funções são as mesmas.",
  },
];

export const TEMPO_SERVICO_FAQS: FaqItem[] = [
  {
    question: "Como calcular o tempo de serviço?",
    answer:
      "Conte os dias de cada período de trabalho, da data de entrada até a data de saída, incluindo as duas. Some os períodos, tire os dias em que dois empregos se sobrepõem e converta o total: cada 365 dias formam 1 ano, e cada 30 dias restantes, 1 mês. Por exemplo, três empregos de 03/02/2005 a 15/08/2009, de 01/10/2009 a 30/06/2016 e de 01/09/2016 a 31/12/2026 somam 7.894 dias, ou 21 anos, 7 meses e 19 dias. A calculadora desta página faz essa conta com quantos períodos você precisar.",
  },
  {
    question: "O dia da admissão e o dia da saída entram na conta?",
    answer:
      "Sim. O tempo de serviço é contado de data a data, e os dois dias foram trabalhados. Quem entrou em 01/03/2025 e saiu em 28/02/2026 trabalhou exatamente 1 ano, ou 365 dias. É diferente da contagem de prazos, em que o primeiro dia fica de fora.",
  },
  {
    question: "Tempo de serviço é o mesmo que tempo de contribuição?",
    answer:
      "Não. Tempo de serviço é o período trabalhado; tempo de contribuição é o período com contribuição para a Previdência, que é o que o INSS usa na aposentadoria. Até 13/11/2019, o INSS conta o tempo de data a data. Depois disso, conta por mês: cada mês com contribuição igual ou maior que a mínima vale um mês inteiro. Trabalho sem registro e sem contribuição, em regra, não entra. O número oficial está no extrato do CNIS, no Meu INSS.",
  },
  {
    question: "Dois empregos ao mesmo tempo contam em dobro?",
    answer:
      "Não. Quando dois vínculos acontecem no mesmo período, o tempo conta uma vez só: um ano com dois empregos continua sendo um ano. As contribuições dos dois vínculos podem pesar no valor do benefício, mas não aumentam o tempo. A calculadora identifica as sobreposições e mostra quantos dias ficaram de fora do total.",
  },
  {
    question: "Por que a calculadora mostra dois resultados um pouco diferentes?",
    answer:
      "Porque existem duas formas comuns de fazer a conta. Na primeira, o total de dias é convertido com ano de 365 dias e mês de 30 dias, como manda a Lei 8.112/1990 (art. 101) para os servidores federais. Na segunda, somam-se os anos, meses e dias de cada período pelo calendário. Como os meses têm de 28 a 31 dias e existem os anos bissextos, os resultados costumam diferir em poucos dias. Use o critério exigido pelo órgão que vai analisar o seu tempo.",
  },
  {
    question: "Como consultar o tempo de contribuição oficial no INSS?",
    answer:
      "Entre no Meu INSS, pelo site ou pelo aplicativo, com a conta gov.br, e abra o serviço “Extrato de Contribuição (CNIS)”. Ele lista os vínculos e as contribuições registradas. O serviço “Simular Aposentadoria” mostra o tempo que o INSS reconhece. Se faltar algum emprego ou houver data errada, você pode pedir a correção com a carteira de trabalho e outros documentos.",
  },
  {
    question: "Como calcular o tempo de serviço no Excel?",
    answer:
      "Com a entrada na coluna A e a saída na coluna B, a fórmula =B2-A2+1 dá os dias de cada período (o +1 inclui o dia de saída). Some a coluna para ter o total. Para converter, =INT(C10/365) dá os anos e =INT(MOD(C10;365)/30) dá os meses, sendo C10 a célula do total. Atenção: essa soma simples conta em dobro os períodos que se sobrepõem.",
  },
  {
    question: "Quanto tempo de serviço dá direito a mais dias de aviso prévio?",
    answer:
      "Pela Lei 12.506/2011, o aviso prévio é de 30 dias para quem tem até 1 ano na mesma empresa, com mais 3 dias por ano completo de serviço, até o limite de 90 dias. Quem tem 5 anos completos, por exemplo, tem 45 dias de aviso. Aqui vale só o tempo naquela empresa, e não a soma de todos os empregos.",
  },
];

export const FERIAS_FAQS: FaqItem[] = [
  {
    question: "Como calcular o valor das férias?",
    answer:
      "Divida o salário bruto por 30 e multiplique pelos dias de férias. Some 1/3 desse valor, que é o adicional garantido pela Constituição. Do total, desconte o INSS e o imposto de renda. Com salário de R$ 3.000 e 30 dias, as férias somam R$ 3.000 + R$ 1.000 de 1/3 = R$ 4.000 brutos. O INSS é de R$ 368,60 e o imposto fica zerado pela redução de 2026, então o valor líquido é R$ 3.631,40.",
  },
  {
    question: "As férias têm desconto de imposto de renda?",
    answer:
      "Sim. As férias e o 1/3 são tributados separadamente do salário do mês. Em 2026, a Lei 15.270/2025 zera o imposto quando os rendimentos tributáveis vão até R$ 5.000 e o reduz até R$ 7.350. Atenção: o 1/3 aumenta a base. Com salário de R$ 6.000, as férias de 30 dias somam R$ 8.000 e ficam acima do limite da redução.",
  },
  {
    question: "Vender 10 dias de férias tem desconto?",
    answer:
      "Não. O abono pecuniário, que é a venda de 1/3 das férias, e o 1/3 sobre ele não têm desconto de INSS nem de imposto de renda, e também não entram no FGTS. Você descansa 20 dias, trabalha os outros 10 recebendo o salário normal e ainda recebe o abono pelos dias vendidos.",
  },
  {
    question: "Quando a empresa tem que pagar as férias?",
    answer:
      "Até 2 dias antes do primeiro dia de férias (art. 145 da CLT). Para férias que começam numa segunda-feira, o pagamento deve sair até o sábado anterior. As férias também precisam ser avisadas por escrito com pelo menos 30 dias de antecedência.",
  },
  {
    question: "Por que o salário do mês depois das férias vem menor?",
    answer:
      "Porque as férias são pagas adiantadas. O dinheiro dos dias de descanso já caiu antes de você sair, junto com o 1/3. No fim do mês, o holerite traz só os dias trabalhados, e às vezes o desconto do valor que foi adiantado. Não é um corte: é o mesmo dinheiro que você recebeu antes.",
  },
  {
    question: "Horas extras e adicionais entram no cálculo das férias?",
    answer:
      "Sim. Horas extras, adicional noturno, insalubridade, periculosidade e comissões habituais fazem parte da remuneração das férias (art. 142 da CLT). Use a média mensal do período aquisitivo no campo de extras da calculadora.",
  },
  {
    question: "Faltas diminuem os dias de férias?",
    answer:
      "Só as faltas sem justificativa no período aquisitivo. Com até 5 faltas, são 30 dias; de 6 a 14, 24 dias; de 15 a 23, 18 dias; de 24 a 32, 12 dias. Com mais de 32 faltas, o trabalhador perde as férias daquele período (art. 130 da CLT). Faltas com atestado médico ou previstas em lei não contam.",
  },
  {
    question: "Quantos dias de férias proporcionais eu tenho?",
    answer:
      "São 2,5 dias por mês trabalhado no período aquisitivo, contando como mês inteiro a fração de 15 dias ou mais (art. 146 da CLT). Com 8 meses, por exemplo, são 20 dias. Na rescisão, as férias proporcionais são pagas com 1/3 e não têm desconto de INSS nem de imposto de renda.",
  },
];

export const MINUTOS_FAQS: FaqItem[] = [
  {
    question: "Como converter minutos em horas?",
    answer:
      "Divida os minutos por 60. A parte inteira são as horas, e o resto da divisão são os minutos que sobram. Por exemplo, 135 minutos ÷ 60 dá 2, com resto 15: são 2 horas e 15 minutos (02:15). Em horas decimais, 135 ÷ 60 = 2,25 h.",
  },
  {
    question: "Quantas horas são 90 minutos?",
    answer: "90 minutos são 1 hora e 30 minutos (01:30), ou 1,5 hora em decimal. É a duração de uma partida de futebol sem os acréscimos.",
  },
  {
    question: "1,5 hora são quantos minutos?",
    answer:
      "90 minutos. Em horas decimais, a parte depois da vírgula é uma fração da hora, e não minutos: 0,5 hora é meia hora, ou 30 minutos. Por isso 1,5 hora é 1h30, e não 1h50. Da mesma forma, 2,25 horas são 2h15 e 0,75 hora são 45 minutos.",
  },
  {
    question: "Quantos minutos tem um dia, uma semana e um ano?",
    answer:
      "Um dia tem 1.440 minutos (24 × 60). Uma semana tem 10.080 minutos, um mês de 30 dias tem 43.200 e um ano de 365 dias tem 525.600 minutos. Nos anos bissextos, com 366 dias, são 527.040 minutos.",
  },
  {
    question: "Como calcular os minutos entre dois horários?",
    answer:
      "Transforme os dois horários em minutos desde a meia-noite (horas × 60 + minutos) e subtraia. De 09:40 a 15:05: 905 − 580 = 325 minutos, ou 5h25. Se o horário final for menor que o inicial, a conta passa da meia-noite: some 1.440 ao final. De 22:50 a 06:15 do dia seguinte são 445 minutos, ou 7h25.",
  },
  {
    question: "Como somar minutos a um horário?",
    answer:
      "Converta os minutos em horas e minutos e some ao horário. 14:35 + 95 minutos: 95 minutos são 1h35, e 14:35 + 1h35 = 16:10. Se o resultado passar de 23:59, ele cai no dia seguinte: 23:00 + 90 minutos = 00:30.",
  },
  {
    question: "Quantos minutos de atraso a empresa pode descontar?",
    answer:
      "Pela CLT, variações de até 5 minutos em cada marcação do ponto, com no máximo 10 minutos por dia, não são descontadas nem contadas como hora extra (art. 58, § 1º). Se passar desse limite, todo o tempo conta, e não só o que excedeu os 10 minutos.",
  },
  {
    question: "Como converter minutos em horas no Excel?",
    answer:
      "Com os minutos na célula A1, use =A1/1440 e formate a célula como [h]:mm: 135 vira 2:15. Para horas decimais, use =A1/60. Para fazer o contrário, com um horário ou uma duração em A1, =A1*1440 dá o total em minutos (formate como número).",
  },
];

export const DIAS_TRABALHADOS_FAQS: FaqItem[] = [
  {
    question: "Como calcular o salário por dias trabalhados?",
    answer:
      "Divida o salário mensal por 30 para achar o valor do dia e multiplique pelos dias trabalhados. Com salário de R$ 3.000,00, o dia vale R$ 100,00; 12 dias trabalhados dão R$ 1.200,00 brutos. A calculadora faz essa conta e já mostra o INSS, o imposto de renda e o valor líquido estimado.",
  },
  {
    question: "Por que o salário é dividido por 30, e não pelos dias do mês?",
    answer:
      "Porque o salário do mensalista é calculado sobre um mês de 30 dias (art. 64 da CLT). Por isso, quem trabalha o mês inteiro recebe o salário cheio tanto em fevereiro quanto em meses de 31 dias. Algumas empresas usam os dias reais do mês nos meses incompletos; a calculadora mostra as duas formas.",
  },
  {
    question: "Entrei no dia 10. Quantos dias vou receber no primeiro mês?",
    answer:
      "No mês de 30 dias usado pela folha, são 21 dias (30 − 9). Em dias corridos, num mês de 31 dias, seriam 22. A diferença vem do método de cada empresa: confira no holerite qual foi usado.",
  },
  {
    question: "O que é saldo de salário?",
    answer:
      "É o valor dos dias trabalhados no mês em que o contrato termina. Ele é pago na rescisão, em qualquer tipo de desligamento, inclusive na justa causa, e as verbas rescisórias devem ser pagas em até 10 dias depois do fim do contrato (art. 477, § 6º, da CLT).",
  },
  {
    question: "Quanto é descontado por uma falta injustificada?",
    answer:
      "O valor do dia e, além dele, o descanso semanal remunerado (DSR) da semana em que houve a falta (Lei 605/1949, art. 6º). Com salário de R$ 3.000,00, uma falta pode custar R$ 100,00 do dia mais R$ 100,00 do DSR.",
  },
  {
    question: "Quais faltas não podem ser descontadas?",
    answer:
      "As faltas justificadas por lei, como as do art. 473 da CLT: até 2 dias pelo falecimento de cônjuge, pais, filhos, irmãos ou dependente; até 3 dias pelo casamento; 1 dia a cada 12 meses para doar sangue; e o tempo necessário para comparecer à Justiça. A falta por doença comprovada com atestado médico também não é descontada.",
  },
  {
    question: "Como calcular o valor da hora de trabalho?",
    answer:
      "Divida o salário mensal pelo divisor da sua jornada: 210 para 42 horas semanais, 200 para 40 horas, 180 para 36 horas e 150 para 30 horas. Com salário de R$ 3.000,00 e jornada de 42 horas, a hora vale cerca de R$ 14,29. Nos contratos de 44 horas, o divisor usado até 15/12/2026 era 220.",
  },
  {
    question: "Sábados e domingos entram nos dias trabalhados?",
    answer:
      "No salário do mensalista, sim: a conta usa dias corridos, porque o descanso semanal já está pago dentro do salário mensal. Se você precisa saber só quantos dias úteis há num período, use o contador de dias úteis.",
  },
  {
    question: "Quantos dias preciso trabalhar no mês para ele contar no 13º salário?",
    answer:
      "Pelo menos 15 dias no mês (Lei 4.090/1962). Com 15 dias ou mais, o mês conta como 1/12 do 13º; com menos, não conta.",
  },
];
