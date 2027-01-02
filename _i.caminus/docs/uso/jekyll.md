# Usar o Caminus com Jekyll

Use o complemento `caminus-jekyll-0.2.2.zip` com `caminus-0.2.2.zip` ou os dois pacotes de uma mesma versão posterior. Os dois fluxos funcionam em ramos protegidos de um único repositório. O editorial compila o Jekyll com acesso de leitura. A gestão confere o inventário e publica os links pelo Caminus nativo.

O administrador ativa uma única identidade institucional por instalação. O CMS cuida das contas e das permissões editoriais. Com delegação explícita, a integração pode criar, alterar e remover apenas os próprios cadastros, sem abrir Issues. Um destino igual ao de outro cadastro não transfere sua titularidade. Consulte o [contrato de integração](../../../_i.rcf/operacao/integracoes.md).

## Preparar dois ramos no mesmo repositório

| Papel | Ramo | Responsabilidade |
| --- | --- | --- |
| Editorial | `caminus-editorial` | Compila o site em `https://example.org/blog` e entrega o inventário. |
| Gestão | `main` (padrão) | Valida o lote, grava o estado e publica os links em `https://curto.example/`. |

1. Conclua a [instalação do Caminus](instalacao.md) na gestão. Proteja o ramo padrão. O fluxo confiável precisa poder enviar o commit de estado e acionar o workflow nativo. Se a proteção exigir revisão de todo envio, o modelo para no push. Mantenha a proteção e defina uma via de integração aprovada antes de ativá-lo.
2. Habilite Actions. Crie e proteja `caminus-editorial` antes do primeiro envio do site. Mantenha os arquivos do Jekyll nesse ramo e restrinja alterações nos workflows e nas dependências a mantenedores autorizados. O código do site só deve rodar no editorial.
3. Use o pacote opcional `caminus-jekyll-X.Y.Z.zip` da mesma versão do produto. Confira `VERSION` e `REVISION`. Extraia os arquivos em `_i.jekyll/` no editorial, sem criar uma subpasta intermediária. Os modelos YAML só ficam ativos quando copiados para `.github/workflows/` no ramo correspondente.

## Configurar o editorial

Use Ruby 3.4 e o Bundler. Se já houver um `Gemfile`, preserve os plugins e as versões compatíveis do site. Um projeto mínimo pode começar assim.

```ruby
source "https://rubygems.org"
gem "jekyll", "~> 4.3"
gem "bigdecimal"
```

Execute `bundle install` e versione também o `Gemfile.lock`. Se você usa Windows ou macOS, inclua a plataforma do runner com `bundle lock --add-platform x86_64-linux`. O modelo usa `BUNDLE_FROZEN=true`. Se o Liquid falhar ao carregar `bigdecimal` no Ruby 3.4, confira se a dependência aparece tanto no Gemfile quanto no lockfile enviado.

Defina a origem e o prefixo de publicação em `_config.yml`. Use `baseurl: ""` quando o site ocupar a raiz do domínio.

```yaml
url: "https://example.org"
baseurl: "/blog"
```

### Criar e atualizar links

Cada página ou documento publicado em HTML precisa de um `caminus.id` estável ou de exclusão explícita do inventário. Apenas `caminus: true` ou omitir a configuração deixa a captura sem ID. Preserve o par de tipo e ID ao renomear o arquivo. O adaptador identifica páginas como `pagina`, posts como `post` e coleções como `colecao:<rótulo>`, por exemplo `colecao:livros`. Uma categoria precisa ter sua própria página HTML gerada para participar.

Para escolher a rota curta, use este cabeçalho em `sobre.md`. Escreva o conteúdo da página depois do segundo delimitador.

```yaml
---
title: Sobre
permalink: /sobre/
caminus:
  id: sobre
  caminho: guia/inicio
---
```

Se a rota estiver livre, `https://curto.example/guia/inicio` apontará para `https://example.org/blog/sobre/`. O campo `caminho` fica dentro de `caminus`. Ele define a rota curta. O `permalink` define o destino no site.

Para obter um código automático, omita `caminho` em um post como `_posts/2024-01-01-relato.md`.

```yaml
---
title: Relato 9
permalink: /relato-9/
caminus:
  id: relato-9
---
```

O destino inicial é `https://example.org/blog/relato-9/`. Em outra revisão, mude apenas o permalink para `/arquivo/relato-9/`. O mesmo código passa a apontar para `https://example.org/blog/arquivo/relato-9/`. Omitir o caminho de um vínculo existente conserva o código. Trocar a rota requer permissão de remover e criar, além da permissão de alterar se o destino também mudar.

