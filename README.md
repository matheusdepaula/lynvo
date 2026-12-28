# Lynvo Web

Site público e estático do Lynvo, independente dos apps iOS e Android. Preparado para [https://matheusdepaula.github.io/lynvo/](https://matheusdepaula.github.io/lynvo/), com publicação da pasta `docs/` no GitHub Pages. Nada precisa ser executado no servidor.

## Estado preservado

A pasta original não tinha Git. O commit local `a4d891f` preserva a versão encontrada em `docs/` e o README anterior. Uma cópia completa, incluindo as prévias, foi salva em `.local-backups/lynvo-web-before-20261227-213620.zip`. Os arquivos de `preview/` permanecem intactos. Essas duas pastas ficam fora do Git.

A versão preparada pode ser revisada a partir desse commit. O remoto do site é `https://github.com/matheusdepaula/lynvo.git`. A ativação do GitHub Pages ainda está pendente. Os projetos dos apps e o repositório da política de privacidade não foram alterados.

## Editar, compilar e abrir a prévia

Requer Node.js 20 ou superior. O build e o servidor local não têm dependências npm.

```sh
npm run build
npm run check
npm run preview
```

Abra [http://127.0.0.1:8174/lynvo/](http://127.0.0.1:8174/lynvo/). A prévia serve exatamente o subdiretório usado em produção. Para outra porta: `PORT=8175 npm run preview`.

- `src/index.html`: conteúdo em inglês, com traduções `data-pt` para pt-BR e metadados.
- `src/assets/style.css`: CSS fonte, com Nunito local, azul `#1565C0` até `#2D7DD2` e dois temas.
- `src/assets/site.js`: idiomas, projeção interativa, privacidade e menu por teclado.
- `src/assets/theme-init.js`: aplica a preferência de tema antes da primeira pintura.
- `config/site.json`: URL pública e token opcional do Search Console.
- `scripts/build.mjs`: gera HTML e assets em `docs/`, compila/minifica o CSS e gera `sitemap.xml` e `.nojekyll`.
- `docs/`: saída de produção, que deve ser incluída no commit junto com as fontes. Edite em `src/` e execute o build para evitar perder alterações.

O site não usa CDN, analytics, cookies, formulários ou conexão bancária. O navegador guarda apenas a preferência manual de idioma e tema em `localStorage`. Não há service worker: o funcionamento offline anunciado é do app.

## Conteúdo e imagens

O cabeçalho e o rodapé preservam a estrutura da prévia anterior, com âncoras, Nunito mais leve e o ícone oficial copiado dos assets do app Apple. A fonte e sua licença OFL estão incluídas.

A prévia do Dashboard, a projeção, Contas e Orçamento são **demonstrações em HTML com dados fictícios**, não capturas do app. Foram encontradas peças promocionais antigas, mas nenhuma captura limpa da interface recente. As demonstrações permitem tradução, temas e privacidade consistentes. Capturas reais com dados fictícios podem ser incorporadas futuramente sem bloquear o lançamento.

A projeção mostra o mês de referência (junho de 2026) e os cinco seguintes. Os valores BRL e USD são exemplos independentes, sem conversão cambial. A margem é uma estimativa; o texto explica que novos gastos podem reduzi-la. A fatura é apresentada como lembrete, com compras contadas uma única vez.

Lynvo Pro aparece como compra única, sem assinatura. iCloud é identificado como recurso Apple. Android permanece **Em breve**, sem botão de download ou link público inventado.

## Idiomas, privacidade e acessibilidade

O HTML começa em inglês. A preferência principal do navegador ativa pt-BR quando começa com `pt`, incluindo pt-PT. O seletor manual prevalece e fica salvo como `lynvo-language`. O tema segue o sistema até uma escolha manual, salva em `lynvo-theme`. O site funciona mesmo com o armazenamento bloqueado; sem JavaScript, o conteúdo e os links continuam disponíveis em inglês.

O botão de privacidade do Dashboard afeta todas as demonstrações: valores viram `••••`; percentuais, barras e a tabela da projeção recebem `hidden` e saem tanto da apresentação quanto da árvore de acessibilidade. Trocar o mês ou o idioma mantém a privacidade ativa. Os valores reaparecem ao desativá-la. Esse controle é uma demonstração visual, não uma proteção dos dados fictícios presentes no HTML.

Há link de salto, foco visível, botões nativos, rótulos traduzidos, tabela alternativa ao gráfico e suporte à redução de movimento. No celular, Escape fecha o menu e devolve o foco ao botão; escolher uma âncora leva o foco à seção.

## Validação

`npm run check` confere assets relativos, IDs e âncoras, links, metadados, sitemap e CSS de produção.

Os testes de navegador usam Playwright com o Chrome instalado. Para repeti-los em outro ambiente, disponibilize o pacote Playwright e execute:

```sh
npm install --no-save --package-lock=false playwright
node scripts/check-browser.mjs
```

Também é possível apontar `PLAYWRIGHT_MODULE` para um módulo Playwright já instalado. Isso é necessário apenas para os testes de navegador, não para compilar ou publicar.

A validação executada cobriu 320, 390, 768, 1024 e 1440 px × inglês/pt-BR × claro/escuro (20 combinações), os seis meses da projeção, privacidade na árvore de acessibilidade, troca de idioma com privacidade ativa, teclado, persistência e funcionamento sem JavaScript ou sem armazenamento. As capturas e o relatório JSON são gerados em `test-results/`, fora do Git. Não houve rolagem horizontal da página nem erros de JavaScript ou assets ausentes.

App Store e política de privacidade responderam HTTP 200 na conferência dos links. O endereço de suporte é `mailto:lynvoapp@gmail.com`; nenhum e-mail foi enviado.

## Publicar somente após autorização

1. Revisar a prévia e autorizar a ativação do GitHub Pages.
2. O repositório público exclusivo do site foi criado em [matheusdepaula/lynvo](https://github.com/matheusdepaula/lynvo). O app Apple usa `matheusdepaula/finloApp`; o Android usa `matheusdepaula/lynvo-android`. Não substituir esses repositórios.
3. Para atualizações, executar `npm run build` e `npm run check`, revisar e registrar as alterações em commit. Enviar `main` conforme autorizado. Após ativar Pages, novos pushes nessa branch publicarão a pasta `docs/` automaticamente.
4. Em **Settings → Pages → Build and deployment**, escolher **Deploy from a branch**, branch **main**, pasta **/docs**, e salvar. [Documentação oficial do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
5. Conferir o endereço público, HTTPS, idiomas, assets, App Store, suporte e política. Só então informar a URL no perfil do desenvolvedor do Google Play e na divulgação.

A política continua em [https://matheusdepaula.github.io/lynvo-privacy/pt-br.html](https://matheusdepaula.github.io/lynvo-privacy/pt-br.html), usada nos dois idiomas. O site não move, substitui ou publica o repositório da política.

## Verificação futura no Google Search Console

Adicione uma propriedade de **prefixo de URL** com [https://matheusdepaula.github.io/lynvo/](https://matheusdepaula.github.io/lynvo/). O token ainda precisa ser fornecido pelo Google; a preparação do site não comprova propriedade por si só.

- **Meta tag HTML:** copie apenas o valor de `content` para `searchConsoleVerification` em `config/site.json`. Execute o build. A tag será inserida no `<head>` do HTML publicado, sem depender de JavaScript.
- **Arquivo HTML:** salve o arquivo exato fornecido pelo Google na raiz de `src/` (por exemplo, `src/googleCODIGO.html`) e execute o build. Ele será publicado em `/lynvo/googleCODIGO.html`.

Depois da publicação aprovada, conclua a verificação e mantenha a tag ou o arquivo. Envie [https://matheusdepaula.github.io/lynvo/sitemap.xml](https://matheusdepaula.github.io/lynvo/sitemap.xml) ao Search Console. [Instruções oficiais de verificação](https://support.google.com/webmasters/answer/9008080?hl=pt-BR).
