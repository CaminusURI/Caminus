# Integração de produção do Caminus

Solicitação de 8 de dezembro de 2026. A [fonte original](../../requests/FT-001/request.md) registra a aprovação visual, o [primeiro adendo](../../requests/FT-001/adendo-01.md) confirma a retomada e o [segundo](../../requests/FT-001/adendo-02.md) determina commit e push a cada evolução. O [RCF](../../../../RCF.md) define os contratos de produto.

| Ordem | Unidade | Evidência para aceitar |
| --- | --- | --- |
| 1 | Canonização compartilhada por gestão e leitor | Vetores independentes para destinos aceitos e rejeitados, estabilidade da serialização e preservação de query e fragmento |
| 2 | Configuração, classificação de rotas e derivação dos shards | Casos manuais, banco, reservas, limites e inteiros de 64 bits a partir do perfil |
| 3 | Dados públicos e compactação | Envelope mínimo, ida e volta exata, descompactação JavaScript limitada, medidas por ocupação |
| 4 | Resolvedor e interfaces aprovadas | Modelo e NOSCRIPT editáveis, bundle inline, uma consulta por tentativa válida, navegação e erros verificados no navegador |
| 5 | Gestão e automação de Issues | Provas de autoria, unicidade, alocação e lacunas, revisão concorrente, idempotência e reconciliação |
| 6 | Build, prévia local, publicação e documentação | Artefatos reproduzíveis e segregados, dev-live e publish, guias e workflows exercitados |
| 7 | Aceite integrado | Conferir a matriz de verificação, distinguir os ensaios locais dos obtidos no host e verificar o SHA entregue |

A supervisão revisa o resultado de cada unidade e registra sua evolução no Git. O hook do Desktop pertence à instalação local. Cada despacho recebe somente os arquivos e permissões da unidade em execução.

### Unidade 1 · primeira tentativa

O LocalWorker deixou `produto/src/destino.ts` com as duas funções pedidas. O estado Git determinístico indicava `?? produto/`. A inspeção confirmou um único arquivo e a ausência da suíte solicitada. A execução terminou em `WORKER_INCOMPLETE` na etapa 17 após 5.715.457 ms. O diagnóstico registrou quatro ações consecutivas sem progresso, incluindo uma tentativa de comando rejeitada. A última listagem repetia informação disponível. Na última compactação, o contexto passou de 22.798 para 22.205 tokens em uma janela de 32.768.

Oito verificações da supervisão produziram três resultados esperados e cinco divergências. O código preservou a serialização dos dois controles positivos e rejeitou credenciais vazias. Aceitou espaço literal e escapes percentuais finais incompletos, rejeitou arroba legítima fora da autoridade e normalizou uma entrada que o leitor deveria rejeitar. Q8S registrado com nota 3/10, revisão 1. A suíte independente ampliada em `testes/destino.test.mjs` tem 49 testes, dos quais 37 passaram e 12 falharam na implementação parcial, em Node 22.21.0. A branch de trabalho preserva essa linha de base até o aceite.

A falha funcional é reproduzível no código do Caminus. A hipótese operacional é que a repetição da inspeção consumiu o restante da tentativa. O diagnóstico não demonstrou indisponibilidade da instalação ou falta de memória. A consulta em modo de leitura à fonte do LocalWorker retornou zero Issues no catálogo acessível e índice de recusas ausente. A retomada restringe a escrita a `produto/src/destino.ts`, com testes já existentes, caminho conhecido e comando de aceite autorizado por ID. A integração com o navegador pertence à unidade 4.

### Unidade 1 · segunda tentativa

O retorno de 8 de dezembro de 2026 às 06:31:43 UTC registrou `WORKER_INCOMPLETE` e somente `produto/src/destino.ts` modificado. O diff confirmou duas correções aproveitáveis, a igualdade estrita da grafia canônica e a rejeição de escapes percentuais truncados. A supervisão executou a mesma suíte em Node 22.21.0. Dos 49 testes, 44 passaram e cinco falharam, três para arrobas fora da autoridade e dois para espaço ASCII literal. O Q8S foi registrado com nota 5/10, revisão 1.

| Tentativa | Escopo | Tempo | Capacidade na última medição | Encerramento |
| --- | --- | --- | --- | --- |
| Primeira | Implementar e testar em dois arquivos | 95 min 15 s | 27 threads, 8,54 GiB de RAM disponível, 2.080 MiB livres na GPU | Etapa 17, quatro ações sem progresso |
| Segunda | Corrigir um arquivo com suíte existente | 12 min 33 s | 27 threads, 7,43 GiB de RAM disponível, 3.106 MiB livres na GPU | Etapa 8, quatro leituras sem progresso após erro de edição e uma releitura útil |

A última compactação da segunda tentativa passou de 18.627 para 14.324 tokens em uma janela de 24.576. O diagnóstico não inclui a causa interna do erro de edição nem um perfil contínuo de recursos. A hipótese é que o Worker perdeu a referência para a próxima edição após modificar o arquivo. O bloqueio por repetição está documentado e os cinco defeitos de comportamento são reproduzíveis no consumidor. A nova consulta à fonte retornou zero Issues acessíveis e índice de recusas ausente. A supervisão preserva o diff, aplica diretamente a delimitação de autoridade e o limite ASCII já definidos no RCF e executa os testes. A próxima unidade cognitiva trata da conversão posicional de códigos.

### Aceite da canonização

A supervisão aplicou as duas regras restantes ao componente original da URL antes do parsing. Os 49 vetores passaram em Node 22.21.0, Node 24.22.3 e Chromium 148.0.7778.96, com o mesmo arquivo de expectativas. A unidade cobre a conversão para o destino canônico e a validação estrita da grafia armazenada. A proibição de laços depende da configuração de rotas e a navegação efetiva será verificada no resolvedor integrado.

### Unidade 2 · escrita dos dígitos posicionais

O LocalWorker criou `produto/src/codigo-posicional.ts` e executou os vetores autorizados. O recibo identificou o arquivo novo e zero commits. Sete referências independentes obtidas por agrupamento binário de seis bits confirmaram a representação do perfil inicial, inclusive no máximo de 64 bits. A revisão reproduziu uma divergência para um alfabeto customizado: o Worker contou unidades UTF-16 ao validar o comprimento do dígito. Q8S 8/10, revisão 1. A supervisão corrigiu a contagem de pontos de código e incluiu regressão com um dígito fora do plano básico. A suíte passou nos 52 testes em Node 22 e 24 e as fontes do produto passaram na verificação TypeScript estrita.

A próxima unidade implementa a leitura posicional canônica usando o alfabeto e o limite fornecidos pelo perfil. A classificação da rota, o prefixo de modalidade e a alocação permanecem responsabilidades separadas.

### Unidade 2 · leitura dos dígitos posicionais

O retorno do LocalWorker comprovou a execução de `aceite_leitura` e uma alteração em `produto/src/codigo-posicional.ts`, sem commit do Worker. A supervisão conferiu por cálculo independente os 4.096 primeiros valores, o máximo de 64 bits e o primeiro excedente. A entrega rejeitava um zero válido quando seu símbolo ocupava duas unidades UTF-16. Também duplicava a validação do alfabeto e copiava o código inteiro antes de testar o limite. Q8S 7/10, revisão 1.

A supervisão corrigiu a comparação do zero por ponto de código, passou a iterar a string diretamente e compartilhou o mapa de dígitos entre escrita e leitura. Os 54 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. A próxima unidade usa o valor decodificado para determinar o caminho público do shard.

### Unidade 2 · perfil inicial dos shards

Na tentativa de entregar o perfil e a função juntos, o Worker consultou a norma e o código posicional, tentou o comando de aceite e voltou a ler arquivos já inspecionados. O comando foi recusado por pré-condição. O Git determinístico de 8 de dezembro de 2026 às 07:30:47 UTC e a inspeção local confirmaram a árvore limpa e os dois arquivos ausentes. Q8S 2/10, revisão 1. A exploração identificou o perfil normativo e a função posicional já disponível.

O encerramento foi `WORKER_INCOMPLETE` na etapa 12, após 16 min 51 s e quatro ações consecutivas sem progresso. A última medição registrou 27 threads, 7.608.516.608 bytes de RAM disponível e 3.089 MiB livres na GPU. A compactação anterior reduziu o contexto de 27.955 para 24.594 tokens em uma janela de 32.768. A causa interna da pré-condição não foi registrada. A hipótese é que o Worker tentou validar antes de escrever. Os dados disponíveis não demonstram esgotamento de recursos nem defeito da instalação. A fonte retornou zero Issues acessíveis e não tinha índice de recusas.

A supervisão transcreveu o perfil `p1` do RCF em `config/caminus.json`. A retomada separa a função em um único arquivo novo e fornece uma suíte com caminhos esperados independentes. A publicação do resolvedor e o esquema completo da configuração seguem nas unidades de integração.

