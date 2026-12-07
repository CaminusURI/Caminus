# Build, publicação e documentação

## Estrutura do projeto

A estrutura abaixo define fronteiras. Os nomes de fontes e artefatos são referências para a implementação, respeitando os pontos de entrada fixos, os [caminhos públicos](../arquitetura/rotas.md) e os diretórios exigidos pelo GitHub.

| Área | Organização | Responsabilidade |
| --- | --- | --- |
| Produto | `produto/src/`, `produto/dados/manual/`, `produto/dados/banco/` | HTML, TypeScript, SCSS, fragmento e invólucro de prévia do `noscript`, diretórios manuais reais e shards. O diretório manual fonte usa a estrutura relativa de segmentos e o nome de arquivo configurado. |
| Gestão | `gestao/` e `.github/ISSUE_TEMPLATE/` | Comandos de cadastro, consulta reversa, metadados administrativos, registro de idempotência e formulário de Issue. |
| Build | `build/`, `config/`, `package.json` e lockfile | Construtores, configuração compartilhada, manifesto de entradas e comandos npm. |
| Automações | `.github/workflows/` | Validação, gestão de Issues, reconciliação e entrega de Pages. |
| Documentação e página | `RCF.md`, `_RCF/`, `docs/tecnica/`, `docs/uso/`, `site/` | Normas, guias e fontes da página do produto. |
| Suporte | `prototipos/` e `testes/` | Referências históricas, fixtures e testes por domínio. |
| Saídas geradas | `dist/produto/`, `dist/site/` e, quando composto, `dist/pages/` | Artefatos imutáveis por revisão, montados a partir de uma lista explícita de arquivos. |

## Configuração centralizada

Manter em `config/` uma fonte de verdade versionada e validada por esquema. Todos os namespaces, alfabetos e conjuntos de caracteres e caminhos canônicos internos DEVEM ser personalizáveis em um único ponto de configuração. A troca de um valor suportado pelo contrato exige editar somente essa configuração e executar o build ou a migração aplicável. O código, os workflows e o RCF aplicam regras gerais. Os valores mostrados no RCF descrevem o perfil de referência e servem como exemplos.

| Área | Valores configuráveis |
| --- | --- |
| Implantação e namespaces | Base pública, aliases, prefixos de modalidade e versão, reservas de caminhos e prefixos internos e montagem opcional do site. |
| Caracteres e perfis | Conjuntos e posição de caracteres por modalidade, alfabeto ordenado de dígitos, conjuntos para representar buckets, distinção de caixa, normalização, limites de tamanho e profundidade, versões, alocação e parâmetros de particionamento. |
| Caminhos canônicos internos | Raízes e modelos dos caminhos de fonte e publicação, nomes e extensões dos arquivos de dados, caminhos de metadados e índices administrativos, entradas de build e destinos de artefatos. |
| Operação | Orçamentos, referência de publicação, vocabulário de Issues e chaves booleanas independentes `allowDestinationChanges` e `allowRemovals`, inicialmente desabilitadas. Permissões e proteção das referências são consultadas no próprio GitHub. |

Os nomes de entrada que a plataforma exige, como `404.html` no artefato do GitHub Pages e `.github/workflows/` no repositório, são contratos externos. Os caminhos internos das fontes e a montagem do artefato para esses pontos de entrada continuam configuráveis.

