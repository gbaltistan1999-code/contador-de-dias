import Link from "next/link";
import { PAGES } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";
import { CONSENT_STORAGE_KEY } from "@/lib/consent";
import { siteConfig } from "@/lib/site-config";
import { LegalPage } from "@/components/content/LegalPage";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";

export const metadata = pageMetadata("cookies");

export default function CookiesPage() {
  const { analytics, marketing } = siteConfig.optionalServices;
  return (
    <LegalPage
      page={PAGES.cookies}
      title="Política de Cookies"
      intro="O que o Contador de Dias guarda no seu navegador e como você controla isso."
    >
      <h2 className="!mt-0">O que são cookies e armazenamento local</h2>
      <p>
        Cookies e armazenamento local (localStorage) são pequenas informações guardadas pelo navegador. Eles podem servir para o site
        funcionar, para medir visitas ou para exibir anúncios.
      </p>

      <h2>O que guardamos</h2>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Categoria</th>
              <th scope="col">Finalidade</th>
              <th scope="col">Duração</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>{CONSENT_STORAGE_KEY}</code>
              </td>
              <td>Necessário</td>
              <td>Lembrar a sua escolha sobre cookies (localStorage)</td>
              <td>Até você apagar ou retirar o consentimento</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Categorias</h2>
      <ul>
        <li>
          <strong>Necessários:</strong> sempre ativos. Hoje, apenas a chave acima.
        </li>
        <li>
          <strong>Análise:</strong> {analytics ? "estatísticas de uso, somente com o seu consentimento." : "não usamos no momento."}
        </li>
        <li>
          <strong>Marketing:</strong> {marketing ? "anúncios e medição, somente com o seu consentimento." : "não usamos no momento."}
        </li>
      </ul>
      <p>
        As datas digitadas nas ferramentas não são guardadas em cookies nem no armazenamento local. Veja a{" "}
        <Link href={PAGES.privacidade.path}>Política de Privacidade</Link>.
      </p>

      <h2>Como alterar a sua escolha</h2>
      <p>
        Você pode revisar ou retirar o consentimento a qualquer momento pelo botão abaixo ou pelo link “Configurações de cookies” no
        rodapé. Também é possível apagar os dados do site nas configurações do seu navegador.
      </p>
      <p>
        <CookieSettingsButton
          label="Abrir configurações de cookies"
          className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-strong"
        />
      </p>
    </LegalPage>
  );
}
