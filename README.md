# Lynvo Web

Site oficial do Lynvo: uma landing page de apresentação do app, com acesso ao download, suporte e política de privacidade.

**Site:** [matheusdepaula.github.io/lynvo](https://matheusdepaula.github.io/lynvo/)

## Desenvolvimento local

Requer Node.js 20 ou superior. O build e o servidor de prévia não exigem dependências npm.

```sh
npm run build
npm run check
npm run preview
```

Abra a [prévia local](http://127.0.0.1:8174/lynvo/). Ela usa o mesmo subdiretório `/lynvo/` da publicação. Para alterar a porta, execute `PORT=8175 npm run preview`.

## Estrutura

- `src/index.html`: conteúdo, traduções para pt-BR e espanhol e metadados.
- `src/assets/`: estilos, scripts, ícones e fonte Nunito com sua licença OFL.
- `config/site.json`: URL pública e token opcional do Google Search Console.
- `scripts/build.mjs`: gera os arquivos estáticos e compila/minifica o CSS.
- `scripts/serve.mjs`: serve a prévia local em `/lynvo/`.
- `scripts/check.mjs`: verifica os arquivos de produção.
- `scripts/check-browser.mjs`: verifica comportamento e acessibilidade no navegador.
- `docs/`: arquivos de produção publicados pelo GitHub Pages.

Edite os arquivos de `src/` e execute `npm run build`. Inclua as fontes e a saída atualizada de `docs/` no mesmo commit.

## Conteúdo e comportamento

O site apresenta Dashboard, Projeção mensal, Contas, Orçamento e Lynvo Pro. As interfaces demonstrativas são feitas em HTML com dados fictícios. Os valores em reais e dólares são exemplos independentes, sem conversão cambial. As demonstrações em inglês e espanhol usam os mesmos exemplos em USD, com formatação monetária en-US/es-US; português usa BRL. Os nomes dos meses e demais textos seguem o idioma selecionado.

O idioma padrão é inglês. A preferência principal do navegador ativa pt-BR quando começa com `pt` e espanhol quando começa com `es`. O seletor oferece EN, PT-BR e ES e mantém a escolha entre visitas. A política de privacidade abre no idioma selecionado, preservando as três URLs existentes. A seleção manual de idioma prevalece. O tema acompanha o sistema até uma escolha manual. Essas preferências ficam salvas localmente como `lynvo-language` e `lynvo-theme`; os controles também funcionam quando o armazenamento está bloqueado.

O controle de privacidade substitui valores por `••••` em todas as demonstrações e oculta percentuais, gráficos e a tabela da projeção da apresentação e da árvore de acessibilidade. A privacidade permanece ativa ao trocar o idioma ou o mês.

A navegação inclui âncoras, link de salto, foco visível e suporte à redução de movimento. No menu de celular, Escape fecha o menu e devolve o foco ao botão.

A fonte é servida localmente. O site não inclui analytics nem formulários. O funcionamento offline apresentado na página refere-se ao app.

## Verificação

```sh
npm run build
npm run check
```

A verificação estática confere assets, IDs, âncoras, links, metadados, sitemap e CSS de produção.

Para executar os testes de navegador, instale o Playwright e tenha o Google Chrome disponível. Mantenha a prévia local em execução em outro terminal:

```sh
npm install --no-save --package-lock=false playwright
node scripts/check-browser.mjs
```

Se o Playwright já estiver instalado em outro local, a variável `PLAYWRIGHT_MODULE` pode apontar para seu módulo. Use `PREVIEW_URL` para testar outro endereço.

A suíte cobre 320, 390, 768, 1024 e 1440 px, inglês, pt-BR e espanhol, temas claro e escuro, seleção dos seis meses, privacidade na árvore de acessibilidade, teclado, persistência e alternativas sem JavaScript ou armazenamento. Capturas e relatório são gerados em `test-results/`, ignorado pelo Git.

## Publicação

O GitHub Pages está configurado para publicar a branch `main`, pasta `/docs`. Atualizações enviadas para essa branch acionam a publicação.

Antes de enviar alterações, execute o build e as verificações, revise o diff e inclua `docs/` no commit. Após o deploy, confira o [site publicado](https://matheusdepaula.github.io/lynvo/).

Os caminhos dos assets são relativos para funcionar em `/lynvo/`. O build inclui `.nojekyll` e gera o [sitemap](https://matheusdepaula.github.io/lynvo/sitemap.xml).

## Google Search Console

Use uma propriedade de **prefixo de URL** com `https://matheusdepaula.github.io/lynvo/`.

Para verificar a propriedade, escolha um dos métodos fornecidos pelo Google:

- **Meta tag HTML:** copie o valor de `content` para `searchConsoleVerification` em `config/site.json` e execute o build. A tag será inserida no `<head>` do HTML publicado.
- **Arquivo HTML:** salve o arquivo fornecido pelo Google na raiz de `src/` e execute o build. O arquivo será copiado para `docs/` e publicado sob `/lynvo/`.

Publique a alteração, conclua a verificação e mantenha a tag ou o arquivo. Depois, envie o sitemap ao Search Console.

## Links públicos

- [App Store](https://apps.apple.com/br/app/lynvo-controle-financeiro/id6769562583)
- [Política de privacidade](https://matheusdepaula.github.io/lynvo-privacy/pt-br.html)
- [Suporte](mailto:lynvoapp@gmail.com)

Android permanece como **Em breve** até a confirmação de um link público da Play Store.
