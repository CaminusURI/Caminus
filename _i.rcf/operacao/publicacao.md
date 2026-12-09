# Build, publicação e documentação

## Estrutura do projeto

A estrutura abaixo define fronteiras. Os nomes de fontes e artefatos são referências para a implementação, respeitando os pontos de entrada fixos, os [caminhos públicos](../arquitetura/rotas.md) e os diretórios exigidos pelo GitHub.

| Área | Organização | Responsabilidade |
| --- | --- | --- |
| Produto | `_i.caminus/produto/src/` e fontes visuais em `_i.caminus/prototipos/interfaces/` | Código do resolvedor, estilos e fontes editáveis da 404 e do noscript. |
| Acervo persistente | `_i.acervo/manual/` e `_i.acervo/banco/registros.json` | Cadastros reais versionados para a publicação no domínio. A pasta manual espelha a rota. Cada par do banco identifica um código distribuído e seu destino. |
| Gestão | `_i.caminus/gestao/` e `.github/ISSUE_TEMPLATE/` | Comandos de cadastro, consulta reversa, metadados administrativos, registro de idempotência e formulário de Issue. |
| Build | `_i.caminus/build/`, `_i.caminus/config/`, `package.json` e lockfile | Construtores, configuração compartilhada, manifesto de entradas e comandos npm. |
| Automações | `.github/workflows/` | Validação, gestão de Issues, reconciliação e entrega de Pages. |
| Documentação e página | `RCF.md`, `_i.rcf/`, `_i.caminus/docs/tecnica/`, `_i.caminus/docs/uso/`, `_i.caminus/site/` | Normas, guias e fontes da página do produto. |
| Suporte | `_i.caminus/prototipos/` e `_i.caminus/testes/` | Referências históricas, fixtures e testes por domínio. |
| Saídas geradas | `_i.caminus/dist/produto/`, `_i.caminus/dist/site/` e, quando composto, `_i.caminus/dist/pages/` | Artefatos imutáveis por revisão, montados a partir de uma lista explícita de arquivos. |

### Como navegar na árvore proposta

O checkout guarda o produto e suas ferramentas em `_i.caminus/`. As três fontes visuais aprovadas permanecem editáveis em `_i.caminus/prototipos/interfaces/`. A árvore abaixo é relativa a `_i.caminus/`, exceto as raízes reservadas do RCF e do acervo. A raiz manual da fonte é configurável. Na publicação, cada pasta manual ocupa o próprio caminho desde `/` do domínio.

```text
produto/
  src/                 resolvedor, validação e mensagens de interface
    interfaces/        noscript.html, modelo visual opcional e estilos SCSS
    idiomas/           fontes das mensagens por idioma
gestao/                edição, Issues, índice inverso e estado de emissão
config/                perfis, caminhos, orçamento e projeção pública
build/                 construtores do produto, dos guias e da composição
site/                  apresentação institucional e navegação dos guias
docs/
  tecnica/             arquitetura, contratos, operação e manutenção
  uso/                 abrir links, cadastrar, alterar e remover
_i.rcf/                fontes normativas
_i.acervo/             raiz exclusiva dos cadastros manuais e distribuídos da demo
prototipos/interfaces/ fontes visuais, compilador e 404 autocontida de avaliação
testes/                verificações por domínio e fixtures controladas
dist/
  produto/             artefatos compilados do resolvedor
  site/                site e guias gerados, publicáveis separadamente
  pages/               composição da demo com cadastros, shards, site e guias
```

O banco é uma parte lógica própria com duas fontes de dados e um canal de gestão. O build entrega ao redirecionador apenas a projeção pública. Identidade, autorização, histórico e alocação ficam na gestão. A configuração central fornece ao build a mesma revisão de caminhos, perfis e dicionários usada na validação. O redirecionador recebe embutida a projeção necessária no navegador. Nenhuma página do site, serviço de gestão, fonte de documentação ou ferramenta de build é dependência de execução do produto extraído.

