import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { LegalPage } from "@/components/content/LegalPage";

export const metadata = pageMetadata("privacidade");

export default function PrivacidadePage() {
  const hasEmail = Boolean(siteConfig.contactEmail);
  return (
    <LegalPage
      page={PAGES.privacidade}
      title="Política de Privacidade"
      intro="Como o Contador de Dias trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)."
    >
      <h2 className="!mt-0">Quem é responsável pelo site</h2>
      <p>
        O {siteConfig.name} é mantido por <Link href={siteConfig.author.path}>{siteConfig.author.name}</Link>, controlador dos dados
        pessoais tratados pelo site. Para falar sobre privacidade, use a página de <Link href={PAGES.contato.path}>contato</Link>.
      </p>

      <h2>1. Resumo</h2>
      <ul>
        <li>Não há cadastro, login nem formulários que enviem dados para o site.</li>
        <li>As datas digitadas nas ferramentas são processadas apenas no seu navegador e não são enviadas nem armazenadas por nós.</li>
        <li>Não usamos cookies de análise nem de publicidade.</li>
        <li>Guardamos no seu navegador somente a sua escolha sobre cookies.</li>
      </ul>

      <h2>2. Datas e cálculos</h2>
      <p>
        Todos os cálculos (dias entre datas, dias úteis, somar dias e contagem regressiva) são executados localmente, no seu
        dispositivo. Nenhuma data ou resultado é transmitido ao servidor, registrado em banco de dados ou compartilhado com terceiros.
      </p>

      <h2>3. Links compartilhados</h2>
      <p>
        Ao usar “Copiar link” ou “WhatsApp”, as datas e opções da ferramenta passam a fazer parte do endereço (URL) do link. Quem
        receber o link poderá ver essas informações. Se você enviar pelo WhatsApp, o envio é feito pelo aplicativo do WhatsApp e segue
        as regras dele. Não compartilhe links com datas que você considere sensíveis.
      </p>

      <h2>4. Armazenamento no navegador</h2>
      <p>
        Usamos o armazenamento local (localStorage) do navegador apenas para lembrar a sua escolha sobre cookies, na chave{" "}
        <code>cdd-consent</code>. Essa informação fica no seu dispositivo e pode ser apagada a qualquer momento. Detalhes na{" "}
        <Link href={PAGES.cookies.path}>Política de Cookies</Link>.
      </p>

      <h2>5. Registros técnicos da hospedagem</h2>
      <p>
        O site é hospedado na <strong>Vercel</strong>. Como em qualquer site, o provedor de hospedagem pode registrar automaticamente dados técnicos de acesso, como endereço IP, data
        e hora, página acessada e tipo de navegador, para fins de segurança, prevenção de abusos e funcionamento do serviço. Esses
        registros são tratados pela Vercel conforme o{" "}
        <a href="https://vercel.com/legal/privacy-notice">aviso de privacidade dela</a> (em inglês) e não são usados por nós para identificar
        visitantes.
      </p>
      <p>
        O rodapé mostra os selos de quatro diretórios de ferramentas: Twelve Tools, Findly.tools, Uno Directory e Startup Benchmarks. As imagens são carregadas dos sites
        deles, que por isso podem receber dados técnicos do seu acesso, como o endereço IP e o tipo de navegador.
      </p>

      <h2>6. Contato por e-mail</h2>
      <p>
        {hasEmail
          ? "Se você nos escrever por e-mail, usaremos o seu endereço e o conteúdo da mensagem apenas para responder ao seu contato, pelo tempo necessário para isso."
          : "O e-mail de contato ainda não está disponível. Quando estiver, os dados enviados por e-mail (endereço e conteúdo da mensagem) serão usados apenas para responder ao seu contato, pelo tempo necessário para isso."}
      </p>

      <h2>7. Base legal</h2>
      <p>
        Os registros técnicos de acesso são tratados com base no legítimo interesse de manter o site seguro e funcionando (art. 7º,
        IX, da LGPD) e no cumprimento de obrigação legal, quando aplicável. Mensagens de contato são tratadas para atender à sua
        solicitação. Serviços opcionais, se forem adicionados no futuro, só serão ativados com o seu consentimento.
      </p>

      <h2>8. Seus direitos</h2>
      <p>Nos termos do art. 18 da LGPD, você pode solicitar:</p>
      <ul>
        <li>confirmação da existência de tratamento e acesso aos dados;</li>
        <li>correção de dados incompletos, inexatos ou desatualizados;</li>
        <li>anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos;</li>
        <li>portabilidade dos dados;</li>
        <li>eliminação dos dados tratados com base no consentimento e informação sobre compartilhamentos;</li>
        <li>revogação do consentimento.</li>
      </ul>
      <p>
        Para exercer esses direitos, use a página de <Link href={PAGES.contato.path}>contato</Link>. Você também pode apresentar
        reclamação à Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.
      </p>

      <h2>9. Alterações</h2>
      <p>
        Esta política pode ser atualizada, por exemplo, se novos serviços forem adicionados. A data da última atualização aparece no
        topo da página. Mudanças que exijam novo consentimento farão o aviso de cookies aparecer novamente.
      </p>
    </LegalPage>
  );
}