### Unidade 2 · derivação dos caminhos

A segunda tentativa, restrita a um arquivo, gravou `produto/src/shard.ts` no passo 5. O Git determinístico de 8 de dezembro de 2026 às 07:46:53 UTC e o checkout confirmaram esse arquivo novo. O comando de aceite retornou a classe `invalid_or_disallowed`. Após reler o código e os testes, o Worker encerrou no passo 11 por quatro ações sem progresso. O retorno não especifica a causa interna da rejeição do comando. A hipótese operacional é que a repetição das leituras substituiu a correção ou o diagnóstico depois dessa rejeição.

A tentativa durou 787.999 ms, após os 1.011.003 ms da tentativa anterior com dois arquivos. A última medição registrou 27 threads, 7.860.826.112 bytes de RAM disponível e 3.113 MiB livres na GPU. A última compactação passou de 21.221 para 16.806 tokens em uma janela de 24.576. A fonte retornou zero Issues acessíveis e índice de recusas ausente. Não há evidência de esgotamento de recursos ou defeito da instalação.

Na revisão do código entregue, o teste de distribuição das 10 mil emissões passou e os dois outros testes positivos falharam pela ausência do ponto antes da extensão. A leitura do laço de largura comprovou que uma base unitária aceita ficaria presa na multiplicação por um; esse cenário não foi executado na versão parcial. A validação também admitia uma contagem de buckets além do limite inteiro seguro. Q8S 4/10, revisão 1. A supervisão preserva a entrega na branch, aplica as regras do perfil e reutiliza o codificador posicional já aceito para concluir a unidade.

A correção delimitou os componentes de caminho, validou a quantidade segura de buckets e o alfabeto antes do cálculo e usou aritmética inteira até a formatação pelo codificador comum. Os quatro testes de shard passaram, incluindo os seis caminhos do RCF, a simulação de expansão, um perfil alternativo e as 10 mil emissões. No perfil inicial, 16 arquivos receberam 40 registros cada e 240 receberam 39. Os 58 testes passaram em Node 22 e 24 e as fontes passaram na verificação TypeScript estrita. A distribuição mede alocações simuladas; bytes transferidos serão medidos com shards empacotados.

### Unidade 2 · classificação do pathname

O job de classificação conjunta terminou em `WORKER_INCOMPLETE` em 8 de dezembro de 2026 às 07:57:36 UTC, no passo 4, após 413.921 ms. O Git determinístico e a inspeção local confirmaram a árvore limpa em `2e64159` e a ausência de `rotas.ts`. As leituras identificaram a configuração e as duas dependências para o banco. Quatro releituras sem progresso encerraram o job antes da escrita e do aceite. Q8S 2/10, revisão 1.

A última compactação reduziu o contexto de 30.771 para 25.344 tokens, ainda 768 acima da janela declarada. O diagnóstico mediu 27 threads, 7.690.498.048 bytes de RAM disponível e 3.121 MiB livres na GPU. A hipótese é que o volume de exploração prejudicou a passagem à edição. A causa de encerramento registrada foi repetição. A consulta à fonte retornou zero Issues acessíveis e índice de recusas ausente. Não foi demonstrado defeito de infraestrutura. Os dois trabalhos anteriores sobre shards duraram 1.011.003 e 787.999 ms; a separação em um único arquivo permitiu preservar a entrega parcial daquele segundo trabalho.

A supervisão compôs a extração da base e a localização do código do banco com o decodificador e a derivação de shards já aceitos. Os quatro testes dessa parte verificam montagem, reservas, grafias inválidas, caixa, limites e caminhos normativos. Os 62 testes passaram em Node 22 e 24 e o TypeScript passou em modo estrito. A normalização do código manual é uma unidade independente, sem consultas, montagem de pathname ou dependência do banco. A seleção final das modalidades e a contagem de GETs no navegador aguardam a integração.

### Unidade 2 · modalidade manual e seleção do arquivo

A segunda tentativa de classificação recebeu somente a normalização manual, com os testes e o chamador já preparados. O recibo de 8 de dezembro de 2026 às 08:08:29 UTC registrou seis leituras em 429.422 ms, sem escrita nem comando. As duas primeiras recuperaram a suíte e a configuração. As quatro seguintes repetiram esses arquivos e acionaram o bloqueio por ausência de progresso. A árvore estava limpa em `795330b` e a suíte confirmou `ERR_MODULE_NOT_FOUND` para `codigo-manual.ts`. Q8S 2/10, revisão 1. O job anterior de classificação conjunta havia durado 413.921 ms.

A última medição registrou 27 threads, 7.875.473.408 bytes de RAM disponível e 3.127 MiB livres na GPU. A compactação passou de 15.627 para 13.621 tokens em uma janela de 24.576. A repetição ocorreu mesmo com o último contexto abaixo do limite. As ações observadas não testaram a escrita. A causa interna da escolha de repetir leituras permanece indeterminada. Na fonte do LocalWorker, a consulta retornou zero Issues acessíveis e o índice de recusas estava ausente.

A intervenção da supervisão limitou-se à normalização manual que impedia o carregamento do classificador. Ela usa os conjuntos, reservas e limites do perfil, normaliza apenas A–Z e admite uma barra terminal. Os 66 testes passaram em Node 22 e 24, as fontes passaram em TypeScript estrito e 11 vetores de pathname no Chromium 148 confirmaram a escolha de arquivo ou a rejeição. O próximo contrato de dados é a leitura da tupla literal vinculada à própria pasta. A consulta HTTP e o redirecionamento serão exercitados na integração do resolvedor.

### Unidade 3 · leitor do envelope manual

O recibo de 8 de dezembro de 2026 às 08:33:15 UTC e o Git identificaram um arquivo novo, `produto/src/dados-manual.ts`. O Worker verificou a identidade, as versões, a cardinalidade, a correspondência da pasta e a URL canônica. Antes de qualquer ajuste, o bundle isolado preservou a URL e rejeitou 12 entradas incompatíveis. A execução direta em Node reproduziu `ERR_MODULE_NOT_FOUND`: o import apontava para `destino.js`, enquanto o módulo compartilhado está em `destino.ts`. Q8S 7/10, revisão 1.

O job durou 1.267.643 ms e encerrou no passo 19 com quatro ações sem progresso após a escrita no passo 15. O comando retornou a classe `precondition`. A falha de importação é comprovada no Caminus; o recibo não estabelece a causa interna da pré-condição do LocalWorker. A última medição registrou 27 threads, 7.767.289.856 bytes de RAM disponível e 3.124 MiB livres na GPU. A compactação passou de 15.977 para 15.391 tokens na janela de 24.576. A consulta de leitura à fonte retornou zero Issues acessíveis e índice de recusas ausente.

A correção preservou as verificações do Worker e alinhou o import às demais fontes TypeScript. O leitor passou no teste do bundle e na suíte de 69 testes em Node 22 e 24. A verificação TypeScript estrita passou. A próxima unidade limita a leitura incremental do corpo de uma resposta já recebida. A supervisão fará a verificação determinística diretamente para separar a escrita do módulo da etapa de execução que se repetiu no job anterior.

### Unidade 3 · limite do corpo recebido

O job encerrado em 8 de dezembro de 2026 às 08:44:19 UTC entregou `produto/src/corpo-resposta.ts`. O Git confirmou esse único arquivo novo. O Worker realizou a escrita e a leitura do arquivo. Os testes ficaram a cargo da supervisão, conforme o despacho. Antes do ajuste, um de sete testes passou. O laço terminava ao esgotar o saldo, mesmo com outro bloco ou erro ainda por receber. Um corpo de dois bytes com limite de um retornou apenas o primeiro byte como sucesso. Também houve divergências com limite inteiro inseguro, cancelamento pendente ou rejeitado e blocos que compartilhavam um buffer reutilizado. Q8S 4/10, revisão 1. A reprodução identificou defeitos no leitor do Caminus.

A correção espera o fim do corpo para aceitar o conteúdo, rejeita o primeiro bloco excedente antes de retê-lo, dispara o cancelamento sem aguardar sua conclusão e copia cada bloco admitido. A suíte passou nos 76 testes em Node 22 e 24; a verificação TypeScript estrita passou. No Chromium 148 o leitor preservou os bytes no limite exato e rejeitou um byte adicional com `RangeError`, cancelamento iniciado e lock liberado mesmo com o cancelamento pendente. O leitor opera sobre uma resposta já recebida. A próxima unidade interpreta o corpo JSON textual conforme o tipo de conteúdo e a codificação UTF-8.

### Unidade 3 · interpretação do JSON textual

