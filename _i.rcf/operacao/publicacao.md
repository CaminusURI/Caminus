# Build, publicação e documentação

## Estrutura do projeto

A estrutura abaixo define fronteiras. Os nomes de fontes e artefatos são referências para a implementação, respeitando os pontos de entrada fixos, os [caminhos públicos](../arquitetura/rotas.md) e os diretórios exigidos pelo GitHub.

| Repositório | Autoridade e saídas |
| --- | --- |
| [CaminusURI/Caminus](https://github.com/CaminusURI/Caminus) | Produto TypeScript e SCSS, fontes editáveis `404.model.html` e `noscript.html`, compiladores, perfis, gestão instalável, guias e RCF. Entrega o ZIP do produto e o ZIP documental da mesma revisão. |
| [CaminusURI/institucional](https://github.com/CaminusURI/institucional) | Serve `caminus.jcem.pro`. A página institucional DEVE ter uma única entrada **Documentação** para o portal dos guias técnicos e de uso. Um único botão de download DEVE abrir a [página oficial de releases](https://github.com/CaminusURI/Caminus/releases). O catálogo, o histórico de releases e o destaque da versão estável pertencem ao GitHub. O portal oferece um seletor acessível de até dez versões documentais distintas, contando `main` quando usada como fallback. |
| [CaminusURI/demo](https://github.com/CaminusURI/demo) | Detém o acervo persistente da demonstração e publica os códigos desde a raiz de `d.caminus.jcem.pro`. Obtém o produto do release e o perfil e construtores de sua revisão. |
| [CaminusURI/tests](https://github.com/CaminusURI/tests) | Detém a suíte, fixtures, ensaios e workflows de verificação. Testa uma revisão identificada do upstream e publica resultados em `t.caminus.jcem.pro`. |

O repositório principal DEVE manter a implementação sob `_i.caminus/`, a normatização sob `_i.rcf/`, os guias canônicos em `_i.caminus/docs/` e as entradas fixas do checkout autorizadas pela configuração de estrutura. O template de Issue, a política inicial e o workflow que serão entregues à instalação ficam em `_i.caminus/gestao/distribuicao/` até o empacotamento. O produto, os pacotes e seus namespaces DEVEM permanecer independentes dos cadastros efetivos, dos assets institucionais e da infraestrutura dos testes.

Na demo, as fontes versionadas são `_i.acervo/manual/` e `_i.acervo/banco/registros.json`. Em uma instalação do release, cada diretório manual ocupa o caminho de seu código desde a raiz de publicação e o diário administrativo pertence ao repositório instalado. O build deve usar as mesmas regras de canonização, gramática, unicidade e particionamento que o resolvedor da revisão selecionada.

O banco é uma parte lógica própria com duas fontes de dados e um canal de gestão. O build entrega ao redirecionador apenas a projeção pública. Identidade, autorização, histórico e alocação ficam na gestão. A configuração central fornece ao build a mesma revisão de caminhos, perfis e dicionários usada na validação. O redirecionador recebe embutida a projeção necessária no navegador. Nenhuma página do site, serviço de gestão, fonte de documentação ou ferramenta de build é dependência de execução do produto extraído.

Os Markdown em `_i.caminus/docs/`, `_i.rcf/` e `RCF.md` são fontes editoriais canônicas. A versão do release e o commit estabelecem a proveniência. O portal DEVE renderizar o conteúdo por versão, escapar entradas, conferir links e âncoras e indicar releases históricos sem pacote documental. Os componentes de interface e navegação do portal pertencem ao seu repositório.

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

O comando manual `npm run build` DEVE gerar e validar o produto, incluindo o `404.html`. A preparação dos ZIPs deve usar um checkout limpo do SHA selecionado. O build e o deploy dos sites pertencem aos consumidores respectivos. Usar ferramentas pequenas de compilação, empacotamento e minificação como opção inicial. Vite é justificável se integração de assets e desenvolvimento local simplificarem o build sem criar dependências externas no bundle final. Jekyll pode ser útil para o site de documentação quando for executado explicitamente em Actions. A montagem da demo no Pages deve preservar as raízes de dados configuradas, mesmo quando seus nomes coincidirem com filtros de uma ferramenta.

Compilar e minificar HTML, CSS e JavaScript de forma compatível com o [resolvedor](../arquitetura/resolvedor.md). O pipeline DEVE validar sintaxe, HTML estrutural, continuidade do marcador 404, isolamento do fragmento `noscript`, tamanho e ausência de recursos externos. Tratar sequências que possam encerrar tags inline pelo escape apropriado ao contexto. As entradas do build do produto incluem fontes, fragmentos, assets, scripts, configuração, workflows e dependências relevantes. A montagem no repositório da demo lê também as fontes versionadas do seu acervo. A suíte do repositório de testes e o comando local devem usar os mesmos construtores do produto e registrar a revisão examinada. O resultado DEVE identificar a revisão e ser reconstruído em diretório limpo, sem reutilizar saídas de outro commit.

### Entradas operacionais obrigatórias na primeira versão

`dev-live` deve oferecer prévia local da revisão em trabalho, com a mesma configuração do produto, URI manual, 404 e leitura dos dados de ambas as modalidades. O aceite exige abrir as rotas e observar as respostas. A simples saída zero ou `DEV_LIVE_NAO_APLICAVEL` não atende a essa obrigação.

A preparação e a publicação de releases do principal devem ser operações locais distintas e autenticadas quando interagem com o GitHub. A publicação de uma instalação ou de um consumidor no Pages cabe ao workflow do repositório que servirá aqueles arquivos. O mantenedor pode disparar e acompanhar a execução pela CLI autenticada. Registrar execução, SHA do artefato e confirmação no host. Um identificador de despacho isolado só confirma o encaminhamento do pedido.

## Artefatos e publicação no Pages

O pacote instalável DEVE funcionar em um repositório externo e conter exatamente os seguintes arquivos.

| Caminho instalado | Função |
| --- | --- |
| `404.html` e `index.html` | Resolvedor autocontido e entrada estática mínima do domínio. |
| `.github/workflows/caminus.yml` e `.github/ISSUE_TEMPLATE/caminus.md` | Workflow da instalação e formulário de solicitação de links em Issues. |
| `_i.actions/caminus.mjs` e `_i.actions/politica.json` | Executável de gestão para Node.js 24, com suas dependências de aplicação incorporadas, e política inicial da instalação. |

O empacotador DEVE gerar `caminus-X.Y.Z.zip` pela lista explícita acima, transformar a fonte TypeScript da gestão em executável independente e dispensar o acervo da demo. O segundo arquivo, `caminus-docs-X.Y.Z.zip`, DEVE conter `VERSION` com a versão do pacote, `README.md`, `LICENSE.md`, `RCF.md` e as árvores Markdown de `_i.rcf/` e `_i.caminus/docs/` no mesmo SHA. Ambos devem preservar exatamente os membros previstos. Conferir os SHA-256, instalar o produto extraído fora do checkout e verificar a montagem da documentação isolada antes de aceitar a entrega. O processo de release local deve reconstruir os pacotes da revisão autorizada, compará-los com os arquivos preparados e verificar seus digests no GitHub antes de tornar o rascunho público. Preservar tags e arquivos de distribuição históricos.

A montagem do Pages DEVE incluir somente os HTMLs e a projeção dos cadastros daquela instalação, com pastas manuais nos caminhos dos códigos e shards sob a raiz pública configurada. O workflow, a CLI, a política e os metadados administrativos integram o repositório de gestão e DEVEM permanecer fora da árvore pública. O build deve preservar o formato escolhido para cada cadastro manual e conferir as ocupações de primeiro nível. O portal institucional tem seu próprio domínio, assets e índice. Na demonstração, os códigos começam desde a raiz, sem prefixo artificial. Para publicar o produto em outro host, conservar a correspondência das rotas, a mesma origem de dados e o serviço de 404 compatível.

O Pages DEVE ter GitHub Actions como fonte. O workflow gera e verifica a árvore pública por lista de inclusão, carrega o artefato e publica pelo fluxo de deploy do Pages. Usar `actions/configure-pages`, `actions/upload-pages-artifact` e `actions/deploy-pages` ou interfaces equivalentes do Pages com revisão controlada. Nunca enviar a raiz do checkout. Licença e links públicos podem integrar o site institucional sem expor fontes, protótipos, ferramentas, metadados de gestão ou índices reversos. A inspeção do tar deve provar que todas as raízes configuradas e os arquivos ocultos necessários estão presentes. Domínio personalizado, quando usado, é configuração do Pages. [Publicação por workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Fonte de publicação e domínio](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Usar ambiente de deploy protegido `github-pages` com publicação restrita ao branch autorizado. Conceder `pages: write` e `id-token: write` somente ao job de deploy. PRs podem validar o produto e as colisões, com acesso de leitura e sem permissão de deploy. A revisão aprovada no repositório e o artefato publicado devem corresponder. Serializar deploys. Se uma revisão ficar obsoleta antes da publicação, reconstruir a revisão corrente em uma nova execução autorizada. Reconciliar a última revisão aceita com a publicada para recuperar atraso, cancelamento ou falha.

Uma alteração aceita pela automação de Issues deve acionar o mesmo pipeline. Commits com `GITHUB_TOKEN` não iniciam automaticamente um novo workflow disparado por `push`. Disparar explicitamente `workflow_dispatch` com credencial mínima e revisão esperada validada no destino, ou chamar o build/deploy reutilizável no mesmo fluxo autorizado. O caminho adotado precisa respeitar a proteção de branch e deixar rastro da revisão. Um workflow de recuperação deve poder reenviar a revisão sem reaplicar operações às URLs. [Eventos iniciados com GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Documentação do produto

- A documentação técnica cobre arquitetura, estrutura, dados, algoritmos, canonização, configuração, interfaces, scripts, workflows, build e manutenção. Usar JSDoc/TypeDoc nos pontos públicos do TypeScript e nas regras críticas, registrando parâmetros, resultados, erros e invariantes onde aplicável.
- A documentação de uso ensina, em linguagem acessível, a abrir a URL curta, incluir e consultar cadastros e encaminhar pedidos de alteração ou remoção. Explica quem pode agir em cada modalidade, como as opções de gestão afetam o pedido e o que fazer quando há uma falha. A consulta inversa deve apontar para a ferramenta administrativa ou revisão dos dados pelo canal autorizado e nunca requer download automático do índice pelo resolvedor.
- O `README.md` principal deve resumir finalidade, funcionamento, requisitos, instruções essenciais, licença e autoria de **JeanCarloEM**. Linkar guia de uso, referência técnica, RCF e suas normas, licença, repositório e releases. Incluir versão, testes e build apenas com indicadores atuais verificáveis, usando badges se acrescentarem informação. [Autor](https://www.jeancarloem.com) · [Repositório](https://github.com/CaminusURI/Caminus) · [Releases](https://github.com/CaminusURI/Caminus/releases) · [Licença](../../LICENSE.md)
- A página pública apresenta o produto, especificações e guias em layout responsivo, discreto e navegável por teclado. Gerar a documentação a partir dos Markdown canônicos em build, validando referências e escapando conteúdo renderizado. Incluir links para autor, repositório, licença e releases. O repositório institucional publica seu próprio artefato por Actions, com o selecionador de versões e os links da demonstração e dos relatórios de teste.
