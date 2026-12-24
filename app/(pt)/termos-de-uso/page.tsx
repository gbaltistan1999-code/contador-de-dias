import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { LegalPage, ReviewNote } from "@/components/content/LegalPage";

export const metadata = pageMetadata("termos");

export default function TermosPage() {
  return (
    <LegalPage page={PAGES.termos} title="Termos de Uso" intro={`Condições para usar o ${siteConfig.name}. Ao acessar o site, você concorda com estes termos.`}>
      <ReviewNote>
        Revise estes termos com um profissional jurídico antes da publicação e inclua a identificação do responsável pelo site.
      </ReviewNote>

      <h2>1. O serviço</h2>
      <p>
        O {siteConfig.name} oferece, gratuitamente e sem cadastro, ferramentas online para contar dias entre datas, contar dias
        úteis, somar ou subtrair dias e acompanhar contagens regressivas, além de conteúdos informativos sobre contagem de prazos.
      </p>

      <h2>2. Uso permitido</h2>
      <p>Você pode usar o site para fins pessoais e profissionais. Não é permitido:</p>
      <ul>
        <li>tentar prejudicar o funcionamento do site ou dos servidores de hospedagem;</li>
        <li>usar meios automatizados para sobrecarregar o site;</li>
        <li>reproduzir o conteúdo de forma que sugira autoria própria ou vínculo inexistente com o site.</li>
      </ul>

      <h2>3. Natureza informativa dos resultados</h2>
      <p>
        Fazemos o possível para que os cálculos estejam corretos e os testamos com exemplos conhecidos. Ainda assim, os resultados
        são informativos e não substituem a orientação de um profissional. O cálculo de dias úteis considera os feriados
        nacionais e, nas ferramentas em que o usuário escolhe um estado, os feriados estaduais previstos em lei. Não inclui feriados
        municipais, datas transferidas por decreto, recessos ou regras específicas de contratos. Veja o{" "}
        <Link href={PAGES.aviso.path}>aviso legal</Link>.
      </p>

      <h2>4. Disponibilidade</h2>
      <p>
        O site é oferecido como está. Ele pode ficar fora do ar, ser alterado ou ter funções removidas a qualquer momento, sem aviso
        prévio.
      </p>

      <h2>5. Limitação de responsabilidade</h2>
      <p>
        Na medida permitida pela lei, não nos responsabilizamos por perdas decorrentes do uso dos resultados sem a devida conferência,
        especialmente em prazos jurídicos, fiscais, financeiros ou de saúde. Nada nestes termos limita direitos que você tenha como
        consumidor de acordo com a legislação brasileira.
      </p>

      <h2>6. Propriedade intelectual</h2>
      <p>
        Os textos, o design e o código do site são protegidos pela legislação de direitos autorais. Você pode citar trechos com
        indicação da fonte e link para a página original.
      </p>

      <h2>7. Links externos</h2>
      <p>
        O site pode conter links para sites de terceiros (por exemplo, o WhatsApp ao compartilhar um resultado). Não controlamos esses
        sites e não somos responsáveis pelo conteúdo ou pelas práticas de privacidade deles.
      </p>

      <h2>8. Privacidade</h2>
      <p>
        O tratamento de dados pessoais está descrito na <Link href={PAGES.privacidade.path}>Política de Privacidade</Link> e na{" "}
        <Link href={PAGES.cookies.path}>Política de Cookies</Link>.
      </p>

      <h2>9. Alterações e lei aplicável</h2>
      <p>
        Estes termos podem ser atualizados a qualquer momento; a data da última atualização aparece no topo da página. Eles são regidos
        pelas leis da República Federativa do Brasil.
      </p>
    </LegalPage>
  );
}