Os Markdown em `_i.caminus/docs/uso/`, `_i.caminus/docs/tecnica/` e `_i.rcf/` são as fontes editoriais. O build do site renderiza e escapa o conteúdo, valida links e gera a navegação. A página institucional referencia as normas e guias gerados sem manter cópias editáveis. Conferir a independência servindo somente `_i.caminus/dist/produto/` com sua base e serviço de 404, e depois repetir a mesma resolução no artefato composto. Comparar os arquivos de runtime das duas entregas e procurar colisões com a montagem do site.

## Configuração centralizada

Manter em `_i.caminus/config/` uma fonte de verdade versionada e validada por esquema. Todos os namespaces, alfabetos e conjuntos de caracteres e caminhos canônicos internos DEVEM ser personalizáveis em um único ponto de configuração. A troca de um valor suportado pelo contrato exige editar somente essa configuração e executar o build ou a migração aplicável. O código, os workflows e o RCF aplicam regras gerais. Os valores mostrados no RCF descrevem o perfil de referência e servem como exemplos.

| Área | Valores configuráveis |
| --- | --- |
| Implantação e namespaces | Base de implantação, aliases, prefixos de modalidade e versão, reservas e montagem opcional do site. A configuração de produção deve montar os códigos em `/` do domínio, com correspondência física direta para a modalidade manual. |
| Caracteres e perfis | Conjuntos e posição de caracteres por modalidade, alfabeto ordenado de dígitos, conjuntos para representar buckets, distinção de caixa, normalização, limites de tamanho e profundidade, versões, alocação e parâmetros de particionamento. |
| Caminhos canônicos internos | Raízes e modelos dos caminhos de fonte e publicação, nomes e extensões dos arquivos de dados, caminhos de metadados e índices administrativos, entradas de build e destinos de artefatos. |
| Operação | Orçamentos, referência de publicação, vocabulário de Issues e chaves booleanas independentes `allowDestinationChanges` e `allowRemovals`, inicialmente desabilitadas. Permissões e proteção das referências são consultadas no próprio GitHub. |

Os nomes de entrada que a plataforma exige, como `404.html` no artefato do GitHub Pages e `.github/workflows/` no repositório, são contratos externos. Os caminhos internos das fontes e a montagem do artefato para esses pontos de entrada continuam configuráveis.

