# Contador de Dias

Site estático (Next.js + Tailwind CSS) com contador de dias entre datas, dias úteis com feriados nacionais, soma de dias e contagem regressiva, em português do Brasil.

- Sem backend, banco de dados, variáveis de ambiente, APIs externas, analytics ou anúncios no lançamento.
- Todos os cálculos rodam no navegador e funcionam offline depois que a página carrega.
- O build gera HTML estático em `out/`, que pode ser hospedado em qualquer lugar.

## Instalação

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Comando             | O que faz                                                      |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                                    |
| `npm run build`     | Build de produção (exporta para `out/`)                        |
| `npm start`         | Serve a pasta `out/` localmente (`npx serve out`)              |
| `npm test`          | Testes unitários (Vitest)                                      |
| `npm run lint`      | ESLint                                                         |
| `npm run typecheck` | Verificação de tipos (`tsc --noEmit`)                          |

O `build` também roda `scripts/fix-export-segments.mjs`. Ele corrige um problema do Next.js no Windows, em que os arquivos de prefetch (`__next.*.txt`) são gravados como pastas. Em Linux/macOS o script não faz nada.

## Configuração

Tudo fica em [`lib/site-config.ts`](lib/site-config.ts):

- `url`: domínio de produção (canonicals, sitemap, robots e links de compartilhamento). Mude em um único lugar.
- `contactEmail`: vazio por padrão. Enquanto estiver vazio, o site mostra “e-mail em breve” e o formulário de contato fica oculto.
- `legalLastUpdated`: data mostrada nas páginas legais.
- `holidaysVerifiedOn` / `holidaysSource`: quando e com qual portaria os feriados foram conferidos.
- `showAdSlots`: liga os espaços de anúncio (`false` no lançamento).
- `optionalServices.analytics` / `.marketing`: serviços opcionais que dependem de consentimento.

Cores e fontes são tokens em [`app/globals.css`](app/globals.css) (`@theme`). As páginas ficam listadas em [`data/pages.ts`](data/pages.ts), que alimenta o rodapé, o sitemap e os links relacionados. Ao criar uma página nova, adicione-a lá.

## Regras de contagem

- Datas são “números de dia” (dias desde 01/01/1970), nunca timestamps, para evitar erros de fuso e de horário de verão.
- **Entre datas:** por padrão conta o intervalo (início, fim]. O dia inicial não entra e o final entra. A opção “Contar também o dia inicial” conta [início, fim].
- Dias úteis + dias de descanso + feriados em dias úteis = total de dias.
- **Anos, meses e dias:** soma meses inteiros, ajustando para o fim do mês (31/01 + 1 mês = 28/02). No modo inclusivo, calcula sobre (início, fim + 1).
- **Somar dias úteis:** a data de partida não conta. A contagem começa no próximo dia útil (ou no anterior, ao subtrair).
- **Faixas:** anos 1000–9999 para dias corridos e 1950–2100 para cálculos com feriados.
- **Pontos facultativos:** Carnaval, Quarta-feira de Cinzas e Corpus Christi só deixam de ser úteis com a opção ativa.
- **Contagem regressiva:** usa o horário de Brasília (UTC−3). “Hoje” é a data local do visitante.
- **Pré-renderização:** o HTML usa a data do build e troca para a data do visitante logo depois de carregar, sem erro de hidratação.

## Manutenção anual dos feriados (todo mês de dezembro)

1. Leia a portaria do Ministério da Gestão (MGI) com os feriados e pontos facultativos do ano seguinte.
2. Se houver feriado nacional novo ou alterado, edite `FIXED_HOLIDAYS` ou os móveis em [`lib/holidays.ts`](lib/holidays.ts) e adicione um teste em `tests/holidays.test.ts`.
3. Atualize `holidaysVerifiedOn` e `holidaysSource` em `lib/site-config.ts`.
4. Revise os artigos do blog com ano no título (hoje: `feriados-2027`, `quinto-dia-util-2027`, `carnaval-2027`). Confira as datas com a portaria e preencha `updated:` no artigo alterado. Para o ano seguinte, escreva um artigo novo (por exemplo, `feriados-2028`) em vez de trocar o ano no endereço antigo, e ligue o artigo antigo ao novo.
5. Rode `npm test`, depois `npm run build`, e publique.

Pontos facultativos extras de cada ano (emendas, Dia do Servidor, tardes de 24/12 e 31/12) **não** são incluídos de propósito. Feriados estaduais podem ser adicionados com um `HolidayProvider` passado em `extraHolidays`.

Como o site é estático, as tabelas usam a data do build no HTML e se atualizam no navegador. Recomenda-se refazer o build pelo menos uma vez por ano, logo após a virada.

## Publicação

O conteúdo de `out/` é o site completo.

- **Vercel:** importe o repositório. O framework é detectado automaticamente e o `output: "export"` gera `out/`.
- **Cloudflare Pages:** comando de build `npm run build`, diretório de saída `out`.
- **Netlify:** comando de build `npm run build`, diretório de publicação `out`.
- **Hospedagem compartilhada (cPanel etc.):** rode `npm run build` e envie o conteúdo de `out/` para `public_html`. O arquivo `404.html` é a página de erro. Configure o servidor para usá-la (no Apache, `ErrorDocument 404 /404.html` no `.htaccess`).

## Adicionar Google AdSense (com Google Consent Mode v2)

1. Em `lib/site-config.ts`, defina `optionalServices.marketing: true` e `showAdSlots: true`. O banner passa a oferecer a categoria Marketing, e os blocos `AdSlot` (com altura fixa de 280 px) aparecem.
2. Aumente `CONSENT_VERSION` em `lib/consent.ts` para pedir o consentimento de novo a todos os visitantes.
3. Em [`components/consent/ConsentScripts.tsx`](components/consent/ConsentScripts.tsx), o **único** lugar autorizado a carregar scripts de terceiros, adicione:
   - um script inline que define os padrões do Consent Mode v2 **antes** de qualquer tag do Google: `gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' })`;
   - quando `marketing` for `true`, `gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })` e o `<Script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-…" strategy="afterInteractive" crossOrigin="anonymous" />`.
4. Coloque as unidades de anúncio dentro de `AdSlot` em `components/content/blocks.tsx`.
5. Atualize a Política de Privacidade e a Política de Cookies (Google como terceiro, finalidade e link para a política do Google). Adicione o `ads.txt` em `public/`.

Siga o mesmo padrão para analytics (`optionalServices.analytics` e `analytics_storage`).

## Checklist de lançamento

- [ ] Confirmar o domínio em `siteConfig.url`.
- [ ] Configurar `contactEmail` (ou manter o aviso “e-mail em breve”).
- [ ] Revisão jurídica da Política de Privacidade e dos Termos de Uso. Identificar o controlador e o provedor de hospedagem e remover as caixas “Nota para o responsável”.
- [ ] Conferir os feriados do ano e atualizar `holidaysVerifiedOn`.
- [ ] `npm test`, `npm run typecheck`, `npm run lint` e `npm run build` sem erros.
- [ ] Publicar e testar o 404, `/sitemap.xml` e `/robots.txt` no domínio real.
- [ ] Enviar o sitemap ao Google Search Console.
- [ ] Rodar o Lighthouse (mobile) na URL publicada.