Gestão, build, validação e geração de guias consultam a mesma revisão de configuração pelo mesmo esquema. O build embute apenas a projeção pública necessária ao resolvedor. Nenhum valor de rota configurável deve reaparecer como constante ou fallback independente. Rejeitar configuração ausente, inválida ou incompatível antes de cadastrar ou publicar, inclusive ambiguidades entre perfis, colisões de caminho e incompatibilidade com códigos emitidos. Aplicar a [compatibilidade de layouts e perfis](../arquitetura/rotas.md#derivação-e-escala-dos-shards) quando a mudança afetar dados ou URLs publicados. Guardar segredos apenas nos mecanismos próprios do GitHub.

## Build reproduzível

Usar Node.js 24 ou superior, TypeScript, SCSS e HTML como fontes, e JavaScript/HTML no navegador. Fixar versão de Node e dependências no CI e manter lockfile. O alvo do código gerado é a edição anual de ECMAScript de três anos antes do ano de referência declarado na configuração, por exemplo ES2023 para referência de 2026. Atualizar esse alvo de forma explícita, rodando novamente a matriz de compatibilidade. O alvo de sintaxe não garante disponibilidade de APIs de navegador. Verificar as APIs usadas pelo resolvedor em navegadores suportados e documentar o requisito de suporte. [Ciclo de versões do Node.js](https://nodejs.org/en/about/previous-releases) · [Alvo de sintaxe do esbuild](https://esbuild.github.io/api/#target)

O comando manual `npm run build` DEVE gerar e validar o produto, incluindo o `404.html`. A geração de documentação e site deve ter comando independente, com um passo de composição explícita se os dois artefatos forem publicados juntos. Usar ferramentas pequenas de compilação, empacotamento e minificação como opção inicial. Vite é justificável se integração de assets e desenvolvimento local simplificarem o build sem criar dependências externas no bundle final. Jekyll pode ser útil para o site de documentação quando for executado explicitamente em Actions. A montagem do artefato do produto deve preservar as raízes de dados configuradas, mesmo quando seus nomes coincidirem com filtros de uma ferramenta.

Compilar e minificar HTML, CSS e JavaScript de forma compatível com o [resolvedor](../arquitetura/resolvedor.md). O pipeline DEVE validar sintaxe, HTML estrutural, continuidade do marcador 404, isolamento do fragmento `noscript`, tamanho e ausência de recursos externos. Tratar sequências que possam encerrar tags inline pelo escape apropriado ao contexto. As entradas do build do produto incluem fontes, fragmentos, assets, dados, scripts, configuração, workflows e dependências relevantes. CI e comando manual devem usar os mesmos construtores. Preferir disparar o build do artefato inteiro a cada revisão do branch publicado para evitar filtros incompletos. O resultado DEVE identificar a revisão e ser reconstruído em diretório limpo, sem reutilizar saídas de outro commit.

## Artefatos e publicação no Pages

O artefato do produto deve funcionar sozinho. No Pages, inclui `404.html`, uma entrada estática mínima `index.html` e exclusivamente as raízes de dados públicas necessárias. O site institucional e a documentação podem ir em outro host ou no caminho de montagem configurado para a composição. Sua remoção mantém o resolvedor e os dados utilizáveis. Para hospedar o produto noutro contexto, configurar a base e o serviço de 404 mantendo a URL solicitada, publicar os dados estáticos na mesma origem e validar a resolução.

O Pages DEVE ter GitHub Actions como fonte. O workflow gera e verifica a árvore pública por lista de inclusão, carrega o artefato e publica pelo fluxo de deploy do Pages. Usar `actions/configure-pages`, `actions/upload-pages-artifact` e `actions/deploy-pages` ou interfaces equivalentes do Pages com revisão controlada. Nunca enviar a raiz do checkout. Licença e links públicos podem integrar o site institucional sem expor fontes, protótipos, ferramentas, metadados de gestão ou índices reversos. A inspeção do tar deve provar que todas as raízes configuradas e os arquivos ocultos necessários estão presentes. Domínio personalizado, quando usado, é configuração do Pages. [Publicação por workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Fonte de publicação e domínio](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Usar ambiente de deploy protegido `github-pages` com publicação restrita ao branch autorizado. Conceder `pages: write` e `id-token: write` somente ao job de deploy. PRs podem validar o produto e as colisões, com acesso de leitura e sem permissão de deploy. A revisão aprovada no repositório e o artefato publicado devem corresponder. Serializar deploys. Se uma revisão ficar obsoleta antes da publicação, reconstruir a revisão corrente em uma nova execução autorizada. Reconciliar a última revisão aceita com a publicada para recuperar atraso, cancelamento ou falha.

Uma alteração aceita pela automação de Issues deve acionar o mesmo pipeline. Commits com `GITHUB_TOKEN` não iniciam automaticamente um novo workflow disparado por `push`. Disparar explicitamente `workflow_dispatch` com credencial mínima e revisão esperada validada no destino, ou chamar o build/deploy reutilizável no mesmo fluxo autorizado. O caminho adotado precisa respeitar a proteção de branch e deixar rastro da revisão. Um workflow de recuperação deve poder reenviar a revisão sem reaplicar operações às URLs. [Eventos iniciados com GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Documentação do produto

- A documentação técnica cobre arquitetura, estrutura, dados, algoritmos, canonização, configuração, interfaces, scripts, workflows, build e manutenção. Usar JSDoc/TypeDoc nos pontos públicos do TypeScript e nas regras críticas, registrando parâmetros, resultados, erros e invariantes onde aplicável.
- A documentação de uso ensina, em linguagem acessível, a abrir a URL curta, incluir e consultar cadastros e encaminhar pedidos de alteração ou remoção. Explica quem pode agir em cada modalidade, como as opções de gestão afetam o pedido e o que fazer quando há uma falha. A consulta inversa deve apontar para a ferramenta administrativa ou revisão dos dados pelo canal autorizado e nunca requer download automático do índice pelo resolvedor.
- O `README.md` principal deve resumir finalidade, funcionamento, requisitos, instruções essenciais, licença e autoria de **JeanCarloEM**. Linkar guia de uso, referência técnica, RCF e suas normas, licença, repositório e releases. Incluir versão, testes e build apenas com indicadores atuais verificáveis, usando badges se acrescentarem informação. [Autor](https://www.jeancarloem.com) · [Repositório](https://github.com/JeanCarloEM/to.jcem) · [Releases](https://github.com/JeanCarloEM/to.jcem/releases) · [Licença](../../LICENSE)
- A página pública apresenta o produto, especificações e guias em layout responsivo, discreto e navegável por teclado. Gerar a documentação a partir dos Markdown canônicos em build, validando referências e escapando conteúdo renderizado. Incluir links para autor, repositório, licença e releases. Publicar exclusivamente por Actions com artefato independente ou composição opcional.