### Ignorar uma página ou remover seu código

Use `caminus: false` no cabeçalho para ignorar um documento. Essa opção, a ausência de uma página e a mudança para rascunho preservam o cadastro existente.

Para remover o código do post já cadastrado, retire o post do inventário com `caminus: false` ou deixe de publicá-lo. Na mesma revisão, acrescente ao `_config.yml` a instrução abaixo, preservando `url` e `baseurl`.

```yaml
caminus:
  remover:
    - tipo: post
      id: relato-9
```

A remoção alcança o vínculo do Caminus. O arquivo do site continua sob controle editorial. Sincronizar e remover o mesmo par no lote causa recusa. Confirme a remoção na gestão e no domínio curto antes de retirar a instrução. Em seguida retire-a, pois uma nova operação de remoção sem vínculo falha.

### Entregar o inventário

Copie `_i.jekyll/caminus-editorial.yml` para `.github/workflows/caminus-editorial.yml` no editorial. Envie as mudanças a `caminus-editorial`. O workflow de leitura executa `bundle exec ruby _i.jekyll/compilar.rb` em produção. Após o build, ele envia `caminus.json` como artefato bruto, fora de `_site`. O lote contém a versão, a operação, a revisão, o modo e os itens. Não inclua esse arquivo na publicação do site. Mantenha o processo de publicação editorial separado.

## Ativar a gestão

Obtenha os IDs da origem após o primeiro build editorial bem-sucedido. Substitua `organizacao/blog` pelo repositório real. Use uma sessão autenticada do GitHub CLI.

```bash
editorial=organizacao/blog
gh api "repos/$editorial" --jq '.id'
gh api "repos/$editorial/actions/workflows/caminus-editorial.yml" --jq '.id'
```

Crie e versione `_i.actions/institucional.json` na gestão. Substitua os dois números pelos IDs obtidos, mantendo as aspas. Escolha uma identificação opaca, exclusiva e estável para a instalação.

```json
{
  "contexto": {
    "instalacao": "blog",
    "ativa": true,
    "permissoes": { "criar": true, "alterar": true, "remover": false }
  },
  "repo": "123456789",
  "workflow": "987654321",
  "ref": "refs/heads/caminus-editorial",
  "escopo": "caminus.json"
}
```