O recibo de 8 de dezembro de 2026 às 08:57:35 UTC identificou um arquivo novo, `produto/src/json-publico.ts`, sem commit. A inspeção local confirmou a árvore descrita no recibo. O Worker usou decodificação UTF-8 fatal e uma chamada a `JSON.parse`. A afirmação de aceite integral não se confirmou. O código exigia quatro caracteres de espaço literais antes de `[`, inclusive para arquivos compactos; o ramo de MIME rejeitava os tipos genéricos; o reconhecimento de `+json` admitia nomes malformados e o texto sofria uma segunda remoção de BOM. Cinco de seis grupos de testes falharam na entrega original. A hipótese para a restrição de prefixo é a interpretação de “quatro espaços JSON” como uma quantidade fixa de caracteres. Q8S 4/10, revisão 1. A consulta de leitura à fonte retornou zero Issues acessíveis e índice de recusas ausente. As divergências foram reproduzidas no código do consumidor.

A supervisão corrigiu a essência MIME e a verificação do primeiro token. O decodificador consome apenas o BOM inicial e preserva o restante do texto para o parser. Os testes conferiram espaço, tabulação, CR e LF opcionais; aceitação de JSON compacto, tipos genéricos e sufixo estruturado; rejeição de HTML, duplo BOM e UTF-8 inválido antes do parser; e uma chamada para o texto integral aceito. Os 82 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. No Chromium 148, um array UTF-8 com acentos sob `text/plain` foi aceito, e os casos HTML e UTF-8 inválido foram rejeitados, com uma só chamada ao parser nos três casos combinados. A próxima unidade faz a consulta de mesma origem para o caminho já classificado.

### Unidade 3 · consulta HTTP de mesma origem

O job terminou em `WORKER_INCOMPLETE` em 8 de dezembro de 2026 às 09:08:20 UTC, após 449.542 ms. O Git determinístico e o checkout confirmaram a árvore limpa em `c8ca56a`. O Worker identificou o classificador e o leitor de corpo, mas voltou a listar a pasta e a ler `destino.ts`. O passo 10 encerrou a tentativa após quatro ações sem progresso. O arquivo `consulta.ts` estava ausente. Q8S 2/10, revisão 1.

A última medição registrou 27 threads, 7.630.962.688 bytes de RAM disponível e 3.139 MiB livres na GPU. A compactação passou de 14.260 para 13.381 tokens na janela de 24.576. A repetição aconteceu com o contexto abaixo do limite medido; a causa da escolha de repetir leituras permanece indeterminada. A consulta à fonte retornou zero Issues acessíveis e índice de recusas ausente. O recibo não demonstrou falha de escrita, rede ou infraestrutura.

A supervisão separou o transporte do tratamento de status e aplicou ao caminho classificado as opções de Fetch definidas no RCF. A suíte de 85 testes passou em Node 22 e 24 e as fontes passaram em TypeScript estrito. Um servidor HTTP temporário em loopback contou os pedidos de Chromium 148. A rota `/Guia/` obteve a URL literal completa com um único GET a `/guia/data.json`. A 404 manteve o corpo legível, a 302 não gerou acesso ao destino do redirecionamento e o cancelamento de uma consulta em andamento propagou `AbortError`. O servidor recebeu um GET em cada uma das quatro tentativas, sem cookies mesmo com um cookie disponível na página. A entrada de outra origem foi rejeitada antes da rede. O teste terminou na obtenção do destino e não exercitou navegação por `location.replace` nem hospedagem no Pages.

### Unidade 3 · identificação da página de erro

O recibo do job b2cd1c78-1f9f-4687-a34e-47442c171abc registrou `produto/src/pagina-erro.ts` como arquivo novo sem commit. A inspeção do checkout confirmou esse estado. Dos seis testes independentes, quatro passaram na entrega original. A busca encontrou o marcador dividido entre blocos e respeitou o limite em bytes UTF-8. O cancelamento dependia de receber mais bytes que o saldo e o MIME era comparado por prefixo. Essas condições no código do consumidor explicam as duas falhas. Q8S 7/10, revisão 1. A consulta à fonte retornou zero Issues acessíveis e o índice local de decisões recusadas estava ausente.

A versão corrigida usa um buffer de 1.024 bytes, cancela assim que o preenche e compara a essência MIME completa. Os testes também cobrem cancelamento pendente ou rejeitado, corpo ausente e propagação do erro original de leitura. Os 91 testes passaram em Node 22 e 24. A verificação TypeScript estrita passou. A próxima unidade usa o status e o corpo da mesma resposta para distinguir ausência, falha HTTP, HTML e dados antes de entregar o conteúdo ao leitor do formato.

### Unidade 3 · tratamento do status HTTP

O job e23404f0-8e4f-48bf-9e01-3860503ead27 leu o contrato do resolvedor e o classificador de páginas de erro. Encerrou em WORKER_INCOMPLETE no passo 8 após 402.910 ms. As últimas quatro ações alternaram a leitura do mesmo módulo e a listagem de sua pasta. O estado Git determinístico e o checkout mostraram main limpa em 6499833. O arquivo solicitado estava ausente. Q8S 2/10, revisão 1.

A última medição registrou 27 threads, 7.465.881.600 bytes de RAM disponível e 3.123 MiB livres na GPU. A compactação reduziu o contexto de 20.780 para 19.459 tokens em uma janela de 24.576. O encerramento ocorreu pelo limite de repetição. O motivo interno da repetição permanece indeterminado. A fonte da integração retornou zero Issues acessíveis e o índice de recusas estava ausente. O recibo não registrou erro de permissão, de rede ou de escrita. Para reduzir a necessidade de exploração, a supervisão separou os ramos que dependem do status do ramo que precisa distinguir HTML e dados durante a leitura.

O tratamento de status reutiliza a inspeção limitada da 404/410; preserva o corpo de uma 200 para o leitor seguinte e inicia o descarte dos demais status sem esperar a origem. Os 95 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. Em Chromium 148, com objetos Response locais, uma 404 com marcador retornou ausência com origem identificada, uma 503 descartou o corpo sem ler blocos e uma 200 preservou os três bytes binários de entrada. A leitura e classificação do corpo 200 continua pendente.

### Unidade 3 · consumo da resposta 200

O job 19d963da-73bb-462f-b198-5b2ec79599e8 localizou os módulos de status, prefixo HTML e leitura limitada. O recibo registrou WORKER_INCOMPLETE na fase de resultado das ferramentas, no passo 5, após 429.537 ms. As quatro últimas ações releram os mesmos dois arquivos. O Git do recibo e o checkout coincidiram em uma árvore limpa em 9044698. O arquivo solicitado estava ausente. Q8S 2/10, revisão 1.

A medição final registrou 27 threads, 7.644.082.176 bytes de RAM disponível e 3.130 MiB livres na GPU. O contexto caiu de 15.060 para 13.578 tokens em uma janela de 24.576. A repetição de leituras voltou a acionar o limite mesmo após a separação do status. A causa interna da escolha dessas ações segue indeterminada. As leituras registradas tiveram sucesso. A fonte da integração retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão dividiu a composição em inspeção do prefixo e continuação no mesmo leitor. O coletor limitado existente recebe os bytes iniciais e a sobra do bloco que cruzou a fronteira. Um corpo HTML é identificado antes de aplicar o limite dos dados. A suíte passou nos 101 testes em Node 22 e 24 e o TypeScript passou em modo estrito. Um servidor de loopback contou um GET por caso no Chromium 148.0.7778.96. A resposta binária preservou os 3.061 bytes, uma 200 com HTML grande foi identificada pelo marcador, a 404 retornou ausência com o mesmo marcador e o corpo binário acima do limite produziu RangeError. O primeiro ensaio foi bloqueado pela política de rede do sandbox; a execução autorizada em loopback confirmou os quatro resultados.

O próximo despacho muda o domínio da implementação para o leitor puro do shard literal v1. O escopo é um arquivo e a validação compreende a tupla solicitada e os registros vizinhos, incluindo os que vêm depois dela. O ensaio em loopback cobre o transporte e a classificação do corpo; navegação, compactação e publicação permanecem no plano.

### Unidade 3 · resolução de um shard literal

O job 572522e8-47fd-4dac-8e6c-07ca5bd10e10 consultou o leitor manual, a canonização, as rotas e as funções de distribuição. Terminou em WORKER_INCOMPLETE na etapa 4 após 413.781 ms. As quatro últimas ações repetiram leituras. O Git do recibo e a inspeção local mostraram main limpa em bf3c0a0, sem dados-shard.ts. Q8S 2/10, revisão 1.

