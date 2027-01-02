# Usar o Caminus com Eleventy

Esta integração opcional está em validação. O ensaio no GitHub Actions confirmou a compilação completa e a entrega editorial com Node 24 e Eleventy 3.1.8. Ainda falta confirmar a gestão entre repositórios e a publicação no Pages. O administrador ativa uma única identidade institucional por instalação. O CMS cuida das contas e das permissões editoriais. A integração pode criar, alterar e remover apenas os próprios cadastros, sem abrir Issues. Um destino igual ao de outro cadastro não transfere sua titularidade. Consulte o [contrato de integração](../../../_i.rcf/operacao/integracoes.md).

## Separar os repositórios

1. Na **gestão** (`organizacao/curto`), conclua a [instalação do Caminus](instalacao.md). Proteja o ramo padrão e reserve a escrita do estado ao fluxo confiável. O código do site só deve rodar no repositório editorial.
2. No **editorial** (`organizacao/blog`), habilite Actions, proteja a `main` e restrinja alterações nos workflows e nas dependências a mantenedores autorizados.
3. Use o pacote opcional `caminus-eleventy-X.Y.Z.zip` da mesma versão do produto. Confira `VERSION` e `REVISION` dentro do ZIP. Extraia os arquivos em `_i.eleventy/` na editorial, sem criar uma subpasta intermediária. Os modelos YAML só ficam ativos quando copiados para `.github/workflows/` no repositório correspondente.

## Configurar o Eleventy

Em um projeto novo, execute `npm init -y` e `npm install --save-dev --save-exact @11ty/eleventy@3.1.8`. Versione `package.json` e `package-lock.json`. Em um site existente, preserve os filtros e diretórios da configuração nativa. Para reproduzir os exemplos, crie `eleventy.config.mjs` na raiz editorial com este conteúdo.

```js
export const config = { dir: { input: "src", output: "publicado" } }
```

Copie `_i.eleventy/caminus.config.mjs` para a raiz editorial. Substitua a linha da base por `const base = "https://example.org/blog"`. Para publicar na raiz, use `const base = "https://example.org"`. Uma base vazia interrompe a execução. O modelo calcula o prefixo a partir dessa URL. Evite duplicar `/blog` nos caminhos.

## Identificar o conteúdo

Comece cada arquivo com o cabeçalho indicado e acrescente o conteúdo após o segundo delimitador. Cada saída HTML precisa de uma identificação estável ou de exclusão explícita do inventário. Para escolher o código de `src/sobre.md`, use este exemplo.

```yaml
---
permalink: "/sobre/"
caminus:
  id: sobre
  caminho: guia/inicio
---
```

O campo `caminho` define a rota curta. O `permalink` define o destino no site. Se a rota estiver livre, `https://curto.example/guia/inicio` apontará para `https://example.org/blog/sobre/`.

Para obter um código automático, omita `caminho` em um post como `src/relato-9.md`.

```yaml
---
permalink: "/relato-9/"
caminus:
  tipo: post
  id: relato-9
---
```

O destino inicial é `https://example.org/blog/relato-9/`. Em outra revisão, mude apenas o `permalink` para `/arquivo/relato-9/`. O mesmo código passa a apontar para `https://example.org/blog/arquivo/relato-9/`. Omitir o `caminho` de um vínculo existente conserva o código. Trocar a rota requer permissão de remover e criar, além da permissão de alterar se o destino também mudar.

### Ignorar uma página ou remover seu código

Use `caminus: false` no cabeçalho para ignorar um documento. Essa opção, a ausência de uma página e a mudança para rascunho preservam o cadastro existente.

```yaml
---
permalink: "/ignorado.html"
caminus: false
---
```

Para remover o código do post já cadastrado, primeiro retire o post da publicação. Na revisão que registra a retirada, substitua a declaração de `remover` em `caminus.config.mjs`.

```js
const remover = [{tipo:"post",id:"relato-9"}]
```

A remoção alcança o vínculo do Caminus. O arquivo do site continua sob controle editorial. Sincronizar e remover o mesmo par no lote causa recusa. Confirme a remoção na gestão e no domínio curto antes de retirar a instrução. Em seguida restaure `const remover = []`, pois uma nova operação de remoção sem vínculo falha.

### Entregar o inventário

Copie `_i.eleventy/caminus-editorial.yml` para `.github/workflows/caminus-editorial.yml` no repositório editorial. Envie as mudanças à `main`. O workflow de leitura executa `node caminus.config.mjs` após `npm ci`. O build grava `caminus.json` em uma pasta temporária privada fora do checkout. O workflow envia esse arquivo como artefato bruto do Actions. O lote contém a versão, a operação, a revisão, o modo e os itens. Não inclua esse arquivo na publicação do site. Mantenha o processo de publicação editorial separado.

Na gestão, copie `caminus-gestao.yml` do mesmo ZIP para `.github/workflows/caminus-gestao.yml`. Siga [Ativar a gestão](jekyll.md#ativar-a-gestão) para vincular a origem, configurar permissões e verificar a primeira execução. Essas etapas são comuns e dispensam Ruby. Confirme o destino de cada código após a publicação nativa.

### Diagnóstico e manutenção

- **Build editorial interrompido.** Confira os IDs de todas as saídas HTML, inclusive as geradas por plugins, o lockfile e a existência do artefato. Corrija a origem e faça um novo build.
- **Seleção ou envio recusado.** Confira a revisão protegida, a titularidade, as permissões e os IDs. Nunca force o envio. Se apenas a publicação falhar, reexecute `caminus.yml` na gestão.
- **Desativação.** Desabilite o workflow de gestão, grave `"ativa": false` dentro de `contexto` e revogue o segredo de leitura. A política inativa recusa novas operações. Os links já publicados permanecem.
- **Atualização.** Preserve a política, a identidade e o estado com seu histórico. Atualize o produto, todos os módulos Node e os dois modelos a partir da mesma versão. Confira os IDs e o vínculo antes de reativar. Teste um cadastro existente e uma nova publicação.

## Consultar links durante a compilação

Use o [mapa confirmado da gestão](jekyll.md#exibir-a-url-curta-no-liquid) da mesma instalação. Guarde-o fora da saída pública. No modelo `caminus.config.mjs`, substitua `const links = undefined` pela configuração abaixo. A chamada de `compilarEleventy` já passa esse quinto argumento. Para o primeiro build use `itens: []` até receber o mapa.

```js
import itens from "./_i.eleventy/caminus-links.json" with { type: "json" };
const links = { dominios: ["go.example", "curto.example"], principal: "curto.example", itens };
```

Os filtros universais `caminus_url` e `caminus_codigo` usam a mesma ordem de argumentos dos exemplos Liquid do Jekyll. Em JavaScript, importe `criarLinks` de `./_i.eleventy/caminus.mjs` e consulte `criarLinks(links).url("art-42", "post", "go.example")` ou `criarLinks(links).codigo("art-42", "post")`. Omitir o domínio seleciona o principal. O tipo padrão é `pagina`. Um cadastro ausente retorna `null`.
