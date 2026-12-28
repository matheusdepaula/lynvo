# Lynvo Web

Landing page estática independente do app. A pasta `docs/` contém o site pronto, inclusive o CSS, a Nunito variável e a licença OFL. Não há etapa de compilação.

## Prévia

Abra `docs/index.html` ou execute na raiz do projeto em macOS ou Linux

```sh
preview=$(mktemp -d)
ln -s "$PWD/docs" "$preview/lynvo"
python3 -m http.server 8174 --bind 127.0.0.1 --directory "$preview"
```

Acesse http://127.0.0.1:8174/lynvo/ e confira o carregamento da fonte, do ícone, dos estilos e do script.

## Revisão

- Testar em 320, 390, 768, 1024 e 1440 px nos dois temas. Conferir se os valores e os rótulos do gráfico cabem sem rolagem lateral.
- Usar Tab, Shift+Tab, Enter e Espaço. Conferir o link de salto, o foco visível e o retorno ao botão do menu com Escape.
- Alternar a privacidade. Conferir nas ferramentas de acessibilidade que os valores viraram •••• e os gráficos e percentuais desapareceram, mantendo as categorias. Alternar de volta.
- Verificar o atalho Baixar e os dois links da App Store, a política e o endereço de suporte. Os dois botões do Google Play simulam o layout de lançamento. Antes de publicar, trocar ambos por links confirmados ou exibir “Em breve”.

## Publicação após aprovação

1. Inicializar o Git local na branch main e revisar os arquivos. Criar o repositório independente matheusdepaula/lynvo e enviar a branch.
2. Em Settings → Pages, selecionar Deploy from a branch, main e /docs.
3. Conferir https://matheusdepaula.github.io/lynvo/ antes de informar o endereço no Play Console.
4. No Search Console, adicionar a propriedade de prefixo de URL com o endereço completo acima. Inserir a meta tag fornecida pelo Google no local indicado no head de docs/index.html ou colocar o arquivo de verificação fornecido em docs/. Publicar a alteração, verificar e manter o comprovante no site.

## Idiomas

O HTML contém inglês por padrão. A primeira preferência do navegador ativa pt-BR quando o idioma é português. A seleção manual no cabeçalho prevalece e fica salva em lynvo-language no armazenamento local. O site não consulta IP nem localização. Os dados de demonstração são fictícios em USD e BRL, sem conversão cambial.

Para editar textos, altere o conteúdo em inglês e o atributo data-pt correspondente em docs/index.html. Os rótulos dinâmicos ficam em docs/assets/site.js.
