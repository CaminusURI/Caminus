# Issue #1 · plano de integração com a FT-001

Em 13/12/2026, a raiz do produto apontava somente para `https://github.com/CaminusURI/Caminus.git`. A branch era `main`, com upstream `origin/main` em `8e2c05a`, sem alterações rastreadas. A identificação da FT-001 veio de `.ia.rules/continue.ia`. Não foi encontrado TODO.ia.md nem índice de recusas. O histórico anterior do handoff permanece no Git dessa revisão.

A [solicitação](../../requests/FT-002/request.md), o [corpo integral da issue](../../requests/FT-002/adendo-01.md) e a [decisão do mantenedor](../../requests/FT-002/adendo-02.md) são fontes da frente. A [issue #1](https://github.com/CaminusURI/Caminus/issues/1) foi aberta por JeanCarloEM e atualizada em 09/12/2026 às 16:51:59 UTC. A listagem REST paginada de todos os estados terminou na primeira página. Havia uma issue aberta, zero fechadas, zero PRs no inventário, zero comentários, subissues, bloqueios e eventos na linha do tempo consultada. A classificação da issue é **parcialmente implementada**. As quatro seções e todos os critérios originais permanecem no adendo.

| Frente | Evidência anterior à alteração | Entrega e aceite |
| --- | --- | --- |
| #1 §1 · download | O gerador institucional monta entradas por release e links de versão na página inicial. | Um botão abre a página oficial de releases. Remover catálogo, histórico e destaque paralelos. Conferir o HTML publicado e o destino do botão. |
| #1 §2 · documentação | O produto já prepara dois ZIPs. Os releases v0.1.0 e v0.2.0 só têm o tar do produto. O gerador do portal marca pacotes ausentes, usa o About e cria rotas por tag. | ZIP documental obrigatório em cada novo release, com a mesma revisão do produto. Na falta de documentação do release vigente, o portal usa um SHA identificado de main, explicitamente em desenvolvimento. Uma única entrada e um seletor acessível. Não misturar fontes. Limite confirmado de dez, incluindo main, aplicado antes de gerar. Validar 0, 1, 10 e mais de 10, ordem real, rotas equivalentes e retorno à entrada da versão, aviso histórico, fonte incompleta, preservação da última publicação, teclado, mobile, tempo, bytes e carregamento. |
| #1 §3 · dados | O teste em Node 22.21.0 confirmou que o leitor aceita o envelope publicado e rejeita o vetor de um destino. O marcador fixo to.jcem identifica o formato, não o host da instalação. O montador manual extrai o código do caminho. O escritor e o leitor de shards usam pares ordenados, versões literal/aliases e validação integral do bucket. | Inventariar consumidores e escritores. Definir o destino canônico único por arquivo manual e a representação mínima do shard mantendo a identificação de cada registro. Documentar campos indispensáveis e transição para os dados publicados, inclusive leitores anteriores em cache. Testar formatos novo e antigo, dados inválidos, dois hosts, pai/filho, duplicações, bytes, aliases e um GET. Confrontar o produto e a gestão extraídos com os exemplos atualizados. |
| #1 §4 · aparência | As fontes editáveis e o resolvedor pertencem ao produto. A página institucional contém uma paisagem estática. | Inventariar todos os estados no bundle executável e exercitar cada um. No institucional, identificar cada captura mobile real, inclusive processamento animado, ausência de código e erro. Conferir imagens e navegação publicadas. |

## Ordem e responsabilidades

1. A FT-001 preserva o produto entregue, os acervos da demo e os ZIPs preparados para a v0.3.0. A publicação da candidata aguarda autorização.
2. A FT-002 concilia o RCF da publicação e dos dados. A base do contrato de publicação é o blob `ecf387d060a134781b3ed2196e081879fa3cb69e`. A primeira unidade altera apenas `_i.rcf/operacao/publicacao.md`, lido pelo mantenedor, empacotador e consumidor institucional. A revisão verifica as obrigações novas, links e preservação dos contratos de distribuição. Segue a norma de dados, com inspeção de todos os consumidores e compatibilidade. O supervisor valida e solicita o aceite da fase normativa antes do código.
3. A FT-003 depende desse aceite para mudar produto, gestão, empacotamento quando afetado e guias do produto. Migrar leitores antes de ativar escritores, provar compatibilidade de cache e manter rollback. Executar verificação do checkout, build, verificação dos ZIPs, testes de comportamento e comparação de transferências. A suíte permanente e o teste pendente do badge pertencem a CaminusURI/tests. Os scripts, imagens e deploy do portal pertencem a CaminusURI/institucional. Alterações nesses consumidores exigem solicitação associada à respectiva raiz.
4. Integrar as evidências dos consumidores, manter dados da demo e conferir regressões antes de dar aceite à issue. A emissão na demo continua condicionada às provas de autoria e ao diário. Manter a issue aberta até cumprir também os critérios do portal.

A linha de base física de `npm run verificar:raiz` nesta cópia é falha de saída 1 na pasta residual `prototipos`. A regra de proteção continua exigível. Os ensaios positivos anteriores da v0.3.0 referem-se à revisão dos ZIPs preparados e não validam estas mudanças.

## Revisão da primeira edição da FT-002

Em 14/12/2026 às 01:16 UTC, o job `cfca4221-53eb-4bb1-89c3-f9b506c0ffe6` encerrou após 369.350 ms. O Worker leu uma vez o RCF de publicação e uma vez este plano. O provedor recusou a chamada inicial ao comando e uma edição com caminho absoluto. A edição por caminho relativo removeu a instrução de gerar um catálogo. O verificador executou no passo 5, com saída 1 na asserção `main`. O estado Git determinístico e a conferência do supervisor mostraram somente o RCF modificado, sem commit do Worker. A Q8S da entrega parcial ficou em 4/10, revisão 1.

O supervisor preservou a remoção do catálogo e corrigiu a indicação de uma entrada por release para uma entrada institucional única. A conferência dessa linha cobre o destino do botão, a entrada dos guias e o limite que inclui o fallback. A unidade seguinte trata somente da proveniência, do fallback documental e da falha de publicação em caso de fonte inválida. Navegação entre versões, custo no limite e capturas mobile ainda exigem aceite próprio. A conferência do texto não demonstra funcionamento do site publicado.

## Aceite da origem documental

Em 14/12/2026 às 01:42 UTC, o job `4727a2d4-98d2-4942-ae39-39274796ce93` entregou a edição do parágrafo de proveniência. O runtime registrou a leitura do RCF, saída 0 de `verificar_origem_documental` e zero commits. Tanto o recibo quanto o checkout mostraram somente o RCF modificado. A revisão confirmou os três comportamentos: consumir o ZIP do estável, recorrer a um SHA de main quando o pacote estiver ausente e conservar a última publicação válida em caso de pacote inválido ou fonte insuficiente. A Q8S registrada foi 9/10, revisão 1. A supervisão precisou a exclusão de tags sem documentação do seletor e o tratamento de uma coleção histórica incompleta. A unidade seguinte conclui o contrato de navegação, a medição de custo e a apresentação dos estados reais. A execução desses critérios no portal continua dependente da raiz institucional.

## Aceite do contrato de navegação e capturas

O job `f4a20d74-1757-40d7-98d1-bdc81bfca489` alterou a seção de documentação. O recibo das 02:08 UTC de 14/12/2026 registrou a leitura do alvo, saída 0 de `conferir_aceite_portal` e zero commits. O checkout confirmou a única modificação indicada pelo Git do Worker. O texto especificou ordenação, teto prévio, quatro cenários, três medições e capturas reais. A revisão Q8S ficou em 8/10 (revisão 1). O supervisor corrigiu a deduplicação, explicitou a rota quando a seção não existe e restringiu as capturas a mobile. A medição de desempenho, as capturas e os testes de navegação são critérios para o repositório institucional e continuam pendentes de execução. O formato de dados é a próxima unidade normativa.

## Cadastro manual de um destino

O job `8dc5b3f7-2338-4958-ae82-7775afbe7b16` preservou o exemplo correto após ler o RCF e o leitor. O verificador encerrou no passo 6, após 443.697 ms, com saída 1 na frase que negava a existência do legado. O Git determinístico às 02:21 UTC de 14/12/2026 e a inspeção local mostraram somente a mudança do exemplo no RCF de dados. Q8S 4/10, revisão 1. A falha foi de conteúdo incompleto. A supervisão conciliou a descrição do exemplo com o código identificado pelo diretório, delimitou o envelope do banco e corrigiu a referência desatualizada no RCF principal.

O ensaio com o leitor atual e o perfil real confirmou três resultados: aceita o envelope do caminho correto, rejeita o código divergente e rejeita o novo formato. Para `amendoa/plus` com o destino do exemplo, o JSON UTF-8 sem espaços mede 68 bytes no legado e 35 no formato proposto. A medição cobre um arquivo manual. A unidade seguinte se restringe às regras de discriminação, validação e ativação dos escritores diante do cache e do rollback. A implementação e os testes de ponta a ponta continuam na FT-003 após aceite normativo.

## Aceite da transição manual literal

Às 02:42 UTC de 14/12/2026, o job `35d095cb-a42d-453d-abca-f77908095435` entregou a subseção de transição. O recibo registra leitura do alvo, saída 0 de `verificar_transicao` e zero commits. O estado Git determinístico e o checkout indicaram apenas o RCF de dados modificado. A revisão Q8S ficou em 6/10, revisão 1. A edição preservava a ordem de ativação e reversão, mas confundia o envelope manual com o de banco e alterava um link fora da subseção.

O supervisor restaurou o link original da RFC 1951, corrigiu a forma aninhada e a exigência de versões reconhecidas, retirou a proibição indevida de TTL e explicitou a preservação de inclusões, alterações e remoções na reversão. Um controle positivo e sete negativos passaram no leitor legado. A comparação com HEAD confirmou que o restante do documento era idêntico, normalizadas as quebras de linha. O aceite cobre o contrato literal. O leitor novo, o ensaio de reversão e o tratamento de eventual representação manual compactada facultativa ainda exigem verificação própria.

## Aceite do contrato de shards

Às 03:01 UTC de 14/12/2026, o job `f6d81ec1-16fb-4b6b-8568-e2278c2f99ec` entregou uma subseção com o exemplo de dois pares. O recibo registra as leituras do RCF e do seletor de arquivos, saída 0 de `verificar_formato_shard` e zero commits. O estado Git determinístico e a revisão local identificaram somente o RCF de dados modificado. Q8S 6/10, revisão 1. A revisão corrigiu a distinção entre bucket e chave, os valores literais e com aliases, a escolha por bytes e a coexistência dos caminhos.

O ensaio independente com o perfil de referência confirmou que `~A` e `~EA` caem no bucket zero e `~B` em outro. Para estes dois destinos, o JSON literal mediu 74 bytes e o JSON com aliases, 54. Com zlib nível 6, mediram 60 e 50 bytes. O seletor do produto escolheu os 50 bytes; ambas as formas comprimidas recuperaram os bytes originais. O leitor legado resolve os dois destinos com envelope e rejeita os pares sem envelope. A comparação com o commit anterior confirmou que o restante do RCF de dados foi preservado. Esse exemplo verifica seleção e compatibilidade; a meta de 40% exige o conjunto representativo, e o novo leitor continua na FT-003.

## Revisão do formato manual opcional e encerramento da redação

Às 03:15 UTC de 14/12/2026, o job `f309d227-cfd0-4e65-9e37-616be93b224f` entregou a subseção de cadastro opcional. O recibo registrou leituras do RCF de dados e da configuração, saída 0 do verificador e zero commits. O checkout confirmou a única modificação informada pelo Git determinístico. A Q8S da entrega foi 8/10, revisão 1.

No exemplo, o array literal mede 35 bytes UTF-8 e o opcional mede 28, incluindo a tag. O codec recuperou a URL exata e rejeitou escape truncado, alias inválido, seletor desconhecido, codificação não canônica e excesso de expansão. O leitor manual vigente rejeitou a nova forma. O RCF agora fixa a tabela de `a1:` por revisão, delimita a unicidade global à gestão e admite a representação apenas por opção, com edição literal por padrão. O índice, o resolvedor, a gestão, as rotas e os critérios de aceite foram conciliados com a norma de dados.

Antes da conferência final, o atualizador oficial instalou a governança v0.1.21 no commit `77c3d70`. O check posterior retornou 0 e os SHA-256 dos dez arquivos em revisão coincidiram antes e depois da atualização. A revisão final conferiu a canonização e as tabelas de `a1:` na revisão Git indicada e 92 referências locais, incluindo âncoras, nos oito documentos do RCF.

**Estado da fase.** A FT-002 aguarda o aceite humano do RCF. Os controles acima exercitam exemplos e componentes existentes. A implementação da FT-003, o ensaio de migração dos pacotes, as métricas e as capturas do portal e o aceite integrado da issue #1 permanecem pendentes. A autorização de publicação da candidata v0.3.0 é separada.

## Abertura da implementação

Em 14/12/2026, o mantenedor aprovou o RCF em `bef780f` e autorizou a FT-003 neste chat. A [autorização integral](../../requests/FT-002/adendo-03.md) corresponde ao blob Git `cc0adf25a365cbc4a57de6ac191cfb115150af93`. A primeira unidade estende o leitor manual comum ao build e ao resolvedor. O aceite exige resolver a URL literal a partir de um diretório aninhado, preservar o envelope publicado e rejeitar estruturas, destinos e identificadores inválidos. A ativação de escritores e a representação opcional seguem em unidades posteriores. Cada evolução validada terá commit e push. Publicar a v0.3.0 exige autorização posterior.

## Publicação da v0.3.0

Em 14/12/2026, o mantenedor [autorizou a publicação da v0.3.0](../../requests/FT-002/adendo-04.md). A autorização substitui a espera registrada na abertura da FT-003. A publicação depende do aceite técnico da versão e da conferência dos dois ZIPs correspondentes à mesma revisão, um do produto e outro do RCF e da documentação.

## Verificação do leitor manual em 14/12/2026

O job `6037b278-26e4-452f-9323-973a9105e05a` leu os três fontes previstos e encerrou com `WORKER_INCOMPLETE` após 3.851 segundos. A edição preservada em `dados-manual.ts` explica o envelope. O diff e o estado Git do recibo confirmam esse único arquivo alterado durante a unidade. O verificador saiu com código 1 no primeiro caso positivo de `[URL]`. A leitura do novo formato continua pendente. A janela de 24.576 tokens exigiu compactação, de 43.160 para 13.064 tokens no histórico do provedor.

Em ensaio independente, `resolverRota` usou a configuração pública e consultou `/guia/ajuda/data.json` uma vez por tentativa. O envelope antigo com código `guia/ajuda` retornou o destino exato, o envelope com outro código foi rejeitado e `[URL]` continuou a falhar. Q8S 2/10 registrada na revisão 1. A unidade corretiva parte da edição preservada, limita a leitura ao arquivo alvo e exige que o ramo de array unitário aceite uma URL canônica antes da validação do envelope legado.

## Aceite do leitor literal

O job corretivo `6fccb4aa-2bc8-4b82-bee5-44419d64c871` terminou após 339 segundos. Leu o alvo e teve quatro ações rejeitadas, por último a edição via caminho absoluto. O recibo e o checkout mostraram a árvore limpa, sem edição nem teste do Worker. O provedor registrou 27 threads de CPU, 8.585.494.528 bytes de RAM disponíveis e 3.611 MiB livres na GPU. Q8S 1/10, revisão 1. A causa observada foi o uso da ferramenta fora do contrato de caminhos. A execução terminou antes do verificador.

O Supervisor aplicou a correção delimitada no leitor comum usando o validador de URL canônica existente. O mesmo ensaio que falhava antes da edição passou nos dois consumidores: build e resolvedor aceitaram o envelope antigo aninhado e as formas literais HTTP e HTTPS. Ambos rejeitaram 13 registros inválidos. O resolvedor fez 16 GETs em 16 tentativas ao caminho esperado. A compilação de produção `npm run build:404` terminou com saída zero. A escrita e os dados existentes foram preservados. A tag manual opcional, a migração dos shards e o aceite dos ZIPs continuam pendentes.

## Guia dos cadastros manuais

O job `acd00ace-6ec4-4db8-a39c-793e5df90512` leu e editou apenas o guia. O verificador do Worker aceitou quatro exemplos JSON no leitor real. O recibo indicou zero commits e a única alteração prevista, confirmada pelo Git. Q8S 6/10, revisão 1. O Supervisor condicionou a escrita do formato direto à compatibilidade do cache, explicitou a conferência do código no envelope e ajustou a instrução de alteração para os dois formatos. O validador de build aceitou os quatro exemplos nas respectivas pastas com os destinos esperados. Ambos os links relativos do guia apontaram para arquivos existentes.

## Leitura manual opcional a1

O job `4704dbc8-f8be-40d8-be9f-b8c01572a5f2` alterou apenas o leitor, como informa o Git determinístico. O Worker leu os três arquivos previstos. Após 592 segundos, o comando obrigatório saiu com código 1: a configuração do chamador trocou o destino HTTPS em `example.org` por HTTP em `example.net`. O ensaio independente também encontrou um limite implícito de 31 bytes quando a configuração omitia o orçamento. Q8S 4/10, revisão 1. O provedor classificou o erro como `WORKER_INCOMPLETE` na validação.

O Supervisor preservou a detecção da tag e as verificações de ativação e canonização, fixou o codec à tabela de `9232ed6`, retirou o orçamento implícito e tornou explícito o padrão desabilitado na configuração. O mesmo ensaio que revelou os dois defeitos passou em duas origens, com 14 casos de build e resolução por origem, incluindo legado, literal, limite de expansão e laço. O resolvedor efetuou exatamente 28 GETs para 28 tentativas. A compilação de produção `npm run build:404` terminou com saída zero. A seleção do formato na escrita, o ciclo de migração, os shards e os pacotes ainda exigem aceite próprio.

## Escrita manual opcional

O job `104ebfe5-d662-4fdc-86b3-344533286f5b` escreveu apenas em `dados-manual.ts`, conforme o diff e o Git do recibo. O verificador encerrou com código 1 após a edição porque a URL `http://x/!!!` gerava aliases com o mesmo tamanho do literal. O Worker também aplicou o limite de expansão ao valor codificado e o de build apenas a parte da saída no ramo com aliases. Foram 711 segundos de execução, com duas leituras e uma edição rejeitadas por caminho fora do contrato. Q8S 4/10 registrada na revisão 1.

O Supervisor conservou a API e o codec fixo, aplicou o limite de expansão à URL e o de build ao JSON completo em ambos os ramos. A URL do exemplo do RCF gerou 35 bytes literais e 28 com a opção. Empate e perda conservaram a URL literal. O ensaio do escritor passou em dez gravações seguidas de leitura no build, sete rejeições e dois controles do envelope legado. Build e resolvedor passaram nos 28 casos em duas origens com 28 GETs. A compilação da 404 de produção saiu com código zero. O escritor devolve texto em memória. A integração ao terminal, a documentação da opção, a transição dos formatos e o aceite da release seguem pendentes.

## Formatação de cadastro pelo terminal

O job `dc71221f-665c-4e38-80ee-26e0d783588f` importou o escritor em `gestao/cli.ts`. O Git do recibo e o diff da revisão coincidiram. A única edição deixou o comando inacessível. O verificador saiu com código 1 no primeiro controle positivo. Houve duas leituras e uma tentativa de edição rejeitadas por caminho fora do contrato. O job durou 380 segundos. Q8S 2/10 registrada na revisão 1.

O Supervisor integrou o escritor importado ao despacho de comandos e à mensagem de uso. A CLI aceita uma URL canônica e a opção final `--a1`. O perfil de fábrica mantém a saída literal mesmo com a opção. O teste executou o fonte e o binário JavaScript extraído de um ZIP recém-montado, em diretório isolado e sem credenciais. Cada um passou em dois controles de saída JSON, quatro rejeições e uma conferência da ajuda. A primeira montagem foi impedida pelo sandbox ao criar o hard link do ZIP. O mesmo empacotador concluiu com a permissão de filesystem necessária. O pacote temporário do ensaio foi removido. A validação dos dois ZIPs da release continua pendente.

## Guia da CLI e compatibilidade da Issue #3

O LocalWorker leu e editou apenas o guia no job `51709829-7dce-4474-b56f-007ad87b9ad4`. Execução de 346 segundos, duas ações com falha e verificador final `conferir_guia` com saída zero para dois comandos e dois controles de leitura. O Git confirmou o único arquivo alterado e zero commits do Worker. Q8S 6/10 registrada na revisão 1. O Supervisor corrigiu a distinção entre habilitar o perfil e pedir aliases, a saída sem gravação, os limites e a sequência de atualização e reversão.

Build e resolvedor aceitaram os cinco exemplos do guia e o literal exato da [Issue #3](../FT-004/plano.md). Recusaram string solta, lista vazia, dois destinos, objeto, lista aninhada, nulo, tag desativada e código divergente no envelope. Foram 14 GETs para 14 tentativas. O escritor confirmou 35 e 28 bytes, literal em empate e orçamento insuficiente, erro por excesso na saída. O formato pedido já é o padrão. Não há mudança de banco a converter nessa Issue. Falta conferir a distribuição final e a suíte permanente.

## Caminho do formato mínimo

Base original e aprovada de `rotas.md` em `bef780f` e `6976118`, blob `e8cd6d471b01c767089860c96fa6a7210b4fe82c`. Fixar o identificador do formato mínimo para o resolvedor, o escritor e a montagem. Preservar o caminho dos leitores em cache e a expansão p2. A raiz física voltou a passar em `npm run verificar:raiz` após retirada não recursiva dos dois diretórios vazios remanescentes de `prototipos`.

Os seis vetores em cada layout passaram no cálculo real de caminho. Remover apenas o parágrafo novo em memória restituiu o texto aprovado integral. A leitura de rotas passou de 18.069 para 18.561 bytes UTF-8 com LF, acréscimo de 492 bytes (cerca de 123 tokens a quatro bytes por token, estimativa). Uma única leitura mantém a regra junto aos vetores e remete ao contrato do corpo sem duplicar a tabela. Nenhum perfil foi ativado. O leitor deve preceder o escritor e a montagem em paralelo das duas projeções.

## Leitor dos dois layouts

O job `ba718f8d-9843-4974-899b-c2e31b415f47` levou 616 s, com 27 threads, 13.306.236.928 bytes de RAM disponíveis e 2.468 MiB livres na GPU na última medição. Leu o alvo e o leitor de aliases. Uma leitura extra e uma edição por caminho absoluto foram rejeitadas. O Git do recibo e o checkout confirmaram somente a escrita de `dados-shard.ts`. O verificador saiu com código 1 na importação nomeada do JSON pelo Node 22.21.0, antes das asserções. A edição também eliminou duas funções e exigia o envelope no novo layout. Classificação WORKER_INCOMPLETE, Q8S 2/10 registrada na revisão 1.

O Supervisor preservou a seleção do layout e as guardas, recuperou as funções de `92da25a`, corrigiu a importação e separou a lista literal da codificada com saldo cumulativo. O verificador original e `npm run build:404` passaram. Com respostas simuladas, o resolvedor executou 41 tentativas com 41 GETs, incluindo dados diretos e em zlib, presença, ausência, troca indevida de layouts, vizinho inválido, orçamento exato e excedido e a saída do escritor p1. A próxima unidade altera só a serialização para p1l1, com importação padrão explícita da tabela e reutilização do leitor validado. Antes de ativar o perfil, validar os dois caminhos na montagem e na gestão.

## Escrita dos shards

O job `9a4ef985-4dd2-4d35-8b1f-4aca2be2f359` leu e editou apenas `serializar-shard.ts`, sem commit. O Git confirmado na revisão coincidiu com o recibo. O verificador `validar_escrita` passou, incluindo seis rejeições. Q8S 8/10 registrada na revisão 1. O Worker preservou os bytes de p1, mas a ordem de validação diagnosticava um destino FTP como prefixo de alias ausente. O Supervisor restaurou a validação literal antes da codificação nos dois layouts, inclusive na API do leitor literal, e concentrou a geração dos dois candidatos no mesmo fluxo.

Após a correção, passaram os controles do leitor e do escritor, os dois diagnósticos de destino inválido, 41 resoluções do ensaio anterior e o build da 404. Em 66 combinações sintéticas de layout, tamanho e conteúdo, a saída coincidiu byte a byte com o menor candidato elegível entre JSON literal, JSON com aliases e os dois fluxos zlib. O ensaio simulou 418 resoluções com 418 GETs. Também passaram o empate, o limite exato e a recusa um byte abaixo do menor JSON. Essas provas não medem a meta de 40% em URLs públicas. Faltam projeções simultâneas durante atualização e reversão, validação na gestão e ativação controlada.

## Projeções de compatibilidade

O job `4d02c5dc-69c2-4dc0-90ea-a8cf3d25d649` terminou em 146,741 s na etapa de ferramentas. A última medição indicou 27 threads, 13.177.380.864 bytes de RAM disponíveis e 2.634 MiB livres na GPU. Leu o distribuidor de 1.350 bytes, único alvo autorizado, e repetiu quatro vezes a leitura recusada de `rotas.ts`. O provedor interrompeu por falta de progresso, WORKER_INCOMPLETE. Nenhuma edição, execução do verificador ou mudança Git. O recibo e a árvore em `93161a3` coincidiram. Q8S 2/10, revisão 1. O ensaio anterior do Supervisor encontrou dois arquivos em vez de quatro, portanto a transição segue pendente.

O distribuidor já agrupa os pares por caminho e recusa destinos repetidos. Preservar esse algoritmo. Separar a seleção de perfis em `rotas.ts`, onde se declara `PerfilBanco`. A prova inicial confirmou a ausência de `perfisDePublicacao`. O seletor deve devolver perfis individuais, ativo primeiro, sem propagar a opção de compatibilidade. Com a opção, admitir apenas p1 e p1l1 em sentidos opostos. O navegador continua usando só o ativo. Após o aceite, integrar o seletor ao distribuidor e conferir quatro revisões em ambos os sentidos. Usar os mesmos perfis na blindagem e na confirmação da publicação pela gestão antes da ativação.

## Seleção de perfis

O job `ed821a24-7cd3-4626-abf2-8fb5bccc0a32` leu e editou somente `rotas.ts`. Recibo e Git coincidiram, sem commit do Worker. O verificador passou em 24 caminhos, 12 rotas ativas e 16 rejeições. Q8S 8/10 registrada na revisão 1. O Supervisor detectou e corrigiu a propagação da chave `layoutCompativel` quando fornecida com valor `undefined`, além do espaço residual no diff. Passaram o mesmo verificador, o controle de ausência da chave, `git diff --check` e o build da 404.

Nos dois sentidos da transição sob a base `/sub/`, a resolução com respostas simuladas fez dez GETs em dez tentativas. Resposta válida, formato trocado, 404, 500 e falha de rede usaram exclusivamente o caminho ativo. A seleção de perfis ainda precisa ser consumida pelo distribuidor, pela blindagem e pela confirmação da publicação.

## Distribuição simultânea

O job `e5a9a10f-fb9b-4a9d-9684-4f8ccdc79648` leu o distribuidor e as rotas. O recibo indicou somente a edição de `distribuir-shards.ts` e nenhum commit, de acordo com o Git. O Worker separou o agrupamento de um perfil e reuniu os mapas em memória com rejeição de caminhos duplicados. O verificador passou em quatro revisões nos dois sentidos. Com limite de 30 bytes, p1l1 coube e p1 excedeu o limite. A geração conjunta propagou o erro do segundo perfil. Q8S 10/10 registrada na revisão 1.

O ensaio independente comparou ordem e bytes com as saídas isoladas e usou o resolvedor com respostas simuladas, inclusive zlib. Em quatro revisões e duas ordens de publicação, os dois leitores consultaram 17 códigos por cenário. Os 272 GETs produziram 132 destinos corretos, 64 ausências de código em shard existente e 76 ausências de arquivo. A blindagem da árvore pública e a confirmação remota ainda precisam considerar os dois caminhos antes de habilitar a transição no perfil de fábrica.

## Blindagem das projeções

O job `2a0dc1e9-babd-489d-b258-12dccd52bc91` terminou em 1.245,535 s com WORKER_INCOMPLETE na edição. Última medição de 27 threads, 13.910.044.672 bytes de RAM disponíveis e 2.499 MiB livres na GPU. A compactação registrada reduziu o contexto de 24.892 para 21.851 tokens numa janela de 32.768. O Worker leu `blindagem.ts` e `rotas.ts` (5.904 e 3.999 bytes). O provedor recusou caminho absoluto, registrou erro determinístico no caminho relativo, recusou a releitura e bloqueou a edição repetida. O recibo não especifica a causa do erro relativo. Não há prova de falha de infraestrutura ou esgotamento da janela. Nenhum teste executado pelo Worker. O Git confirmou a árvore limpa em `a094724`. Q8S 2/10 na revisão 1.

A validação atual exige o caminho ativo mesmo para o arquivo de compatibilidade. O ensaio em memória falhou em `_i.s/p1l1/0/0.json`. Para reduzir a edição, separar a validação de um caminho e das projeções equivalentes junto a `caminhoShard`, em `shard.ts`. O teste inicial confirmou a ausência dessa função. Usar a ida e volta com o perfil efetivo, inclusive base diferente de 16 e último bucket parcial. Depois substituir o bloco de um layout em `validarArvorePublica`, mantendo a visita física, as reservas e a detecção de arquivos extras e ausentes. Reutilizar os controles anteriores, verificar a árvore real e compilar a 404 antes da ativação.

O job segmentado `7723ae1b-e8c7-479c-b089-71b8fa94d739` durou 867,079 s, com 27 threads, 14.293.909.504 bytes de RAM disponíveis e 2.420 MiB livres na GPU na última medição. Leu o alvo de 1.935 bytes. A leitura de outra dependência e a edição por caminho absoluto foram recusadas. A edição relativa falhou sem causa detalhada no recibo e a releitura foi recusada. O bloqueio repetiu-se mesmo sem compactação. WORKER_INCOMPLETE, sem teste ou edição. Git limpo em `2fd19f0`, confirmado pelo recibo. Q8S 2/10 na revisão 1.

O Supervisor transferiu o cálculo do bucket da blindagem para `validarProjecoesShard` e vinculou a visita aos perfis de publicação. Passaram a validação dos caminhos em bases 16 e 4, os oito aceites e vinte recusas em memória, `verificar:raiz` e `build:404`. O teste físico usou sete arquivos, incluindo a 404 compilada, cadastro aninhado e quatro shards gerados. Os dois sentidos passaram. Onze controles negativos cobriram arquivo ausente, par incompleto, entrada extra, caixa indevida, bucket sem equivalente e hard link. O sandbox bloqueou a criação do link no primeiro ensaio. A execução com a permissão necessária confirmou a rejeição do vínculo e removeu os arquivos temporários. Falta aplicar a verificação no fim da montagem da instalação e conferir remotamente ambos os layouts.

## Integração na montagem da instalação

O job `e52edb16-3472-4210-a1a3-6f99b739340f` recebeu NEEDS_SUPERVISOR 41 ms após a criação. O despacho omitiu a referência de recuperação exigida após as escritas estagnadas. O provedor indicou `7723ae1b-e8c7-479c-b089-71b8fa94d739` e não iniciou nenhuma ação. Não houve leitura, inferência, edição, teste, medição de capacidade nem seção de Git no resultado. O Supervisor verificou separadamente o índice e a árvore limpos em `7aadaa4`. Q8S pendente, sem nota por ausência de execução avaliável.

A correção da dependência está em `7aadaa4` com os ensaios de paridade já aprovados. Vincular essa evidência e o ID indicado pelo provedor ao integrar a função existente somente em `gestao/instalacao.ts`. O ensaio anterior de montagem em memória falhou porque aceitou arquivo extra. Manter a validação obrigatória do estágio esperado e a rejeição de diretório de saída vinculado antes da escrita.

O job `f14aed14-8200-47f2-b76e-f29ef8d8c369` também foi recusado na admissão em 40 ms, com NEEDS_SUPERVISOR. Nenhuma ação foi iniciada. Sem seção Git no recibo, o Supervisor confirmou índice e árvore limpos em `fd42fda`. Q8S pendente, sem execução avaliável. O contrato de admissão de escrita do RevezorAÍ instalado (`job-store.mjs`, SHA-256 `8321415b4d61d12501d4d434f0232972b5b3c036668cf0271664874a8bf59ae6`) exige também a inclusão literal de `recovery.change` em `task`. O pedido do Supervisor continha o ID indicado, um único alvo e um teste obrigatório autorizado, mas parafraseava a mudança. A verificação local das condições isolou essa divergência. Com a mesma justificativa nos dois campos, as seis condições examinadas passaram. Isso comprova a correção do pedido local, sem atestar admissão ou execução pelo provedor. Não houve alteração na integração.

Em 17/12/2026 o job `d0023d19-c1b5-4c1a-a5b6-d4380fceab8e` passou pela admissão. Em 330,758 s leu uma vez cada arquivo (instalação e blindagem), adicionou somente o import de `validarArvorePublica` e executou `validar_montagem`. O caso de arquivo extra não foi recusado (exit 1, WORKER_INCOMPLETE). Última capacidade de 27 threads, 60.382.134.272 bytes de RAM disponíveis e 10.773 MiB livres na GPU. O diff conferiu com o Git determinístico, apenas `gestao/instalacao.ts` modificado. Q8S 3/10 registrada na revisão 1.

O Supervisor preservou o import e completou as duas chamadas impeditivas, conferindo a raiz antes da escrita e a lista de arquivos esperados ao final. O verificador passou com o cadastro intacto e recusou extra, ausente, hard link e raiz vinculada sem escrever nela. Em disco, quatro montagens (p1, p1l1 e ambas as ordens de transição) preservaram o envelope antigo e o singleton aninhado byte a byte, a base Pages e o índice. Doze leituras recuperaram os destinos. Nenhuma árvore levou o estado administrativo. Foram recusadas quatro reutilizações de estágio e uma colisão de destino antes da criação da saída. Falta confirmar todas as projeções no Pages antes da ativação.

## Confirmação das projeções no Pages

Em 17/12/2026 o job `cf969f13-fc5e-4b1d-8d5f-a50bf846e45f` terminou em WORKER_INCOMPLETE depois de 449,649 s. Última medição de 27 threads, 14.306.304.000 bytes de RAM e 2.443 MiB livres na GPU. Leu a CLI. Duas leituras fora da lista exigida e a edição com caminho absoluto foram recusadas. Pelo caminho relativo o Worker acrescentou apenas o import de `perfisDePublicacao`. O Git local e o determinístico indicaram somente a CLI modificada sobre `7d10063`. O ensaio da gestão saiu com código 1 no caso duplo, uma consulta ao ativo e zero ao compatível. Q8S 2/10 registrada na revisão 1. Sem evidência de erro de infraestrutura.

O Supervisor preservou a alteração parcial (SHA-256 do arquivo 4FF583B1CCBBFBCDAD88670E5E76501C15527E06BC5BD80A176221ED35C17147). O diagnóstico em memória observou quatro confirmações indevidas, com dados antigos, ausência parcial, remoção parcial e alternância. Delimitar a correção ao bloco contínuo nas linhas 79–95. Conferir também a recuperação na segunda rodada e uma única leitura de HEAD por operação. Commit conjunto somente após validar a funcionalidade.

O job segmentado `2e3d14c3-adbc-47cd-9461-0b8e0ef7be68` leu a CLI de 6.965 bytes. Duas leituras não permitidas e a edição absoluta foram recusadas. A edição relativa não encontrou um trecho único e nenhuma validação rodou. WORKER_INCOMPLETE após 526,559 s, 27 threads, 13.363.163.136 bytes de RAM disponíveis e 2.421 MiB livres na GPU na última medição. O Git determinístico indicou CLI e plano modificados. Ambos eram herdados, com hash da CLI idêntico ao inicial e diff do plano intacto. Q8S 2/10 registrada na revisão 1. Sem indício de falha de infraestrutura.

Após o bloqueio reiterado, o Supervisor limitou a intervenção ao trecho de confirmação. A gestão usa o mesmo mapa e a mesma revisão de Git em todas as consultas, reinicia o conjunto após divergência ou falha de transporte e só responde após validar a rodada inteira. Oito controles em memória passaram, incluindo ausência, remoção parcial, alternância e recuperação. A variante com 257 emissões reais em memória confirmou que a remoção de ~A preserva o bucket de ~EA e exige seus bytes, inclusive no formato compatível. Exercitou também recuperação de timeout. Dois preparos inválidos do ensaio foram rejeitados (um único bucket e colisão de caixa com reserva). Usou-se o perfil de 256 buckets sem reservas artificiais.

O ZIP de ensaio p1 com SHA-256 E6EDD9D2C590674684D4B784D3538501DB28B248EE43DEA3320A20D6DCDF2C08 teve seis arquivos. A CLI dele confirmou três casos com HTTP simulado, formatou cadastro manual e montou em disco inclusão, alteração e remoção. A 404 mediu 72.697 bytes. Não houve publicação. Próxima etapa controlada em p1l1 com projeção p1.

## Ativação do perfil de transição no produto

Em 17/12/2026, após o aceite da confirmação em `c2d84ad`, a configuração passa a ler p1l1 e publicar também p1. O ZIP de ensaio 4EFCA582AF2A229CD10A98EF008BE724336254BC48A01238AF3224F0078E524F entregou seis entradas. A CLI extraída preservou o manual, a inclusão, a alteração e a remoção nas duas projeções. Passaram sete cenários de confirmação da CLI empacotada com transporte simulado e a verificação da raiz. A nova 404 mediu 72.721 bytes.

Executados os scripts incorporados nas duas páginas extraídas dos ZIPs de ensaio, em Node com DOM e HTTP simulados. Quatorze tentativas, um GET cada, sem consulta ao outro formato. Os dois leitores resolveram inclusão e alteração, impediram navegação após remoção e com destino proibido, leram cadastro manual anterior, singleton com barra e manual aninhado. Esta prova não cobre browser real nem cache do host. Manter a projeção p1 durante a transição. Nenhum release ou deploy foi efetuado nesta etapa.

## Prova de recuperação e medição em 17/12/2026

A admissão recusou o critério de edição `acceptance_arg` em modo de sequência antes de criar job. Confirmada fila vazia, o Supervisor removeu esse campo e preservou as asserções. O job de recuperação `9fbec230-fd3b-419e-8c4b-067c3595dab2` executou apenas `conferir_transicao`, sem inferência, com exit 0 e stderr vazio. Q8S 10/10 na revisão 1 pela execução determinística solicitada. O Git do recibo e o checkout coincidiram, limpos em `6167923`, nenhum commit do Worker. A prova exercitou perfis único e duplo, dados antigos e incompletos, remoção total e parcial, respostas alternadas, recuperação por atualização, rede transitória e indisponibilidade persistente. Conferiu uma leitura de HEAD, reconsulta de ambos os perfis após falha e ausência de escrita de resposta nas doze tentativas sem sucesso. Transporte simulado, sem validar Pages real.

O roteiro `CaminusURI/tests/ensaios/medir-shards.mjs` (blob `657960f28140c6b9030f4e0ffa44a596227d62b4`) assume envelope em todos os arquivos e um único layout. Pendente atualizar na raiz própria. O Supervisor mediu os dois layouts em memória com os módulos de produção e as [duas amostras do RCF](../../../../_i.rcf/planejamento.md#medição-de-compactação-em-urls-públicas). Mesmos recortes e digests SHA-256 das 445 URLs do encurtador e das 474 do Hacker News. Nenhum destino foi visitado. Para n arquivos ocupados, URL de índice i recebe o valor 256 × piso(i/n) + (i mod n). Conferidos caminho, expansão zlib independente por Node e recuperação exata de 3.676 destinos contando ambas as ocupações e layouts.

| Fonte | n | Layout | Bytes dos shards | Bytes só de URLs codificadas | Redução com tabela | P50 / P95 / máximo por consulta em bytes |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| Encurtador | 12 | p1l1 | 18.241 | 16.938 | 47,52% | 1.461 / 2.193 / 2.193 |
| Encurtador | 12 | p1 | 18.412 | 16.938 | 47,52% | 1.475 / 2.208 / 2.208 |
| Encurtador | 256 | p1l1 | 30.283 | 26.851 | 17,31% | 116 / 186 / 831 |
| Encurtador | 256 | p1 | 33.527 | 26.868 | 17,25% | 128 / 197 / 846 |
| Hacker News | 12 | p1l1 | 15.655 | 14.177 | 48,77% | 1.322 / 1.471 / 1.471 |
| Hacker News | 12 | p1 | 15.828 | 14.177 | 48,77% | 1.337 / 1.487 / 1.487 |
| Hacker News | 256 | p1l1 | 25.502 | 21.815 | 21,70% | 105 / 161 / 190 |
| Hacker News | 256 | p1 | 28.916 | 21.859 | 21,54% | 117 / 174 / 202 |

Corpos sem compressão HTTP, uma consulta por código. Percentis pelo posto superior. Para a redução, somar à seção isolada de URLs a tabela de 276 bytes uma vez por linha e comparar com os 32.804 ou 28.212 bytes canônicos. A seção usa a forma física do shard, JSON direto ou zlib nível 6. A 404 de 72.721 bytes já inclui o leitor e as tabelas. O ganho de 40% permanece pendente na ocupação esparsa de um ou dois registros, que oferece pouca repetição. A distribuição densa aumenta o P95 por consulta e não justifica trocar o módulo de roteamento sem avaliar a carga real.

## Guia de arquitetura em 17/12/2026

O job `ca4f77fa-3552-4f43-82f1-e400960f53dd` confirmou a admissão de escrita após a prova determinística. Leu o guia e a configuração uma vez. Foram recusadas a leitura de outro guia, uma chamada de comando e a edição por caminho absoluto. A edição relativa corrigiu ~A, mas aplicou o mesmo caminho à rota manual. O teste saiu com código 1 na afirmação de envelope universal. WORKER_INCOMPLETE em 284,295 s, 27 threads, 14.051.033.088 bytes de RAM disponíveis e 2.411 MiB livres na GPU na última medição. Git determinístico confirmado, apenas o guia modificado. Q8S 3/10 registrada na revisão 1.

O Supervisor conferiu as duas rotas nos dois perfis, preservou a projeção correta de ~A, corrigiu a linha manual e restringiu o envelope do banco ao leitor antigo. O verificador do despacho passou e rejeitou as duas mutações de caminho. Ambos os links locais da introdução existem. O guia detalhado do banco ainda precisa distinguir o vetor de compatibilidade do perfil ativo.

## Vetores dos layouts em 17/12/2026

O job `bb99adba-2aa4-4f2f-8b5f-e2305d8345f9` alterou apenas o guia do banco sobre `c812594`, conforme o Git determinístico. Após ler o alvo, teve duas leituras adicionais e a edição absoluta recusadas. A edição relativa incluiu a árvore dupla e o vetor literal correto, mas omitiu os caminhos completos e atribuiu envelope ao arquivo ativo. O comando `conferir_banco` saiu com código 1 na verificação dos caminhos. WORKER_INCOMPLETE em 572,631 s, última capacidade de 27 threads, 14.101.024.768 bytes de RAM disponíveis e 2.372 MiB livres na GPU. Q8S 5/10 registrada na revisão 1.

Mantidos os exemplos válidos. O Supervisor corrigiu os caminhos e o escopo do envelope, conferiu o vetor manual de montagem e mediu os quatro candidatos de cada arquivo. Passaram o verificador original, os controles de troca de layouts, a leitura dos destinos e a conferência dos dezesseis tamanhos da tabela contra os serializadores. Os quatro mínimos coincidiram com o gerador do produto. O programa de exemplo ainda gera só p1. Estender o exercício preservando a consulta reversa e o filtro.

## Programa do guia em 17/12/2026

O job `1255e890-955e-4c45-b98f-5d879a6249d6` editou apenas o guia do banco, conforme o Git determinístico. Leu o alvo e passou em `conferir_exemplo`, que somente compila e confere a estrutura. A execução isolada em Node 22.21.0 confirmou as consultas e a proteção contra sobrescrita, mas encontrou dois envelopes p1 nos caminhos p1l1. Q8S 5/10 registrada na revisão 1. O Supervisor preservou a escrita exclusiva, a expansão limitada e os caminhos, corrigiu a serialização e a leitura das listas e atualizou as instruções. O exemplo extraído passou nas três consultas e recusou reexecução sobre os arquivos existentes. Os quatro arquivos coincidiram byte a byte com o gerador (52 e 21 bytes em p1l1, 68 e 37 em p1). O teste estrutural também passou após a correção.
