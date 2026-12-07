# Gestão de cadastros

## Canais e estado

Somente mantenedores podem criar, alterar ou remover [cadastros manuais por diretórios e JSON](../arquitetura/rotas.md), sempre por commit identificado como realizado por mantenedor. Uma Issue, um commit de terceiro ou a aprovação isolada de um PR de terceiro não autoriza a mutação manual. A inclusão exige código e destino. A mudança preserva o código e atualiza sua URL. A remoção exclui o JSON do código e preserva subdiretórios com outros cadastros. O build DEVE aplicar as mesmas validações de rota, [dados e unicidade](../arquitetura/dados.md) usadas pelo canal automatizado.

GitHub Issues é o canal preferencial do banco distribuído. A automação cria códigos pela [política de alocação](../arquitetura/rotas.md#perfil-inicial-de-códigos) e modifica apenas registros do banco. Se a consulta administrativa encontrar um cadastro manual, a resposta aponta para a edição por Git. Busca inversa, detecção de colisões e integridade abrangem as duas modalidades.

No banco, os metadados administrativos DEVEM registrar repositório, número e ID da Issue de criação aceita, o ID numérico de quem abriu essa Issue, o estado e a revisão da última alteração. A pessoa titular é quem abriu a Issue que efetivamente criou o registro. A titularidade é gravada de forma verificável no mesmo estado do cadastro. Abrir uma nova Issue ou editar a Issue de criação não transfere titularidade. Se um registro do banco tiver sido importado sem essa prova, só mantenedores podem alterá-lo ou removê-lo. Cadastros manuais seguem a autorização de mantenedor por commit, independentemente de quem fez o cadastro original.

## Entrada flexível e determinística

O template de Issue oferece campos e exemplos em linguagem comum. A automação deve aceitar as mesmas informações em texto livre, em ordem variável. Ler como dados o título e o corpo do evento ou da revisão confirmada pela API. Estas solicitações ilustram as três operações.

- “Encurte https://example.org/guia.”
- “Troque o destino do código `~7k` para https://example.org/guia-novo.”
- “Remova o código `~7k`.” O código também pode ser selecionado explicitamente pelo destino atual para consulta inversa.

Manter um vocabulário versionado de operações e rótulos de campos, com sinônimos e formas sem acento para as palavras de comando. O parser DEVE identificar uma única intenção afirmativa e a associação de cada valor com seu campo, preservando o texto de URLs e códigos. Uma correção limitada de grafia pode ser feita apenas no vocabulário de comandos, quando houver correspondência única pelo limite fixado no parser e a estrutura confirmar a mesma intenção. Não corrigir automaticamente valores nem inferir mutação a partir de trecho citado, negação ou exemplo.

| Intenção | Dados indispensáveis |
| --- | --- |
| Incluir | Um destino. O perfil inicial emite o código automaticamente. |
| Alterar destino | Um seletor inequívoco (código ou destino atual identificado como tal) e o novo destino. |
| Remover | Um seletor inequívoco. Uma URL fornecida como seletor precisa estar identificada como o destino atual. |

Aceitar pontuação, Markdown e variações de redação quando os limites dos valores forem inequívocos. URL com pontuação potencialmente parte do destino exige delimitador claro ou esclarecimento. Diante de operação negada ou múltipla, seletor ambíguo, valor em falta, conflito entre valores ou solicitação fora da política, não modificar os dados. Informar o campo em dúvida e solicitar uma correção específica. Por padrão, a retomada usa edição da Issue pelo interessado autorizado ou uma nova solicitação autenticada. Comentários devem ser tratados apenas como dados e só são comandos quando o fluxo e a identidade do autor do comentário estiverem explicitamente validados.

## Autorização e configuração

- **Inclusão.** No banco, qualquer pessoa que possa abrir Issue no repositório pode obter um código novo após validação automática, sem aprovação prévia de mantenedor. Uma inclusão cujos dados foram corrigidos por outra pessoa precisa de confirmação de quem abriu a Issue para ser aplicada em seu nome. No canal manual, exigir commit de mantenedor e aplicar as regras de branch e integridade.
- **Alteração.** Exigir `allowDestinationChanges` habilitado. No banco, exigir a pessoa titular do cadastro ou mantenedor como solicitante. No canal manual, exigir commit de mantenedor. O estado administrativo deve impedir que apagar e recadastrar o mesmo código com outro destino contorne as regras de alteração, mesmo em revisões distintas.
- **Remoção.** Exigir `allowRemovals` habilitado e a mesma autorização da alteração para cada canal. A proteção contra reaplicação deve impedir que um pedido antigo remova uma revisão posterior do registro. Cada sinalizador governa sua operação de forma independente de inclusões e do outro sinalizador.

Vincular a solicitação à identidade autenticada de quem praticou o evento e ao autor do conteúdo efetivamente aplicado, conferindo IDs e revisão por dados do GitHub. Distinguir o autor da Issue do autor de uma edição, comentário, rótulo ou reexecução. O editor de uma revisão material precisa estar autorizado ou a nova revisão precisa de confirmação autenticada. Uma reexecução preserva a identidade da solicitação original. Na primeira versão, mantenedor é quem possui papel efetivo `maintain` ou `admin` no repositório. Comparar o ID e verificar `role_name` na API, pois o campo legado `permission` retorna `write` também para `maintain`. Validar o ramo pelas proteções efetivas. Usar exclusivamente provas verificáveis do GitHub para identidade e permissão. Se faltar comprovação, manter a Issue aberta sem mutação. [Permissões efetivas de colaboradores](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user) · [Eventos de Issues](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#issues)

Para a modalidade manual, validar a alteração efetiva dos dados no branch de publicação e a identidade do mantenedor que realizou o commit, por evidência verificável do GitHub vinculada ao SHA ou por assinatura verificada ligada à conta. Atestar a atuação do mantenedor também quando ele aplica um patch por um novo commit próprio. Se a prova da identidade ou o papel efetivo não forem confirmados, o estado proposto não deve ser aceito para publicação.

## Transação, concorrência e recuperação

1. Identificar a operação pelo repositório, Issue e revisão confirmada da solicitação. Persistir uma chave de idempotência e a revisão observada do registro quando aplicável. Revalidar revisão, política, autorização, unicidade e precondições contra a revisão corrente antes da gravação. Reexecução de uma operação já confirmada retoma o acompanhamento sem gerar outro código ou reaplicar os dados.
2. Preparar um único estado versionado contendo mudança de dados, metadados de titularidade e de operação, e índice persistido se adotado. Validar a base completa. Gravar no branch autorizado com comparação da revisão esperada e sem sobrescrever histórico. Se houver mudança concorrente, carregar a revisão nova e revalidar. Se a mudança tiver atingido o mesmo registro ou precondição, exigir confirmação da operação revisada. Se o branch exigir PR, confirmar a alteração no commit de integração aprovado e validado.
3. Serializar os escritores automatizados por repositório, sem depender de ordenação de eventos. Atualizações manuais devem passar pela mesma checagem de integridade antes de entrar no branch publicado. A fila de eventos pode cancelar ou descartar execuções. Manter Issues abertas como entrada recuperável e reconciliar pendências por um fluxo interno autorizado. Respeitar a proteção de branch e regenerar índices a partir dos dados quando necessário. [Concorrência em GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency)
4. Registrar que a operação foi aceita no repositório e encaminhar a publicação conforme a [norma de entrega](publicacao.md). Concluir a Issue só após confirmar no Pages a revisão publicada correspondente, ou uma sucessora que preserve o estado pretendido, verificando a resposta esperada do código, inclusive ausência após remoção. Se o deploy falhar, retomar publicação partindo do estado aceito sem reaplicar a mutação. Se uma operação posterior já tiver substituído o resultado antes da confirmação, informar esse fato e manter a Issue aberta para conciliação.
5. Responder na própria Issue com resultado, código ou etapa da falha e próxima providência. Mensagens de erro devem identificar o dado ou a etapa sem registrar credenciais, URLs integrais quando desnecessárias ou conteúdo sensível em logs. Usar uma identidade verificável e um identificador de operação nas respostas para que o reconciliador possa atualizar avisos e finalizar uma única vez. Ambiguidade, impedimento, erro ou falha de publicação deixam a Issue aberta.

## Fronteiras de confiança

O workflow DEVE ler scripts e configurações de revisão confiável e tratar texto de Issue, rótulos, destinos e metadados externos como entrada não confiável. Não interpolar esses valores em código, scripts de shell, caminhos não validados, expressões de workflow ou Markdown gerado sem escape. Não buscar destinos para validá-los. Separar validação, escrita, resposta e deploy em jobs com permissões mínimas por responsabilidade. Usar dependências e Actions revisadas, credenciais limitadas ao repositório e fluxo que falhe fechado se o token não puder comprovar a autorização exigida. Permissões da automação para escrever não substituem as permissões da pessoa que solicita.