Autorize `blog` também na [política central](instalacao.md#permissões-de-gestão). O exemplo permite criar e alterar. Para liberar remoções, habilite `remover` na origem, no limite global e em `blog`. Um objeto `permissoes` vazio bloqueia todas as ações. Cada integração gerencia apenas os próprios registros.

Para várias instalações, guarde em `institucional.json` uma lista JSON de objetos como o acima. Use IDs distintos e origens distintas. Em cada workflow de gestão, defina `CAMINUS_INSTALACAO` no `env` do job com o ID fixo da respectiva instalação para a seleção e a aplicação. Com uma lista, esse seletor é obrigatório. O inventário editorial não escolhe a identidade. Para suspender somente uma instalação, desligue sua chave `ativa` em `politica.json`.

Em **Settings → Secrets and variables → Actions**, configure apenas `CAMINUS_PAGES_URL`. Sem `CAMINUS_REPOSITORIO`, a gestão usa o próprio repositório e o token automático do GitHub. Se já houver uma origem externa configurada, remova a variável para voltar ao modo local e confira os IDs, o ramo e a política antes da próxima sincronização.

| Categoria | Nome | Valor |
| --- | --- | --- |
| Variável | `CAMINUS_REPOSITORIO` | Apenas para uma origem externa já configurada, no formato `dono/repositorio` |
| Variável | `CAMINUS_PAGES_URL` | `https://curto.example/`, a base do encurtador, incluindo o prefixo do Pages se houver |
| Segredo | `CAMINUS_LEITURA` | Apenas para origem externa. Token restrito ao editorial com leitura de Actions e Contents |

Nunca grave o token no JSON ou no repositório. Copie o modelo `caminus-gestao.yml` do ZIP opcional para `.github/workflows/caminus-gestao.yml` na gestão. Confira que o fluxo tem as permissões de escrita em Contents e Actions no repositório de gestão.

### Conferir a primeira execução

1. Confira se a revisão atual de `caminus-editorial` concluiu o build com sucesso. Na gestão, abra **Actions → Caminus gestão → Run workflow** no ramo padrão protegido. O disparo manual usa `workflow_dispatch`. O agendamento solicita uma execução no minuto 17 de cada hora, em UTC. Para sincronizar imediatamente após um novo build, repita o disparo manual.
2. `selecionar-github` identifica uma execução de push e um artefato da revisão protegida. O fluxo baixa o arquivo e `lote-github` valida a origem e o conteúdo. O modelo limita cada ID de execução e artefato a 15 dígitos.
3. A gestão monta um estágio, revalida o lote e exige o resultado `repetido`. Só envia o commit se houver mudança em `_i.estado/operacoes.json`. Uma execução repetida preserva os códigos e o contador.
4. Após o envio ou em disparo manual bem-sucedido, o fluxo aciona `caminus.yml` **na gestão**. Acompanhe essa execução separadamente até o término da publicação. Abra a rota curta e confira o destino. Um commit aceito ainda pode aguardar publicação.

### Diagnóstico e manutenção

- **Build editorial interrompido.** Confira os IDs de todas as saídas HTML, inclusive as geradas por plugins, o lockfile e a existência do artefato. Corrija a origem e faça um novo build.
- **Seleção recusada.** Confira a proteção dos ramos, os IDs, as permissões do token, a revisão atual, a validade do artefato e a existência de uma única execução elegível. Um JSON avulso não prova a origem.
- **Conflito ou push recusado.** Verifique a titularidade, as rotas, as permissões e se houve outro commit. Resolva a divergência e execute a gestão novamente sobre a ponta atual. Não force o envio.
- **Falha de publicação após o commit.** Reexecute a publicação nativa `caminus.yml` na gestão e confira o link. Preserve o diário e a última publicação íntegra.
- **Desativação.** Desabilite o workflow de gestão, grave `"ativa": false` dentro de `contexto` e revogue o segredo de leitura se houver. A política inativa recusa novas operações. Os links já publicados permanecem.
- **Atualização.** Preserve a política, a identidade e o estado com seu histórico. Atualize o produto, todos os módulos Ruby e os dois modelos a partir da mesma versão. Confira os IDs e o vínculo antes de reativar. Teste um cadastro existente e uma nova publicação.

## Exibir a URL curta no Liquid

A partir da v0.3.0, atualize os dois modelos de workflow e extraia também `links.rb` e `links.mjs` em `_i.jekyll/`. O recurso usa Node 24 uma vez por build, sem instalar pacotes npm. Quem só envia inventários pode manter a configuração anterior.

Acrescente `links` à chave `caminus` de `_config.yml`. Mantenha `remover`, se houver. Informe nomes DNS em ASCII, sem protocolo, porta ou caminho. Para nomes internacionais, use punycode. Os hosts devem servir o mesmo acervo na raiz com HTTPS. O domínio principal precisa constar na lista. O Caminus não cria entradas DNS nem configura certificados.

```yaml
caminus:
  links:
    dominios: [go.example, curto.example]
    principal: curto.example
```

No primeiro build, deixe o mapa ausente. Após o cadastro, confira o deploy de `caminus.yml` e abra o link publicado. Baixe o artefato `caminus-links.json` da execução correspondente de **Caminus gestão**. Confira a instalação e a revisão editorial. Use o arquivo completo como `_data/caminus_links.json` no próximo build. Substitua-o após novas sincronizações, inclusive remoções. Automatize a cópia apenas a partir de uma execução confiável com publicação confirmada. A entrega do artefato por si só indica aceite administrativo. Nunca copie o diário de gestão para o site.

Exemplo de conteúdo do arquivo para um post com ID estável `art-42`.

```json
[{"tipo":"post","id":"art-42","codigo":"~A"}]
```

`compilar.rb` registra os filtros durante o build editorial. Para usar também em `bundle exec jekyll build`, crie `_plugins/caminus_links.rb` com estas duas linhas. O build deve permitir plugins locais.

```ruby
require_relative "../_i.jekyll/links"
Caminus::Jekyll.registrar_links
```

```liquid
{% assign curta = page.caminus.id | caminus_url: "post" %}
{% if curta %}<a href="{{ curta | escape }}">Compartilhar</a>{% endif %}
{{ "art-42" | caminus_url: "post", "go.example" }}
{{ "art-42" | caminus_codigo: "post" }}
```

O post recebe `https://curto.example/~A`. As duas últimas expressões produzem `https://go.example/~A` e `~A`. O tipo padrão é `pagina`. Para uma coleção, use por exemplo `colecao:livros`. Em Ruby, consulte `site.caminus_links.url("art-42", "post")` ou `site.caminus_links.codigo("art-42", "post")` após o hook `pre_render`. Quando o par ainda não existe, o resultado é `nil`. Domínio fora da lista, ID repetido no mesmo tipo ou código inválido interrompem o build.
