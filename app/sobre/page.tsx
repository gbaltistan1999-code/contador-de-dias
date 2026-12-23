import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata = pageMetadata("sobre");

export default function SobrePage() {
  return (
    <LegalPage
      page={PAGES.sobre}
      title="Sobre o Contador de Dias"
      intro="Uma ferramenta simples e gratuita para contar dias, feita para quem precisa de uma resposta rápida e correta."
      showUpdated={false}
    >
      <h2 className="!mt-0">O que é o Contador de Dias</h2>
      <p>
        O {siteConfig.name} reúne ferramentas para contar dias entre datas, contar dias úteis com feriados nacionais, somar ou
        subtrair dias de uma data e acompanhar quantos dias faltam para um evento. Junto com as ferramentas, publicamos guias em
        português que explicam as regras de contagem mais usadas no Brasil.
      </p>

      <h2>Como os cálculos funcionam</h2>
      <p>
        Todas as contas são feitas no seu navegador, sem enviar dados para nenhum servidor. As datas são tratadas como dias de
        calendário (e não como horários), o que evita erros de fuso horário e de horário de verão. Os anos bissextos seguem a regra do
        calendário gregoriano.
      </p>
      <ul>
        <li>
          <strong>Regra padrão de contagem:</strong> o dia inicial não entra e o dia final entra, como na maioria dos prazos. Você pode
          incluir o dia inicial com um clique.
        </li>
        <li>
          <strong>Feriados:</strong> nacionais, fixos e móveis, calculados a partir da data da Páscoa. Pontos facultativos só são
          descontados se você pedir.
        </li>
        <li>
          <strong>Faixa de datas:</strong> anos de 1000 a 9999 para dias corridos; de 1950 a 2100 para cálculos com feriados.
        </li>
      </ul>

      <h2>Como mantemos os dados atualizados</h2>
      <p>
        O calendário de feriados é revisado todo mês de dezembro, quando o governo federal publica a portaria com os feriados e
        pontos facultativos do ano seguinte. A última conferência foi feita em {siteConfig.holidaysVerifiedOn}, com base na{" "}
        {siteConfig.holidaysSource}. As regras de cálculo são cobertas por testes automatizados com exemplos conhecidos.
      </p>

      <h2>Limites</h2>
      <p>
        Os resultados são informativos. Feriados municipais, recessos forenses e regras específicas de contratos não são considerados, e os
        feriados estaduais só entram quando você escolhe o estado. Para prazos importantes, confirme com um profissional — veja o <Link href={PAGES.aviso.path}>aviso legal</Link>.
      </p>

      <h2>Quem faz o site</h2>
      <p>
        As ferramentas e os artigos do {siteConfig.name} são feitos por{" "}
        <Link href={siteConfig.author.path}>{siteConfig.author.name}</Link>, desenvolvedor web. Na página do autor você encontra
        como os cálculos e os artigos são conferidos e a lista de todos os guias publicados.
      </p>

      <h2>Encontrou um erro?</h2>
      <p>
        Se um cálculo parecer errado, conte para nós pela página de <Link href={PAGES.contato.path}>contato</Link>, informando as
        datas e as opções usadas. Comece pelo <Link href={PAGES.home.path}>contador de dias</Link> para testar.
      </p>
    </LegalPage>
  );
}
