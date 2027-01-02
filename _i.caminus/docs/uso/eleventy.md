# Usar o Caminus com Eleventy

**Em validação. Não há ZIP oficial do Eleventy neste release.** O único complemento publicado é o [Jekyll](jekyll.md). O ZIP do produto contém o encurtador estático e o ZIP de documentação contém os guias e o RCF. Nenhum dos dois instala o adaptador Eleventy.

O ensaio no GitHub Actions confirmou a compilação e a entrega editorial com Node 24 e Eleventy 3.1.8. A gestão entre repositórios e a publicação no Pages ainda precisam de validação. Para uso em produção, aguarde um [release](https://github.com/CaminusURI/Caminus/releases) que inclua o complemento Eleventy.

## Diferenças em relação ao Jekyll

| Configuração | Eleventy em ensaio | Jekyll publicado |
| --- | --- | --- |
| Origem editorial | `main` protegida de `organizacao/blog` | Ramo protegido `caminus-editorial` no repositório da gestão |
| Gestão | Ramo padrão protegido de outro repositório, `organizacao/curto` | Ramo padrão protegido do mesmo repositório |
| Referência em `institucional.json` | `refs/heads/main` | `refs/heads/caminus-editorial` |
| Leitura do inventário | Variável `CAMINUS_REPOSITORIO` e segredo `CAMINUS_LEITURA` na gestão | Token automático no modelo de repositório único |
| Build editorial | Node 24, `npm ci` e `node caminus.config.mjs` | Ruby, Bundler e `_i.jekyll/compilar.rb`. Os links curtos usam também Node 24 |
| URL editorial | `base` com origem e prefixo em `caminus.config.mjs` | `url` e `baseurl` em `_config.yml` |
| Tipo de conteúdo | `pagina` por padrão. Declare `caminus.tipo` para posts e outros tipos | O adaptador identifica páginas, posts e coleções |
| Domínios e mapa | `links` em `caminus.config.mjs` e importação explícita do JSON | `caminus.links` em `_config.yml` e `_data/caminus_links.json` |

## Separar os repositórios

As etapas seguintes destinam-se a quem já tem um **pacote de ensaio** gerado pelo mantenedor. Sem esse pacote, interrompa aqui. Os arquivos de exemplo dependem do módulo compilado `caminus.mjs`.

1. Na **gestão** (`organizacao/curto`), conclua a [instalação do Caminus](instalacao.md). Proteja o ramo padrão e reserve a escrita do estado ao fluxo confiável. Execute o código do site apenas no editorial.
2. No **editorial** (`organizacao/blog`), habilite Actions, proteja a `main` e restrinja alterações nos workflows e nas dependências a mantenedores autorizados.
3. Confira se `VERSION` e `REVISION` do ensaio correspondem à versão e à revisão do Caminus testadas. Extraia o pacote em `_i.eleventy/` no editorial, sem subpasta intermediária. O empacotador inclui o arquivo de origem `eleventy-editorial.yml` com o nome `caminus-editorial.yml`. Cada modelo só entra em uso quando copiado para `.github/workflows/` do repositório indicado.

O administrador vincula uma identidade institucional a cada instalação. O CMS cuida das contas e permissões editoriais. A integração só pode gerenciar os próprios cadastros, sem abrir Issues. Um destino igual ao de outro cadastro não transfere a titularidade. Consulte o [contrato de integração](../../../_i.rcf/operacao/integracoes.md).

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

## Entregar o inventário

Copie `_i.eleventy/caminus-editorial.yml` para `.github/workflows/caminus-editorial.yml` no repositório editorial. Envie as mudanças à `main`. O workflow de leitura executa `node caminus.config.mjs` após `npm ci`. O build grava `caminus.json` em uma pasta temporária privada fora do checkout. O workflow envia esse arquivo como artefato bruto do Actions. O lote contém a versão, a operação, a revisão, o modo e os itens. Não inclua esse arquivo na publicação do site. Mantenha o processo de publicação editorial separado.

## Vincular a gestão ao editorial

Depois do primeiro build de `main` no editorial, consulte os IDs em uma sessão autenticada do GitHub CLI. Substitua `organizacao/blog` pelo repositório que **produz** o inventário.

```bash
editorial=organizacao/blog
gh api "repos/$editorial" --jq '.id'
gh api "repos/$editorial/actions/workflows/caminus-editorial.yml" --jq '.id'
```

Na gestão, crie `_i.actions/institucional.json`. Em `repo` e `workflow`, use os IDs obtidos, entre aspas. O campo `ref` identifica o ramo editorial que disparou o build. Se adotar outro ramo, ajuste também o gatilho de push e a proteção desse ramo.

```json
{
  "contexto": {
    "instalacao": "blog",
    "ativa": true,
    "permissoes": { "criar": true, "alterar": true, "remover": false }
  },
  "repo": "123456789",
  "workflow": "987654321",
  "ref": "refs/heads/main",
  "escopo": "caminus.json"
}
```

Em `_i.actions/politica.json`, ative as integrações e a instalação `blog`. Cada operação precisa de permissão na origem, no limite global e na instalação. O exemplo mantém remoções desativadas. Consulte as [permissões de gestão](instalacao.md#permissões-de-gestão).

Em **Settings → Secrets and variables → Actions** de `organizacao/curto`, configure os três valores abaixo.

| Categoria | Nome | Valor para o ensaio |
| --- | --- | --- |
| Variável | `CAMINUS_REPOSITORIO` | `organizacao/blog`. Se omitida, o workflow procura o inventário no próprio repositório de gestão |
| Segredo | `CAMINUS_LEITURA` | Token limitado ao editorial com leitura de Actions e Contents. Nunca grave o token no JSON ou no código |
| Variável | `CAMINUS_PAGES_URL` | `https://curto.example/`, a URL pública do encurtador usada na montagem |

Copie somente o modelo confiável `caminus-gestao.yml` do pacote de ensaio para `.github/workflows/caminus-gestao.yml` na gestão. O fluxo usa o token próprio da gestão para gravar o estado e acionar a publicação. Preserve as permissões de escrita em Contents e Actions e a proteção do ramo padrão.

### Verificar a primeira execução

1. No editorial, confirme que o push mais recente em `main` gerou `caminus.json` com sucesso.
2. Na gestão, execute **Actions → Caminus gestão → Run workflow** no ramo padrão protegido. Confira a seleção do artefato da revisão esperada e o sucesso da etapa de aplicação, que exige o resultado `repetido` na segunda passagem.
3. Acompanhe a execução de `caminus.yml` na gestão até o fim. Abra a rota curta e confira o destino antes de usar o mapa no próximo build. O aceite do lote por si só não confirma a publicação.

## Diagnóstico e manutenção

- **Build editorial interrompido.** Confira os IDs de todas as saídas HTML, inclusive as geradas por plugins, o lockfile e a existência do artefato. Corrija a origem e faça um novo build.
- **Seleção ou envio recusado.** Confira a revisão protegida, a titularidade, as permissões e os IDs. Nunca force o envio. Se apenas a publicação falhar, reexecute `caminus.yml` na gestão.
- **Desativação.** Desabilite o workflow de gestão, grave `"ativa": false` dentro de `contexto` e revogue o segredo de leitura. A política inativa recusa novas operações. Os links já publicados permanecem.
- **Atualização.** Preserve a política, a identidade e o estado com seu histórico. Atualize o produto, todos os módulos Node e os dois modelos a partir da mesma revisão de ensaio. Confira os IDs e o vínculo antes de reativar. Teste um cadastro existente e uma nova publicação.

## Consultar links durante a compilação

No primeiro build, mantenha `const links = undefined` se nenhum template usar os filtros. Para usar os filtros antes de receber códigos, declare uma lista vazia. Essa configuração dispensa o arquivo JSON inicial.

```js
const links = { dominios: ["go.example", "curto.example"], principal: "curto.example", itens: [] };
```

Após confirmar a publicação, baixe `caminus-links.json` da execução correspondente de **Caminus gestão**. Confira a instalação e a revisão editorial. Salve o arquivo no editorial em `_i.eleventy/caminus-links.json`, fora da saída pública. Substitua o mapa inteiro após cada sincronização confirmada, inclusive após remoções.

Em `caminus.config.mjs`, substitua a declaração anterior de `links` por estas linhas. O modelo passa `links` como quinto argumento de `compilarEleventy`.

```js
import itens from "./_i.eleventy/caminus-links.json" with { type: "json" };
const links = { dominios: ["go.example", "curto.example"], principal: "curto.example", itens };
```

Os domínios devem servir o mesmo acervo na raiz por HTTPS. Informe nomes DNS sem protocolo, porta ou caminho. O principal precisa constar na lista. A `base` editorial e o prefixo `/blog` só participam do destino.

Para um post com ID `relato-9` e código confirmado `~A`, estas expressões em um template Liquid do Eleventy produzem, na ordem, `https://curto.example/~A`, `https://go.example/~A` e `~A`.

```liquid
{{ "relato-9" | caminus_url: "post" }}
{{ "relato-9" | caminus_url: "post", "go.example" }}
{{ "relato-9" | caminus_codigo: "post" }}
```

Em JavaScript, importe `criarLinks` de `./_i.eleventy/caminus.mjs`. Use `const consulta = criarLinks(links)`, depois `consulta.url("relato-9", "post", "go.example")` ou `consulta.codigo("relato-9", "post")`. O tipo padrão é `pagina`. Omita o link quando a consulta retornar `null` por falta de cadastro.