A última medição registrou 27 threads, 7.548.116.992 bytes de RAM disponível e 3.132 MiB livres na GPU. A compactação reduziu o contexto de 21.508 para 14.145 tokens em uma janela de 24.576. A repetição voltou a ocorrer com um leitor puro e um único arquivo solicitado. As leituras tiveram sucesso. A causa interna da repetição permanece indeterminada. A fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão separou a validação do envelope e dos pares literais, comum às duas modalidades, da conferência de ordem, destinos únicos e pertinência ao shard. O leitor confere os vizinhos após a chave encontrada. A suíte de 106 testes passou em Node 22 e 24 e o TypeScript passou em modo estrito. Em Chromium 148.0.7778.96, o servidor local registrou um GET para /_s/p1/0/0.json por tentativa. O código presente preservou caminho escapado, query repetida e fragmento vazio. O código ausente retornou null com shard íntegro. Um código de outro bucket após a chave encontrada causou TypeError. A navegação e a 404 de produção seguem pendentes.

A próxima unidade transforma a composição de rota, GET, classificação HTTP e leitura do registro literal já exercitada no navegador em ponto de entrada de dados para a interface. O retorno distingue rota inválida, ausência em shard íntegro, arquivo ausente, HTML, falha HTTP e destino localizado. Essa unidade não publica nem inicia navegação.

### Unidade 4 · entrada de resolução literal

O job bb34e7cf-56ee-42b2-a0cf-2daf98619a18 leu os módulos das duas modalidades e da resposta HTTP. Terminou na etapa 4 após 885.018 ms em WORKER_INCOMPLETE. As quatro últimas leituras repetiram informação. O Git do recibo e o checkout mostraram main limpa em f46cca2, sem resolver-rota.ts. Q8S 2/10, revisão 1.

A medição final registrou 27 threads, 7.666.606.080 bytes de RAM disponível e 3.127 MiB livres na GPU. O contexto passou de 20.868 para 17.030 tokens, em janela de 24.576. O diagnóstico identifica a repetição de leituras como causa do encerramento. Não há medição que explique por que o Worker voltou às mesmas dependências. A consulta de leitura na fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente. O bloqueio ocorreu antes da escrita. A consulta ao Git confirmou a ausência de efeitos.

A supervisão preservou a composição já exercitada e separou a entrada de dados da decisão de navegar. O teste de integração no repositório usa servidor local e conta os pedidos por tentativa. Quatro rotas inválidas produziram zero consultas e onze tentativas válidas fizeram um GET cada, inclusive nas respostas de erro e nos dados corrompidos. A primeira execução esbarrou no bloqueio de conexão a loopback do sandbox. Com a permissão de loopback, os 108 testes passaram em Node 22 e 24. A verificação TypeScript estrita passou. O Chromium 148.0.7778.96 confirmou o ponto de entrada compilado em quatro casos: zero GET para rota inválida, um GET cada para a rota manual, a chave presente e a chave ausente do shard.

A próxima unidade cognitiva separa a prevenção de laços da leitura dos dados. Recebe o destino e as montagens da publicação, usa a classificação local de caminhos e não precisa acessar rede, DOM ou os leitores de corpo. O despacho inclui verificação TypeScript delimitada para o novo arquivo.

### Unidade 4 · identidade da publicação para prevenção de laços

O job 70a92b1e-ccf8-4895-925f-fc9ff48e393a terminou em WORKER_INCOMPLETE na etapa 5 após 479.408 ms. Localizou a canonização, as rotas e a gramática manual. As quatro últimas ações repetiram leituras de rotas.ts e destino.ts. O recibo e o checkout mostraram main limpa em c157ed1. O módulo lacos.ts estava ausente e o recibo não demonstrou execução de tipar-lacos. Q8S 2/10, revisão 1.

Na última medição havia 27 threads, 7.322.058.752 bytes de RAM disponível e 3.115 MiB livres na GPU. A compactação reduziu o contexto de 16.554 para 14.110 tokens em janela de 24.576. O encerramento ocorreu pelo limite de repetição antes da escrita. A hipótese de que autorizar a tipagem seria suficiente para levar a unidade à verificação não se confirmou; o Worker nem chegou a essa etapa. A causa interna das releituras permanece indeterminada. A consulta de leitura na fonte retornou zero Issues acessíveis e o índice de recusas estava ausente.

A supervisão separou a identificação das bases da classificação dos seus caminhos. O módulo montagens.ts converte a URL em caminhos relativos à publicação por origem atual e aliases fornecidos. Confere fronteira de segmento, portas e ponto DNS terminal e preserva os escapes do caminho. O mesmo endereço pode estar em mais de uma base configurada. Os 112 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. No Chromium 148.0.7778.96 um alias de subpasta sob HTTP com porta padrão e ponto DNS terminal reproduziu o caminho esperado; uma subpasta vizinha e uma porta divergente ficaram fora; o caminho com %2F foi preservado. O ensaio usou aliases de teste.

A próxima unidade fica restrita à classificação do caminho já relativo à publicação dentro de rotas.ts, com os auxiliares e tipos do próprio arquivo. A conexão entre essa classificação, a página atual e a navegação continua pendente. Esta entrega ainda não habilita redirecionamento.

### Unidade 4 · bloqueio de laços no resolvedor literal

O job 56339519-d598-40f6-993e-104210ec28e3 leu rotas.ts, shard.ts e codigo-manual.ts. Terminou em WORKER_INCOMPLETE no passo 5, após 444.567 ms. As quatro últimas ações repetiram leituras já concluídas. O Git determinístico e o diff local mostraram main limpa em cf27130 e a ausência de caminhoDoResolvedor. Q8S 2/10, revisão 1.

A medição final registrou 27 threads, 7.604.817.920 bytes de RAM disponível e 3.113 MiB livres na GPU. A compactação passou de 17.570 a 14.474 tokens numa janela de 24.576. Restringir a edição a uma função em arquivo existente não evitou o bloqueio por repetição. A causa interna das releituras permanece desconhecida. A consulta na fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão separou a identificação de caminhos pela gramática existente da comparação com as bases já verificadas. O ponto de entrada literal aplica a decisão antes de oferecer a URL ao chamador. A consulta de gestão do Pages retornou o domínio caminus.jcem.pro. Uma consulta HEAD de verificação ao endereço padrão https://jeancarloem.github.io/Caminus/ recebeu 301 com Location http://caminus.jcem.pro/. Esses dois endereços-base constam na configuração central; essa verificação de implantação não faz parte da resolução no cliente.

Os 114 testes passaram em Node 22 e 24 e o TypeScript passou em modo estrito. O ensaio HTTP local verificou um único GET também quando o registro manual retorna à própria rota e quando o shard aponta para dados de um alias. No Chromium 148.0.7778.96, com Fetch controlado, o ponto de entrada bloqueou os três destinos locais vedados e devolveu a raiz institucional e a URL integral de um PDF com query e fragmento. A navegação real em location.replace e a recuperação da interface ainda exigem integração.

O próximo despacho isola o prazo total de uma tentativa com relógio monotônico, sinal de cancelamento e interrupção do processamento que ultrapasse o prazo. É uma unidade independente do roteamento e da interpretação das respostas.

### Unidade 4 · prazo total da tentativa

O job 6b40d154-f574-4227-8319-cbb22cd1d339 terminou em COMPLETED e registrou produto/src/prazo.ts como único arquivo novo. A inspeção local confirmou o estado Git do recibo. O Worker validou o intervalo numérico e criou um AbortController por chamada. Antes das correções, um dos sete grupos de testes independentes passou. O evento abort cancelava o segundo timer, que seria responsável por encerrar a espera da tarefa pendente. Após três tarefas concluídas a tempo ainda havia três timers ativos. Erros tardios e o instante exato do limite também divergiram do contrato. São falhas reproduzíveis no módulo do consumidor. Q8S 4/10, revisão 1. A fonte da integração retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A implementação corrigida usa um temporizador, rejeita a tentativa ao expirar e aborta o sinal com o mesmo TimeoutError. O relógio monotônico é conferido ao obter sucesso ou erro, antes da entrega ao chamador. A entrada resolverTentativa cobre da classificação da rota até a verificação final do destino. O parâmetro inicial de 15.000 ms foi escolhido pela supervisão como orçamento provisório. Sua calibração em rede lenta segue pendente no RCF.

Os 122 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. Um teste de integração com Fetch controlado manteve o corpo aberto e comprovou timeout com uma única consulta. Em Chromium 148.0.7778.96, a tarefa que ignorou o sinal e a que ocupou a thread além do prazo rejeitaram com TimeoutError e sinal abortado. A tarefa a tempo entregou o valor sem abortar. A próxima unidade liga uma tentativa da interface à navegação real e à oferta do destino validado como ação manual.

### Unidade 4 · navegação e ação manual

O job 93bb5ef7-c744-418b-96e4-c3759cf30963 encerrou em WORKER_INCOMPLETE no passo 5 após 437.129 ms. Leu o resolvedor, a canonização e as rotas. As quatro últimas ações repetiram leituras. O Git do recibo e o checkout confirmaram main limpa em 39eefdc, sem navegacao.ts. Q8S 2/10, revisão 1.