Gestão, build, validação e geração de guias consultam a mesma revisão de configuração pelo mesmo esquema. O build embute apenas a projeção pública necessária ao resolvedor. Nenhum valor de rota configurável deve reaparecer como constante ou fallback independente. Rejeitar configuração ausente, inválida ou incompatível antes de cadastrar ou publicar, inclusive ambiguidades entre perfis, colisões de caminho e incompatibilidade com códigos emitidos. Aplicar a [compatibilidade de layouts e perfis](../arquitetura/rotas.md#derivação-e-escala-dos-shards) quando a mudança afetar dados ou URLs publicados. Guardar segredos apenas nos mecanismos próprios do GitHub.

## Build reproduzível

Usar Node.js 24 ou superior, TypeScript, SCSS e HTML como fontes, e JavaScript/HTML no navegador. Fixar versão de Node e dependências no CI e manter lockfile. O alvo do código gerado é a edição anual de ECMAScript de três anos antes do ano de referência declarado na configuração, por exemplo ES2023 para referência de 2026. Atualizar esse alvo de forma explícita, rodando novamente a matriz de compatibilidade. O alvo de sintaxe não garante disponibilidade de APIs de navegador. Verificar as APIs usadas pelo resolvedor em navegadores suportados e documentar o requisito de suporte. [Ciclo de versões do Node.js](https://nodejs.org/en/about/previous-releases) · [Alvo de sintaxe do esbuild](https://esbuild.github.io/api/#target)

O comando manual `npm run build` DEVE gerar e validar o produto, incluindo o `404.html`. A geração de documentação e site deve ter comando independente, com um passo de composição explícita se os dois artefatos forem publicados juntos. Usar ferramentas pequenas de compilação, empacotamento e minificação como opção inicial. Vite é justificável se integração de assets e desenvolvimento local simplificarem o build sem criar dependências externas no bundle final. Jekyll pode ser útil para o site de documentação quando for executado explicitamente em Actions. A montagem da demo no Pages deve preservar as raízes de dados configuradas, mesmo quando seus nomes coincidirem com filtros de uma ferramenta.

Compilar e minificar HTML, CSS e JavaScript de forma compatível com o [resolvedor](../arquitetura/resolvedor.md). O pipeline DEVE validar sintaxe, HTML estrutural, continuidade do marcador 404, isolamento do fragmento `noscript`, tamanho e ausência de recursos externos. Tratar sequências que possam encerrar tags inline pelo escape apropriado ao contexto. As entradas do build do produto incluem fontes, fragmentos, assets, scripts, configuração, workflows e dependências relevantes. A montagem da demo lê também as fontes versionadas do acervo. CI e comando manual devem usar os mesmos construtores. Preferir disparar o build do artefato inteiro a cada revisão do branch publicado para evitar filtros incompletos. O resultado DEVE identificar a revisão e ser reconstruído em diretório limpo, sem reutilizar saídas de outro commit.

### Entradas operacionais obrigatórias na primeira versão

`dev-live` deve oferecer prévia local da revisão em trabalho, com a mesma configuração do produto, URI manual, 404 e leitura dos dados de ambas as modalidades. O aceite exige abrir as rotas e observar as respostas. A simples saída zero ou `DEV_LIVE_NAO_APLICAVEL` não atende a essa obrigação.

`publish` deve ser uma entrada local autenticada para disparar o workflow autorizado do Pages e acompanhar o resultado para a revisão solicitada. Identificar execução, SHA do artefato e conclusão ou falha no host. Receber o identificador de despacho significa que o pedido foi encaminhado. A publicação material exige a confirmação prevista abaixo. A entrega continua por Actions.

## Artefatos e publicação no Pages

O pacote instalável DEVE funcionar em um repositório externo e conter exatamente os seguintes arquivos.

| Caminho instalado | Função |
| --- | --- |
| `404.html` e `index.html` | Resolvedor autocontido e entrada estática mínima do domínio. |
| `.github/workflows/caminus.yml` e `.github/ISSUE_TEMPLATE/caminus.md` | Workflow da instalação e formulário de solicitação de links em Issues. |
| `_i.actions/caminus.mjs` e `_i.actions/politica.json` | Executável de gestão para Node.js 24, com suas dependências de aplicação incorporadas, e política inicial da instalação. |

O empacotador DEVE selecionar esses arquivos explicitamente, transformar a fonte TypeScript da gestão em um executável independente e funcionar mesmo sem o acervo da demo. O workflow de release DEVE conferir a lista exata no tar e validar a montagem do Pages a partir do pacote extraído fora do checkout. O estágio público contém os HTMLs e a projeção dos cadastros daquela instalação. O workflow, a CLI, a política e os metadados administrativos pertencem ao repositório de gestão e DEVEM permanecer fora da árvore servida pelo Pages.

Os arquivos-fonte exportados pelo Git também excluem a raiz do acervo por meio de `export-ignore`. Ao mudar essa raiz, atualizar o atributo e verificar o arquivo exportado. A montagem do Pages DEVE incluir a projeção dos dados persistentes, com as pastas manuais nos caminhos dos códigos e os shards sob a raiz pública configurada. A raiz-fonte dos cadastros continua configurável. O build deve preservar o formato escolhido para cada cadastro manual, excluir arquivos alheios da publicação e conferir novamente as ocupações de primeiro nível na árvore final, inclusive na composição com o site. Na composição do Pages, somente o índice mínimo do estágio é substituído por uma página institucional em `/index.html`. Os guias, imagens, estilos e scripts institucionais ficam na montagem reservada. A raiz pode abrir qualquer código cadastrado diretamente; a apresentação não cria código ou prefixo de demonstração. O release DEVE conter o índice mínimo do produto e excluir a apresentação e seus recursos. Sua remoção mantém o resolvedor e os dados utilizáveis. Para publicar o produto em outro host, manter a correspondência desde `/`, os dados na mesma origem e o serviço de 404 compatível com as rotas.

O Pages DEVE ter GitHub Actions como fonte. O workflow gera e verifica a árvore pública por lista de inclusão, carrega o artefato e publica pelo fluxo de deploy do Pages. Usar `actions/configure-pages`, `actions/upload-pages-artifact` e `actions/deploy-pages` ou interfaces equivalentes do Pages com revisão controlada. Nunca enviar a raiz do checkout. Licença e links públicos podem integrar o site institucional sem expor fontes, protótipos, ferramentas, metadados de gestão ou índices reversos. A inspeção do tar deve provar que todas as raízes configuradas e os arquivos ocultos necessários estão presentes. Domínio personalizado, quando usado, é configuração do Pages. [Publicação por workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Fonte de publicação e domínio](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Usar ambiente de deploy protegido `github-pages` com publicação restrita ao branch autorizado. Conceder `pages: write` e `id-token: write` somente ao job de deploy. PRs podem validar o produto e as colisões, com acesso de leitura e sem permissão de deploy. A revisão aprovada no repositório e o artefato publicado devem corresponder. Serializar deploys. Se uma revisão ficar obsoleta antes da publicação, reconstruir a revisão corrente em uma nova execução autorizada. Reconciliar a última revisão aceita com a publicada para recuperar atraso, cancelamento ou falha.

Uma alteração aceita pela automação de Issues deve acionar o mesmo pipeline. Commits com `GITHUB_TOKEN` não iniciam automaticamente um novo workflow disparado por `push`. Disparar explicitamente `workflow_dispatch` com credencial mínima e revisão esperada validada no destino, ou chamar o _i.caminus/build/deploy reutilizável no mesmo fluxo autorizado. O caminho adotado precisa respeitar a proteção de branch e deixar rastro da revisão. Um workflow de recuperação deve poder reenviar a revisão sem reaplicar operações às URLs. [Eventos iniciados com GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Documentação do produto

- A documentação técnica cobre arquitetura, estrutura, dados, algoritmos, canonização, configuração, interfaces, scripts, workflows, build e manutenção. Usar JSDoc/TypeDoc nos pontos públicos do TypeScript e nas regras críticas, registrando parâmetros, resultados, erros e invariantes onde aplicável.
- A documentação de uso ensina, em linguagem acessível, a abrir a URL curta, incluir e consultar cadastros e encaminhar pedidos de alteração ou remoção. Explica quem pode agir em cada modalidade, como as opções de gestão afetam o pedido e o que fazer quando há uma falha. A consulta inversa deve apontar para a ferramenta administrativa ou revisão dos dados pelo canal autorizado e nunca requer download automático do índice pelo resolvedor.
- O `README.md` principal deve resumir finalidade, funcionamento, requisitos, instruções essenciais, licença e autoria de **JeanCarloEM**. Linkar guia de uso, referência técnica, RCF e suas normas, licença, repositório e releases. Incluir versão, testes e build apenas com indicadores atuais verificáveis, usando badges se acrescentarem informação. [Autor](https://www.jeancarloem.com) · [Repositório](https://github.com/JeanCarloEM/to.jcem) · [Releases](https://github.com/JeanCarloEM/to.jcem/releases) · [Licença](../../LICENSE.md)
- A página pública apresenta o produto, especificações e guias em layout responsivo, discreto e navegável por teclado. Gerar a documentação a partir dos Markdown canônicos em build, validando referências e escapando conteúdo renderizado. Incluir links para autor, repositório, licença e releases. Publicar exclusivamente por Actions com artefato independente ou composição opcional.
