import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata = pageMetadata("aviso");

export default function AvisoLegalPage() {
  return (
    <LegalPage page={PAGES.aviso} title="Aviso Legal" intro="O que os cálculos do Contador de Dias consideram — e quando você deve confirmar um prazo.">
      <h2 className="!mt-0">Finalidade informativa</h2>
      <p>
        As ferramentas e os textos do {siteConfig.name} têm caráter exclusivamente informativo. Eles não constituem consultoria
        jurídica, contábil, financeira ou médica e não substituem a análise de um profissional.
      </p>

      <h2>O que o cálculo considera</h2>
      <ul>
        <li>Calendário gregoriano, com anos bissextos;</li>
        <li>Fins de semana (sábado e domingo, ou apenas domingo, conforme a opção escolhida);</li>
        <li>Feriados nacionais fixos e móveis, de 1950 a 2100;</li>
        <li>Pontos facultativos nacionais de Carnaval, Quarta-feira de Cinzas e Corpus Christi, somente quando a opção estiver ativa.</li>
      </ul>

      <h2>O que o cálculo não considera</h2>
      <ul>
        <li>Feriados municipais;</li>
        <li>
          Feriados estaduais, a menos que você escolha o estado nas ferramentas que oferecem essa opção. Mesmo assim, entram só os
          previstos em lei estadual, sem as transferências feitas por decreto;
        </li>
        <li>Feriados forenses, recessos (como o de 20/12 a 20/01) e suspensões de prazos pelos tribunais;</li>
        <li>Pontos facultativos extras publicados a cada ano pelo governo federal ou por estados e municípios;</li>
        <li>Regras próprias de contratos, editais, convenções coletivas ou órgãos específicos;</li>
        <li>Prorrogação automática de prazos que vencem em dia não útil (o contador apenas avisa quando isso pode acontecer).</li>
      </ul>

      <h2>Prazos importantes</h2>
      <p>
        Prazos processuais, trabalhistas, tributários, contratuais e administrativos podem ter consequências sérias. Confirme sempre a
        contagem com um advogado, contador ou com o órgão responsável antes de tomar decisões.
      </p>

      <h2>Datas de saúde</h2>
      <p>
        Contagens de semanas de gestação, ciclos ou tratamentos são apenas estimativas. Siga sempre as orientações do seu médico ou
        profissional de saúde.
      </p>

      <h2>Atualização dos feriados</h2>
      <p>
        Os feriados foram conferidos em {siteConfig.holidaysVerifiedOn}, com base na {siteConfig.holidaysSource}. Leis podem criar
        ou alterar feriados; nesses casos, o site é atualizado assim que possível. Veja a lista em{" "}
        <Link href={PAGES.feriados.path}>feriados nacionais</Link>.
      </p>

      <p>
        Encontrou um erro? Fale conosco pela página de <Link href={PAGES.contato.path}>contato</Link>.
      </p>
    </LegalPage>
  );
}