A medição final registrou 27 threads, 7.402.328.064 bytes de RAM disponível e 3.126 MiB livres na GPU. O contexto passou de 15.597 para 13.524 tokens em uma janela de 24.576. A causa registrada do encerramento foi repetição antes da escrita. A razão interna das releituras permanece indeterminada. A fonte da integração retornou zero Issues acessíveis e o índice de recusas estava ausente.

A supervisão separou o controle de tentativas da apresentação dos estados. O controlador usa a entrada resolverTentativa já examinada, remove o destino anterior antes da consulta e prepara a ação manual antes de chamar location.replace. Uma exceção síncrona de navegação mantém o destino validado acessível. Cliques simultâneos só iniciam uma consulta. A suíte de 125 testes passou em Node 22 e 24 e a verificação TypeScript estrita passou. No Chromium 148.0.7778.96, um servidor HTTP local entregou uma 404 de ensaio à rota /Guia/. O navegador obteve /guia/data.json uma vez, abriu o destino com query e fragmento intactos e voltou à página de entrada pelo histórico. O documento usado no ensaio não é o bundle visual de produção.

A apresentação dos estados nas interfaces aprovadas, a incorporação das fontes editáveis e a verificação do bundle final permanecem pendentes.

### Unidade 4 · apresentação do modelo aprovado

O job f8e48eea-354f-4295-b418-9d7b66ec16af terminou em WORKER_INCOMPLETE no passo 4, após 379.192 ms. Examinou módulos de navegação e HTTP. As quatro últimas ações repetiram informação. O recibo e o checkout confirmaram main limpa em 122f5f6 e ausência de apresentacao.ts. Q8S 1/10, revisão 1.

A última medição registrou 27 threads, 7.234.375.680 bytes de RAM disponível e 3.120 MiB livres na GPU. A compactação reduziu o contexto de 19.370 para 16.219 tokens em uma janela de 24.576. O encerramento ocorreu pelo limite de repetição. A causa interna das releituras permanece indeterminada. A consulta de leitura na fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão separou a montagem única dos controles da atualização de textos. O código usa os seis IDs do modelo e textContent, preserva o link controlado pela navegação e não move o foco durante a tradução. O Chromium 148.0.7778.96 carregou o 404.model.html editável. O ensaio atualizou idioma e título, preservou o foco no seletor e o href integral da ação manual, manteve a região de estado e exibiu somente /Guia/ de uma entrada com query e fragmento. Os 127 testes passaram em Node 22 e 24 e a verificação TypeScript estrita passou. A ligação entre os estados do controlador, as mensagens e a compilação do documento de produção permanece pendente.

### Unidade 4 · catálogo compartilhado de mensagens

O catálogo em produto/src/idiomas/catalogo.json reúne os textos dos estados reais nos quatro idiomas. A extração preservou os títulos e descrições da prévia e acrescentou rótulos para a ação manual e a abertura real de um destino. A simulação de reserva comprovada permanece exclusiva da prévia. O build de avaliação incorpora o catálogo ao JavaScript e o observador recompila ao editar sua fonte. O Chromium 148.0.7778.96 comparou os títulos, descrições e rótulos dos dez cenários nos quatro idiomas com o conteúdo da revisão anterior. As 40 combinações coincidiram. As prévias de processamento conservaram título e descrição nos quatro idiomas. O catálogo permite ligar a apresentação ao controlador sem duplicar traduções.

Antes de ligar o catálogo à tela, o resolvedor passou a identificar os erros de validação dos dados após receber o corpo. DadosInvalidos conserva o diagnóstico e a causa original. O erro de transporte continua com sua identidade original. Os ensaios HTTP verificam JSON inválido, código divergente e destino vedado, inclusive a classe e a causa da falha. Os 127 testes em Node 22 e 24 e o TypeScript estrito passaram. A próxima unidade liga modelo, catálogo e controlador em uma entrada TypeScript de produção.

### Unidade 4 · entrada de produção e 404 autocontida

O job fb00238e-f005-438f-8f87-c11e88ee2527 identificou a apresentação, o controlador, o catálogo e o perfil. Terminou em WORKER_INCOMPLETE no passo 4 após 452.131 ms. As quatro últimas leituras repetiram informação. O Git determinístico e o checkout confirmaram main limpa em 42113ce e ausência de pagina.ts. Q8S 2/10, revisão 1. A capacidade medida no fim foi de 27 threads, 7.368.339.456 bytes de RAM disponível e 3.115 MiB livres na GPU. A compactação passou de 23.609 para 19.975 tokens na janela de 24.576. A repetição acionou o encerramento antes da escrita. A causa interna das releituras permanece indeterminada. A consulta à fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão separou a ligação dos controles da montagem do documento. A entrada usa o catálogo e o perfil embutidos, muda de idioma preservando o último estado e inicia outra tentativa apenas ao clicar em repetir. O compilador reaproveita a extração de fragmentos, o SCSS e os modelos aprovados. O modo de produto combina os letreiros de processamento e erro, retira os dados simulados, incorpora o NOSCRIPT editável e inclui o marcador dentro dos primeiros 1.024 bytes. O comando npm run build gera dist/produto/404.html; npm run agent:build continua disponível para a governança.

Os 127 testes do runtime passaram em Node 22 e 24. A entrada passou pela verificação TypeScript estrita durante o build. Os dois testes estruturais do bundle conferem o documento, a incorporação das fontes, os IDs e os recursos inline. Duas compilações finais produziram os mesmos 38.468 bytes e SHA-256 ea9e9089d5e2ecb6459679af20da5f668d8e73d1b6045dbd57dd8854a90c88f5.

Em Chromium 148.0.7778.96, o servidor de loopback entregou a 404 real para /Guia/. O navegador exibiu o letreiro de processamento e fez um GET a /guia/data.json. Mudar de idioma durante a consulta e depois da ausência não fez outro pedido. Uma nova tentativa explícita fez mais um GET e abriu a URL com query e fragmento. A largura de 360 px não teve transbordamento horizontal no estado de ausência. Com JavaScript desabilitado, o único pedido foi o documento, e a tradução espanhola abriu pelo controle nativo. A verificação no navegador precedeu um ajuste CSS que mantém visível o código HTTP nesse estado. O build final foi validado em seguida. O host Pages não recebeu uma implantação nesta unidade.

O próximo despacho isola a codificação bidirecional das URLs do banco. O perfil literal continua em uso até o aceite da representação compactada e das medições. A calibração de prazo, a indicação mais granular das etapas de processamento, a geração dos dados, a gestão, dev-live, publish e o aceite integrado seguem pendentes.

### Unidade 5 · escrita dos aliases e revisão pendente

O anfitrião informou FAILED para ade82a9b-c34c-45ca-b6f8-555ea0739e2f. A revisão automática recusou a chamada a local_result nesta retomada, informando que o recibo já havia sido consultado. O recibo e a seção de Git determinístico ficaram indisponíveis para a revisão. Antes da reformulação, o checkout estava limpo em 29be510 e produto/src/aliases.ts estava ausente. O estágio interno, a causa, as métricas de execução e a nota Q8S seguem pendentes. A consulta à fonte retornou zero Issues acessíveis e o índice de decisões recusadas estava ausente.

A supervisão separou a escrita e a leitura para testar cada sentido da conversão. O codificador em produto/src/codificar-aliases.ts captura as tabelas, escolhe o prefixo e o segmento coincidentes mais longos e protege exclamações literais. Quatro testes novos cobrem precedência, estabilidade das tabelas, escapes e rejeição de configurações inválidas. Os 131 testes passaram em Node 22 e 24, assim como a verificação TypeScript estrita. A próxima unidade implementa a expansão limitada em bytes e a rejeição de representações não canônicas. A integração com shards e a medição do perfil de produção aguardam o aceite da leitura.

### Unidade 6 · leitura dos aliases e limite de expansão

O Worker escreveu produto/src/aliases.ts no passo 3 do job 164b11ee-a31a-44e5-8ca0-2f3e204f57e5. Quatro releituras seguidas dos mesmos dois arquivos acionaram o encerramento por falta de progresso no passo 9 (WORKER_INCOMPLETE, 583.109 ms). A seção de Git determinístico e a conferência local mostraram apenas aliases.ts como novo em main, sincronizada com origin/main em 8ecf626. O registro indicou 27 threads, 7.213.694.976 bytes de RAM disponíveis, 3.117 MiB de GPU livres e compactação de 17.018 para 13.467 tokens em uma janela de 24.576. A causa das releituras permanece indeterminada. A escrita bem-sucedida e a ausência de erro de infraestrutura situam a falha após a criação do arquivo. A API de Issues da fonte retornou uma lista vazia e o índice local de decisões recusadas estava ausente.

