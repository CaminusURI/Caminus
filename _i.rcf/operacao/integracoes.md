# Núcleo e integrações opcionais

**Português (Brasil)** · [English (US)](../en-US/operacao/integracoes.md) · [Español](../es/operacao/integracoes.md)

## Autoridade

Cada instalação de CMS ou SSG representa **uma única identidade institucional**. A gestão de contas, permissões, autenticação e auditoria editorial compete exclusivamente à plataforma. O Caminus NÃO DEVE solicitar, importar ou persistir a identidade individual dos usuários editoriais. A prova administrativa de quem habilita a integração permanece na infraestrutura de gestão.

A instalação e a detecção do CMS/SSG NÃO DEVEM conceder privilégios. Aplicar a [política central](cadastros.md#autorização-e-configuração) por instalação, inclusive quando várias usam a mesma plataforma. Validar cada origem independentemente. O vínculo local só restringe a delegação. A integração dispensa Issues e confirmação por operação, sem ampliar direitos editoriais. Reconstituir eventos já aceitos após uma revogação não autoriza novos pedidos. [94a8616]

O administrador DEVE vincular um identificador opaco, estável e exclusivo a uma origem autenticada, escopo de publicação e política. Verificar esse vínculo e sua vigência na fronteira de confiança antes de aplicar o pedido e antes do commit. A identidade vem do executor autorizado para a origem, nunca do conteúdo. Em Actions, separar o build editorial sem permissão de escrita do job de gestão confiável. Este verifica repositório de origem por ID estável, referência protegida, revisão e procedência do artefato. Código editorial não pode executar no job com autoridade de gestão. Um nome de plataforma, domínio, caminho, identificador isolado ou token genérico de escrita não prova delegação.

O núcleo comprova a titularidade pelo vínculo persistido. Recusar operações sobre registros de outra instalação, inclusive da mesma plataforma, ou de [canais nativos](cadastros.md). Não reivindicar um cadastro por coincidência de URL ou slug. Desativar, revogar, desinstalar ou perder acesso suspende novas mutações e preserva os registros, inclusive a resolução estática. Reinstalação só recupera a associação após comprovar o vínculo. Mudanças de versão, domínio, caminho ou equipe não transferem titularidade. Sem prova, exigir reconciliação administrativa.

## Interface do núcleo

O núcleo concentra validação, autorização, alocação, associação, transação, persistência e projeções. Cada adaptador traduz eventos, configurações e conteúdo e apresenta os resultados. O primeiro núcleo é TypeScript compilado para JavaScript. Outras linguagens podem invocá-lo localmente sem shell por JSON UTF-8 em entrada e saída padrão ou implementar o mesmo contrato com os mesmos vetores. Nenhum adaptador é necessário ao navegador.

1. Separar o contexto verificado (instalação, revisão da origem, revisão administrativa esperada, política e cobertura) do pedido. Recusar chaves desconhecidas, repetidas, versões incompatíveis, campos de autoridade fornecidos pelo conteúdo e tipos inválidos antes de qualquer efeito. Credenciais não integram mensagens, histórico ou projeções públicas.
2. Na versão 1, identificar a entidade pela tupla de instalação, tipo e ID estável na origem. Título, URL, posição, caminho e slug são mutáveis. Exigir ID persistente nos alvos sem identidade nativa suficiente. Nunca adivinhar uma associação após renomeação. A mesma revisão não pode declarar uma entidade mais de uma vez.
3. O pedido indica sincronização incremental ou inventário, revisão, operações explícitas e, para inclusão ou alteração, destino publicado. Cada entrada declara intenção de manter o destino atualizado ou remover. Ausência de personalização usa o contador comum. Um caminho curto personalizado, inclusive de taxonomia, usa a gramática e a projeção de diretórios do [perfil de rotas](../arquitetura/rotas.md), com propriedade institucional registrada. Não altera pastas de terceiros. Só admitir entidades com destino real. Recusar capacidade não suportada sem substituir o caminho por outro.
4. Uma mudança de URL conserva o código. Trocar o próprio caminho curto exige solicitação explícita e autorização de remoção e criação na mesma transação. Proibir reuso indevido e alteração disfarçada de remoção e inclusão. Validar unicidade global nas duas modalidades e em todas as origens, reservas, laços, [canonização e limites](../arquitetura/dados.md). Não buscar destinos durante a validação.
5. A resposta versionada identifica operação, resultado, código quando aplicável e publicação. Distinguir aplicação, ausência de mudança, repetição, conflito, recusa, entrada inválida, capacidade indisponível e falha. Aceitação administrativa e publicação confirmada são estados distintos. Falha produz diagnóstico sem segredo, sinal de erro ao chamador e nenhuma indicação falsa de sucesso.

### Mensagens da versão 1

Transmitir um objeto por invocação. Exemplo de um lote editorial incremental já vinculado à origem pelo executor.

```json
{"versao":1,"operacao":"lote-42","revisao":"r42","modo":"incremental","itens":[{"tipo":"post","id":"art-42","acao":"sincronizar","destino":"https://example.org/blog/inicio/"}]}
```

Os cinco campos são obrigatórios. `operacao` é a chave estável do lote na instalação. `revisao` deve coincidir com a origem verificada. `modo` admite `incremental` ou `inventario`. Cada item requer `tipo`, `id` e `acao`. Para `sincronizar`, exigir `destino`. O campo facultativo `caminho` personaliza a rota. Sua omissão conserva a rota existente ou solicita alocação automática na inclusão. Para `remover`, omitir destino e caminho e resolver pela associação. Identificadores são strings não vazias. Não aceitar repetição de entidade no lote.

Exemplo de resposta administrativa após a gravação e antes do deploy.

```json
{"versao":1,"operacao":"lote-42","resultado":"aplicado","publicacao":"pendente","itens":[{"tipo":"post","id":"art-42","codigo":"~A"}]}
```

Resultados estáveis: `aplicado`, `inalterado`, `repetido`, `conflito`, `recusado`, `invalido`, `indisponivel`, `falha`. Publicação: `pendente`, `confirmada`, `falhou` ou `nao_aplicavel`. Ordenar resultados conforme a entrada. Em erro de lote, responder com lista vazia e diagnóstico de etapa, sem expor destinos. Se não houver chave interpretável, usar `null` para a operação de erro.

## Links curtos nos geradores

O resolvedor estático, a alocação e o diário DEVEM permanecer independentes dos domínios do encurtador. Somente a camada comum das integrações lê a configuração opcional de links. Exigir uma lista não vazia de nomes DNS distintos em `dominios`, um `principal` da lista e `itens` com `tipo`, `id` e `codigo` canônico. Comparar domínios sem distinguir caixa. Recusar configuração inválida, pares ou códigos duplicados e domínio não autorizado antes de devolver um link. [PENDENTE-CODIGO]

A gestão DEVE devolver em `caminus-links.json` os itens sincronizados da resposta aceita, sem remoções nem destinos. Conferir a publicação antes de usar o mapa da instalação no build seguinte. O código conserva caixa e segmentos. A URL usa `https://`, o domínio escolhido ou principal e o código desde a raiz, independentemente do site editorial. Um par ausente não gera link. [PENDENTE-CODIGO]

Jekyll DEVE carregar os links em `site:pre_render` e Eleventy na configuração. Ambos oferecem os filtros `caminus_url` e `caminus_codigo` por ID e tipo, com domínio opcional para URL. Astro oferece `linksAstro` antes do build e nos componentes. A API Node expõe `url` e `codigo` com os mesmos argumentos. Toda nova integração DEVE reutilizar esta camada antes da renderização e preservar o inventário sem configuração. [PENDENTE-CODIGO]

## Sincronização e recuperação

O núcleo DEVE reconhecer reenvios pela instalação, revisão e identidade da operação. Vincular a chave ao resumo SHA-256 do pedido normalizado em [JSON canônico](https://www.rfc-editor.org/rfc/rfc8785.html), com versão explícita, sem depender da ordem de propriedades. Usar strings decimais para inteiros grandes e IDs numéricos, sem arredondar, e instantes UTC explícitos. Não reordenar listas com significado sequencial. Conservar hashes históricos e seu algoritmo para verificar reenvios antigos. A mesma chave com conteúdo diferente gera conflito. Uma repetição não avança o contador, não restaura revisão superada e pode retomar publicação pendente.

Uma exclusão requer intenção autorizada e revisão correspondente. Um item ausente, rascunho, filtro, configuração incompleta, remoção de plugin ou build parcial não basta. A reconciliação automática por diferença exige inventário completo e verificado do mesmo escopo, política explícita de remoção por diferença e evidência de exclusão na origem. Sem prova, preservar o vínculo e indicar pendência. Recusar escrita baseada em inventário incompleto quando comprometer a integridade.

Aplicar a [transação comum](cadastros.md#transação-concorrência-e-recuperação) ao lote inteiro. Revalidar todas as origens contra a mesma revisão e produzir um único estado com vínculos, titularidade, registros, remoções, lacunas, contador e diário. Nenhum efeito parcial se uma entrada falhar. Serializar todos os escritores por instalação do Caminus e conferir a revisão esperada na gravação. Em divergência, reler e revalidar sem sobrescrever concorrentes. Preservar dados e histórico nativos. Escritores incompatíveis devem recusar estado novo. Nunca simular números de Issue ou contas GitHub. Em falha de deploy, conservar a última publicação íntegra e repetir somente a entrega do estado aceito.

## Conformidade

Manter núcleo por linguagem e adaptador por plataforma sob raízes internas distintas. Aplicar os mesmos vetores a cada implementação, comparando o estado, os pares canônicos, a resposta, as recusas e a ausência de efeitos indevidos. A primeira integração é Jekyll em Ruby com build no Actions. Inventariar apenas páginas e documentos publicados após a escrita, sem duplicar posts presentes em coleções. Considerar a base do site e apenas taxonomias com página gerada. Manter inventário administrativo fora do artefato público. A entrega do encurtador segue a [publicação nativa](publicacao.md).

Exigir as mesmas provas em Hugo, Eleventy, Astro, Zola, Pelican, MkDocs, Docusaurus, VitePress, Hexo, Sphinx, Gatsby, Next.js com exportação estática, Nuxt com geração estática e SvelteKit com adapter-static. Verificar por alvo instalação, importação, fluxo editorial, publicação, atualização, desinstalação, falha, isolamento e operação nativa sem plugin. Uma plataforma só pode ser anunciada como disponível após essas provas.
