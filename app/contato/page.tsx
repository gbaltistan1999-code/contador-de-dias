import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/content/LegalPage";
import { ContactEmail } from "@/components/content/ContactEmail";
import { ContactForm } from "@/components/content/ContactForm";

export const metadata = pageMetadata("contato");

export default function ContatoPage() {
  return (
    <LegalPage
      page={PAGES.contato}
      title="Contato"
      intro="Relate um erro de cálculo, sugira uma melhoria ou tire uma dúvida sobre o site."
      showUpdated={false}
    >
      <ContactEmail />
      <ContactForm />

      <h2>Antes de escrever</h2>
      <ul>
        <li>
          Para relatar um erro, informe as datas, o modo usado (diferença, adicionar ou quantos dias faltam) e as opções marcadas. O
          botão “Copiar link” da ferramenta gera um endereço com todos esses dados.
        </li>
        <li>
          Não envie dados pessoais sensíveis. Não prestamos consultoria jurídica nem confirmamos prazos de processos ou contratos.
        </li>
        <li>
          Muitas dúvidas já têm resposta nas perguntas frequentes do <Link href={PAGES.home.path}>contador de dias</Link> e no guia{" "}
          <Link href={PAGES.corridosUteis.path}>dias corridos e dias úteis</Link>.
        </li>
      </ul>
      <p>
        Saiba como tratamos as mensagens recebidas na <Link href={PAGES.privacidade.path}>Política de Privacidade</Link>.
      </p>
    </LegalPage>
  );
}