O código entregue capturou os mapas e verificou a recodificação canônica. Dois dos quatro testes de revisão falharam. Dígitos correspondentes a um seletor dentro da URL acionavam outra expansão de prefixo. O contador subestimava UTF-8, relia toda a saída e deixava o escape literal passar fora do orçamento. A revisão Q8S foi registrada com o recibo, nota 4/10, revisão 1.

A correção preserva a interface bidirecional, restringe a seleção de prefixo à primeira posição e verifica cada acréscimo antes de anexá-lo. O acumulador conta bytes UTF-8 inclusive para pares substitutos atravessando trechos. Os 135 testes passaram em Node 22 e 24, além da verificação TypeScript estrita. Um ensaio determinístico de 2.197 combinações reconstruiu cada entrada com o orçamento exato e rejeitou um byte a menos. As próximas verificações abrangem o envelope versionado dos shards e a contagem cumulativa dos destinos reconstruídos. A meta de 40% permanece sujeita à medição do perfil integrado.

### Unidade 7 · orçamento dos destinos de um shard

O job 2fb0481d-b158-4e76-9bea-b15d650fff19 localizou os leitores, o codec, a canonização e a derivação de rota. Terminou no passo 4 após 426.317 ms, com quatro releituras consecutivas sem informação nova e classificação WORKER_INCOMPLETE. O Git determinístico e a conferência local mostraram árvore limpa. HEAD e origin/main estavam em 5fa6875. A importação do módulo confirmou que somente o leitor literal existia. Q8S 2/10, revisão 1 registrada com recibo. A avaliação do job ade82a9b continua pendente.

O Worker registrou 27 threads, 7.408.529.408 bytes de RAM disponíveis, 3.131 MiB livres na GPU e compactação de 20.414 para 16.312 tokens na janela de 24.576. As leituras tiveram sucesso. O término ocorreu durante a exploração, antes de qualquer escrita observada. A causa interna da repetição permanece indeterminada. A consulta ao endpoint de Issues da fonte retornou uma lista vazia e o índice local de decisões recusadas estava ausente.

A supervisão isolou a leitura de cada tupla da escolha do formato do arquivo. O novo leitor usa o mesmo codec em todo o shard, passa o saldo à próxima expansão e desconta os bytes contados pelo próprio decodificador após validar o destino canônico. O leitor literal compartilha a validação dos dois campos de texto. Três testes verificam o limite cumulativo exato e um byte a menos, rejeição de dados inválidos e independência entre shards. Passaram 138 testes em Node 22 e 24, TypeScript estrito e os dois testes estruturais da 404 compilada. A próxima unidade liga esse leitor ao envelope versionado e reaproveita a varredura que valida ordem, bucket e unicidade. A seleção do perfil na 404 e o aceite do download em produção seguem pendentes.

### Unidade 8 · seleção de versão do shard

O job 627f6864-e0ff-4666-88f8-493e5ee5bb09 terminou no passo 4 após 410.995 ms. A exploração confirmou os módulos de dados literais, aliases, shards e canonização. Quatro releituras sem progresso acionaram WORKER_INCOMPLETE. O Git determinístico e o checkout concordaram: main limpa, HEAD e origin/main em 3fced9a. A importação confirmou apenas lerDestinoShardLiteral. Q8S 2/10 registrada, revisão 1. A API de Issues da fonte retornou lista vazia e o índice de decisões recusadas estava ausente.

Foram registrados 27 threads, 7.399.428.096 bytes de RAM disponíveis, 3.117 MiB livres na GPU e compactação de 18.130 para 14.182 tokens na janela de 24.576. A preparação prévia do leitor reduziu o escopo do despacho, mas o Worker voltou a encerrar durante a exploração. Não houve erro de leitura nem tentativa de escrita registrada. A razão interna para a repetição permanece indeterminada.

A supervisão ligou os leitores existentes ao envelope e extraiu a varredura comum aos dois formatos. A validação abrange todos os vizinhos antes de indicar presença ou ausência do código. Os testes cobrem perfil desconhecido, colisão de versões, código fora de ordem ou de bucket, duplicação, metadados, orçamento acumulado e a compatibilidade da função exclusivamente literal. Passaram 140 testes em Node 22 e 24 e TypeScript estrito. A ativação no resolvedor e o ensaio de um GET no perfil integrado constituem a próxima etapa.

### Unidade 9 · perfil de aliases na 404 de produção

O job 25dcc295-5638-4ee8-a029-3b8c8e6679f9 localizou a configuração, o resolvedor e os leitores. Houve oito leituras bem-sucedidas. As quatro últimas repetiram evidências e acionaram WORKER_INCOMPLETE no passo 5 após 439.574 ms. O Git determinístico indicou main limpa, como no checkout em 54af356. O ensaio da supervisão com a configuração desse commit retornou DadosInvalidos ao receber o shard v2 em um GET. Q8S 2/10, revisão 1 registrada com o recibo.

O registro indicou 27 threads, 7.302.209.536 bytes de RAM disponíveis e 3.114 MiB livres na GPU. A compactação reduziu o contexto de 16.276 para 13.355 tokens na janela de 24.576. A causa da repetição segue indeterminada. O diagnóstico situa o impedimento na exploração do Worker antes da escrita, com as dependências presentes no consumidor. A consulta de Issues da fonte retornou lista vazia e o índice de decisões recusadas estava ausente.

A supervisão ativou a versão 2 no perfil central com a tabela medida nas 919 URLs e ligou o leitor ao fluxo normal do banco. A regressão HTTP cobre sucesso, chave ausente e alias inválido em um vizinho, além da rejeição de v2 no cadastro manual. Passaram os 140 testes em Node 22 e 24, TypeScript estrito e os dois testes estruturais do bundle.

Em Chromium 148.0.7778.96 a 404 servida por HTTP em loopback resolveu /~A com um GET de /_s/p1/0/0.json e /guia/ com um GET de /guia/data.json. O servidor entregou os dados sem Content-Encoding. Os destinos interceptados receberam a grafia esperada com fragmento e, no manual, query repetida. O bundle passou de 38.609 bytes na recompilação de referência a 41.393 bytes, acréscimo de 2.784 bytes no HTML sem compressão HTTP. SHA-256 do resultado: 7d5436327f690ec5b3d24d2901df683972e3a4652eb07838619f2dd99940f07a. O teste não envolveu implantação no Pages. O próximo recorte produz as representações lógicas dos shards a partir de pares canônicos para a seleção física posterior.

### Unidade 10 · escrita do JSON dos shards

O job e67d9a19-8a01-423e-b743-1b8a5bd58ef2 terminou no passo 5 após 450.805 ms, com dez ações com resultado. As últimas quatro foram releituras sem progresso. O Git determinístico e o checkout confirmaram main limpa em 531bd45. O serializador estava ausente. O Worker havia localizado o perfil, a derivação dos códigos, o codificador e os validadores de leitura. A supervisão registrou Q8S 2/10 com o recibo, revisão 1.

O relatório registrou 27 threads, 7.304.495.104 bytes de RAM disponíveis, 3.125 MiB livres na GPU e compactação de 15.650 para 13.910 tokens numa janela de 24.576. O diagnóstico é WORKER_INCOMPLETE durante a exploração. A causa interna das releituras permanece indeterminada. A consulta de Issues na fonte retornou lista vazia e o índice local de decisões recusadas estava ausente.

A supervisão separou a escrita lógica da seleção física. O serializador copia as tuplas com o validador de dois campos, ordena uma única vez e valida cada candidato com o leitor de produção. Os testes conferem a saída byte a byte, ida e volta, preservação da entrada, versões do perfil e rejeição de dados inválidos. Passaram 143 testes em Node 22 e 24 e TypeScript estrito. O ensaio público reproduziu os dois digests e conferiu 1.838 resoluções em duas ocupações. A medição de zlib em Node consta no planejamento e serve de referência para o seletor de bytes. A integração do compressor e do leitor JavaScript continua pendente.

### Unidade 11 · seleção do arquivo por bytes

O job 50a043e6-d8fd-4237-b4a5-6dc4a92d9ae7 escreveu o módulo solicitado no passo 5. O Git determinístico e o checkout confirmaram apenas produto/src/escolher-arquivo-shard.ts como novo, sobre main em f2eb9af. A execução terminou com WORKER_INCOMPLETE no passo 12, após 1.142.272 ms. O recibo identificou a validação pendente para o comando node --check sem arquivo. O comando no passo 4 levou 300.557 ms e um comando posterior teve sucesso, mas a validação original ficou pendente. A hipótese para a demora é espera por entrada padrão. O registro mostrou 27 threads, 7.236.354.048 bytes de RAM disponíveis, 3.120 MiB livres na GPU e compactação de 15.125 para 13.514 tokens numa janela de 24.576. A fonte retornou lista de Issues vazia e o índice de decisões recusadas estava ausente.

O módulo entregue escolheu corretamente em empates. Três de quatro testes de revisão falharam. Sob limite de 36 bytes, escolheu um arquivo zlib de 17 bytes que expandia para 1.000. Aceitou também um orçamento acima do maior inteiro seguro. A afirmação de que o módulo estava integralmente validado divergiu do recibo e do ensaio funcional. Q8S 4/10 registrada com o recibo, revisão 1. Os testes distinguem o defeito do seletor da falha de validação da execução; nenhum deles exigiu alteração na integração.

A supervisão preservou a interface e passou a formar a lista de entrada do compressor apenas com os JSONs elegíveis. A ordem dos candidatos define o desempate. Os quatro testes de regressão passaram, inclusive a comparação com zlib real. A suíte completa passou com 147 testes em Node 22 e 24 e a verificação TypeScript estrita. A próxima etapa liga o seletor a um compressor JavaScript do produto.

### Unidade 12 · geração física e medição

O gerador combina o serializador e o seletor com pako 3.0.3 no pacote privado do produto. Um ensaio com fflate 0.8.4 havia recuperado o texto mesmo com o último byte do checksum alterado. O pacote definitivo expõe as operações de zlib necessárias para conferir o fim do fluxo e os bytes consumidos. O probe com pako distinguiu o checksum incorreto, a entrada truncada, o byte excedente e a saída no teto. Essa verificação de biblioteca ainda requer integração no leitor de produção.

Os testes com um e com 40 registros passaram nas duas versões de Node, total de 149 testes. A verificação TypeScript estrita e os dois testes estruturais da 404 passaram. Em Chromium 148.0.7778.96 com CompressionStream e DecompressionStream desabilitados, o gerador JavaScript produziu 77 bytes zlib para 320 bytes de JSON. A expansão independente recuperou os dois destinos. O ensaio reproduzível das 919 URLs públicas, observado nas duas ocupações, está registrado em _RCF/planejamento.md. A próxima unidade é exclusivamente o leitor de um fluxo zlib com limite de saída. A ativação na 404 e a publicação dependem de seu aceite.

### Unidade 13 · expansão limitada em JavaScript

O job e45407e6-a48b-46d1-97ac-7837c9b37688 terminou no passo 4, após 381.995 ms. Tentou ler o arquivo que deveria criar, consultou o manifesto da raiz e listou os módulos. Um comando rejeitado e três consultas repetidas acionaram WORKER_INCOMPLETE. O recibo não identificou os argumentos desse comando. A causa interna da repetição permanece indeterminada. O Git determinístico e o checkout inicial concordaram: main limpa em 2ec5c2e, sem expandir-zlib.ts. As leituras locais confirmaram a dependência no pacote do produto. A consulta de Issues na fonte retornou lista vazia e o índice local de decisões recusadas estava ausente.

O relatório registrou 27 threads, 7.265.402.880 bytes de RAM disponíveis, 3.117 MiB livres na GPU e compactação de 21.938 para 19.618 tokens numa janela de 24.576. A supervisão registrou Q8S 1/10, revisão 1, com o recibo. A implementação e a ligação ao resolvedor foram separadas para o aceite.

O leitor JavaScript usa uma saída de tamanho limitado, exige fim de fluxo com checksum válido e consumo de toda a entrada. Os testes exercitaram fluxo vazio, teto exato, excesso de um byte, dicionário, formatos incompatíveis, truncamento, checksum e bytes sobrando. A suíte passou com 152 testes em Node 22 e 24 e TypeScript estrito. O ensaio público recuperou 1.838 destinos nas duas ocupações e comparou cada saída binária expandida com o resultado de node:zlib. Os digests e os percentuais de economia coincidiram com a unidade 12. A ligação à 404 e o ensaio do artefato pelo navegador constituem o próximo recorte.

### Unidade 14 · shard binário na 404 de produção

O job 83b9c1c1-b608-4795-a6db-8441a30306f0 terminou em WORKER_INCOMPLETE no passo 24, após 1.836.111 ms. O Git determinístico e a conferência local apontaram apenas produto/src/resolver-rota.ts modificado sobre d379826. O diff adicionava a importação de expandirZlib. O parser ainda recebia bytes compactados e devolveu DadosInvalidos para um arquivo válido em um GET. A supervisão registrou Q8S 2/10, revisão 1, com o recibo.

O relatório exibiu oito das 25 ações com resultado. Houve erros determinísticos de edição nos passos 19 e 21 e rejeição de um comando Node no passo 24. O contrato desse modo limitava Node a --check/--test. A razão das falhas de edição permanece indeterminada. O relatório indicou 27 threads, 7.139.233.792 bytes de RAM disponíveis, 3.128 MiB livres na GPU e compactação de 16.800 para 16.213 tokens numa janela de 24.576. A fonte retornou lista de Issues vazia e o índice de decisões recusadas estava ausente. O estágio foi o de edição e a importação parcial foi preservada.

A supervisão completou a chamada antes do parser somente na modalidade banco, incorporou os avisos de pako e zlib ao documento e testou o artefato. Passaram 152 testes em Node 22 e 24, TypeScript estrito e três testes estruturais do bundle. Em Chromium 148.0.7778.96, com as APIs JavaScript nativas de compressão desabilitadas, o shard válido e o cadastro manual abriram o destino controlado. O shard com checksum incorreto mostrou dados inválidos e permaneceu na 404. Cada tentativa fez um GET de dados. O transporte HTTP com gzip também preservou o destino.

O HTML autocontido mediu 72.403 bytes (+31.010 sobre o de aliases), SHA-256 377fc5eeeb9e120ca420ebc87bd8dd435a74fcc39ba07667dd1ad1f130afab46. As medições de transferência e tempo estão no planejamento. A próxima unidade agrupa os registros canônicos pelos caminhos que o resolvedor deriva. A implantação no host, distribuição, gestão, dev-live e publish seguem pendentes.

### Unidade 15 · distribuição pelos caminhos públicos

O job b3d5d382-448b-4d08-97f6-4d5a5a996504 terminou em WORKER_INCOMPLETE no passo 4, após 443.181 ms. As últimas quatro ações repetiram leituras das dependências já identificadas. A seção de Git determinístico registrou main limpa e o checkout confirmou HEAD e origin/main em 1c3cd44. A busca no produto e nos testes confirmou a ausência de distribuirShards. A supervisão registrou Q8S 2/10, revisão 1, com o recibo.

O diagnóstico mostrou oito das onze ações, 27 threads, 7.099.097.088 bytes de RAM disponíveis e 3.129 MiB livres na GPU. A compactação reduziu o contexto de 20.407 para 14.323 tokens numa janela de 24.576. O estágio observado foi exploração; a razão interna das releituras permanece indeterminada. A API de Issues da fonte retornou lista vazia e o índice local de decisões recusadas estava ausente.

A supervisão separou a distribuição em memória da escrita no estágio de publicação. O distribuidor chama a mesma função de caminhos do resolvedor e o gerador validado de cada arquivo. Verifica destinos duplicados em todo o banco, omite buckets vazios e devolve caminhos relativos em ordem ASCII. Os testes cobrem arquivos iguais byte a byte com entrada invertida, rota real, duplicação de código ou destino e rejeição de campos extras. Passaram 154 testes em Node 22 e 24 e TypeScript estrito. O ensaio público usa o distribuidor do produto, compara o caminho de cada código e confere que todos os esperados foram consumidos exatamente uma vez. Os 1.838 resultados das 919 URLs em duas ocupações reproduziram os digests e totais anteriores. A próxima unidade grava os arquivos em um diretório novo de estágio, antes da composição do produto.

### Unidade 16 · gravação dos shards no estágio privado

O job 1b49dc6c-6453-477d-9d08-d19a1c9f146f encerrou no passo 4, em 417.351 ms, com WORKER_INCOMPLETE. A listagem de build/ encontrou uma pré-condição ausente. Quatro releituras bem-sucedidas de dependências já examinadas acionaram o encerramento. O relatório exibiu oito das dez ações com resultado, 27 threads, 7.180.058.624 bytes de RAM disponíveis e 3.128 MiB livres na GPU. O contexto passou de 18.012 para 14.268 tokens numa janela de 24.576. O Git determinístico registrou main limpa. A revisão verificou HEAD e origin/main em 64736cb e a ausência do módulo. A Q8S 2/10 foi registrada com recibo na revisão 1.

A evidência situa a interrupção na exploração. A inexistência do diretório pode explicar a primeira listagem, mas a telemetria não estabelece a razão das releituras nem falha de escrita. A fonte consultada retornou zero Issues e não continha índice de recusas. A intervenção local limitou-se à unidade bloqueada e aos testes. O gravador valida o lote integralmente antes de criar a raiz do banco. A criação exclusiva reserva a raiz para um escritor, inclusive em concorrência. Falhas posteriores à criação ficam confinadas ao estágio privado a ser descartado pelo chamador. O build de publicação ainda precisa incorporar a unidade.

Os 156 testes passaram em Node 22 e 24, inclusive os ensaios em disco sobre bytes, roteamento, concorrência, lote vazio e duplicação de destino. Os testes de HTTP local exigiram acesso a loopback fora do sandbox. A próxima unidade muda a estratégia para uma edição delimitada de arquivo existente, com os trechos relevantes já identificados: direcionar a 404 compilada para o mesmo estágio. O catálogo deste turno não expôs ação nativa de compactação do chat N7C.

### Unidade 17 · compilação da 404 no estágio privado

O job 141223e2-d9db-437c-a193-b89f342a573a entregou uma alteração parcial em prototipos/interfaces/compilar.mjs. O Git determinístico das 14:48:43 UTC de 8 de dezembro e o checkout apontaram apenas esse arquivo sobre a1e651d. Houve 15 ações em 1.178.023 ms, sete omitidas no resumo. O passo 15 encerrou a sequência de três releituras sem avanço e um comando Node rejeitado pelo contrato limitado a --check/--test. O retorno não trouxe os argumentos do comando. O diagnóstico registrou 27 threads, 7.007.617.024 bytes de RAM disponíveis, 3.119 MiB livres na GPU e compactação de 16.384 para 15.010 tokens numa janela de 24.576.

Na revisão da entrega, uma pasta Windows existente com espaço produziu ERR_INVALID_URL. A segunda compilação padrão produziu EEXIST em dist/produto/404.html. O diff ainda criava o estágio quando ausente. A abordagem parcial de validar as opções e usar criação exclusiva foi aproveitada. O erro de caminho decorreu do uso de uma string do filesystem como base de URL, e a regressão do modo padrão, de aplicar wx às duas saídas. Esses defeitos foram reproduzidos no consumidor. A razão interna das releituras permanece desconhecida. A consulta à fonte retornou zero Issues e o índice de recusas estava ausente. A Q8S 3/10 foi registrada com o recibo, revisão 1.

O supervisor separou a escrita no estágio da escrita padrão. O comando aceita somente as três formas previstas, preserva a prévia sem argumentos e resolve caminhos de estágio a partir do cwd. A suíte de cinco testes da 404 passou em Node 22. Caminhos absolutos e relativos com espaços resultaram nos mesmos 72.403 bytes e SHA-256 377fc5eeeb9e120ca420ebc87bd8dd435a74fcc39ba07667dd1ad1f130afab46 da versão aprovada. Arquivo existente e diretório ausente deram erro sem sobrescrever o arquivo ou criar pasta. O build padrão foi repetido com o arquivo já presente. A prévia sem argumentos recompilou sem diff de conteúdo. A próxima unidade combina o compilador e o gravador para montar em um único estágio a 404 e os shards. O catálogo não expôs ação nativa N7C neste turno.

### Unidade 18 · montagem conjunta e resolução pelo artefato

O job 89af6eea-0e1e-4a6d-af47-4992b4886a2a terminou em WORKER_INCOMPLETE, no passo 5, após 576.257 ms. O Git determinístico das 15:02:42 UTC de 8 de dezembro mostrou main limpa. A revisão encontrou HEAD e origin/main em 25c1825 e somente gravar-banco.ts em build/. O Worker localizou o compilador e o gravador. As últimas quatro ações releram esses arquivos sem progresso. O relatório exibe oito das nove ações, 27 threads, 6.979.174.400 bytes de RAM disponíveis e 3.123 MiB livres na GPU. O contexto passou de 18.254 para 13.804 tokens numa janela de 24.576. O encerramento ocorreu durante a exploração. A razão interna das releituras e a influência da compactação permanecem indeterminadas. A fonte consultada retornou zero Issues e não continha índice local de recusas. Q8S 2/10 registrada, revisão 1.

A supervisão aproveitou as duas APIs identificadas e concluiu a ligação mecânica. O compilador recebe o estágio via argumento independente e o gravador só inicia depois do sucesso da compilação. Ambos usam a configuração do checkout. O chamador mantém a responsabilidade de descartar o estágio privado incompleto. No teste a partir de outro cwd, um caminho relativo com espaço recebeu a 404 e um shard. O resolvedor de produção recuperou exatamente o destino de /~A com um único GET ao arquivo gerado, servido por HTTP em loopback. Uma 404 preexistente foi preservada sem iniciar o banco. A duplicação de destino foi propagada ao chamador antes da criação da raiz dos shards. Passaram 158 testes em Node 22 e 24. O ensaio usou HTTP local; implantação e cache no host aguardam o produto completo.

A próxima unidade passa da execução de processos à descoberta de arquivos do acervo manual em raiz explícita. A projeção e a validação de titularidade e unicidade são etapas posteriores. Não há ação nativa de compactação N7C disponível no catálogo deste turno.

### Unidade 19 · descoberta dos arquivos de cadastro manual

O Git determinístico das 15:21:55 UTC de 8 de dezembro apontou um arquivo novo, build/listar-cadastros-manuais.ts. A revisão confirmou o mesmo efeito sobre c4127ef. O job 8ead7fd0-310b-41b0-a1c4-0e186fa2835d implementou a varredura antes de encerrar em WORKER_INCOMPLETE no passo 12, após 957.459 ms. O relatório mostra oito das quinze ações. Um comando rejeitado e três consultas sem novo resultado acionaram a interrupção. Os argumentos do comando rejeitado não constam do recibo. A telemetria registrou 27 threads, 6.985.334.784 bytes de RAM disponíveis, 3.123 MiB livres na GPU e compactação de 15.417 para 14.279 tokens numa janela de 24.576. A hipótese de estagnação durante a verificação é compatível com a presença da implementação. A causa interna não foi estabelecida. A fonte retornou zero Issues e não tinha índice de recusas.

Antes da correção, os testes verificaram o acerto da enumeração e reproduziram duas falhas no consumidor. Um arquivo de cadastro diretamente na raiz entrava na lista e um diretório com o nome de cadastro era percorrido. O sandbox impediu a criação da junction de teste com EPERM. A mesma prova fora do sandbox confirmou que o código do Worker rejeitava a junction como raiz e como filha. A revisão Q8S 6/10 foi registrada com o recibo, revisão 1.

A supervisão preservou a varredura e a ordenação delegadas, passou a rejeitar os dois casos e ajustou a conversão de separadores para a plataforma. Os seis testes da unidade conferem nome configurado exato, pais e filhos, ordenação, raiz vazia, arquivos alheios, tipo da entrada, junction e erros de leitura. A ausência da raiz e a junction foram exercitadas no filesystem real. O erro EACCES durante a leitura de uma subpasta foi injetado na interface de readdir para testar a propagação sem alterar permissões da máquina. Os 164 testes passaram em Node 22 e 24, sem omissões. A próxima unidade valida o envelope e o caminho de cada arquivo descoberto antes da projeção pública. A autoria e a cobertura de reservas continuam a cargo da gestão. O catálogo não expôs ação nativa de compactação N7C.

### Unidade 20 · validação do arquivo de cadastro manual

O job f6bbd2e5-f042-4675-acfd-9725b63d8887 terminou em WORKER_INCOMPLETE no passo 7, após 678.654 ms. Às 15:36:59 UTC de 8 de dezembro, o Git determinístico registrou main limpa. O checkout confirmou HEAD e origin/main em 82cd9a6 e a ausência do módulo de validação. O Worker identificou leitores do envelope, JSON, rotas e destinos. Quatro releituras sem avanço acionaram o encerramento durante a exploração. A razão interna permanece indeterminada. O relatório exibiu oito das treze ações, 27 threads, 6.911.090.688 bytes de RAM disponíveis e 3.116 MiB livres na GPU. A compactação passou de 14.998 para 13.789 tokens numa janela de 24.576. A fonte retornou zero Issues e não continha índice de decisões recusadas. Q8S 2/10 registrada com recibo, revisão 1.

A supervisão usou as dependências identificadas para concluir a validação pura, separada da leitura em disco. O build exige que a rota manual determine exatamente o arquivo descoberto e que o código do envelope corresponda ao da pasta. A verificação usa o nome configurado do arquivo e caminhos desde a raiz, inclusive em publicação sob subcaminho. O limite de bytes configurado inclui o envelope com seus espaços e é aplicado antes do parser. Os testes cobriram o teto exato, um byte excedente, UTF-8 inválido, grafia física divergente, nomes internos, formato de banco, metadados extras e reconstrução literal do destino. Passaram quatro testes específicos, a verificação TypeScript estrita do módulo e os 168 testes em Node 22 e 24. A próxima unidade reúne os arquivos do acervo validado em memória para a montagem e detecta destinos manuais repetidos. O catálogo não expôs ação nativa de compactação N7C.
