# Dados e canonização

**Português (Brasil)** · [English (US)](../en-US/arquitetura/dados.md) · [Español](../es/arquitetura/dados.md)

## Identidade e representação

Cada código canônico ativo identifica exatamente um destino canônico e cada destino canônico ativo tem exatamente um código, considerando o conjunto das duas modalidades. O repositório é a fonte de verdade. A conferência global DEVE percorrer as duas modalidades usando a equivalência de código de [Rotas](rotas.md) e a equivalência de destino desta norma.

No cadastro manual, o caminho do arquivo identifica o código. O novo formato literal de `amendoa/plus/data.json` é um array JSON UTF-8 com exatamente uma string: a URL canônica integral. Assim, o mesmo arquivo serve em outra origem sem alterar seus bytes. O domínio de instalação, o código, o marcador e os números de versão ficam fora desse registro.

```json
["https://example.org/guia#inicio"]
```

No perfil de banco publicado, o JSON compacto em UTF-8 usa o envelope `["to.jcem", versaoDados, versaoCanonizacao, registros]`. As versões são inteiros positivos conhecidos pelo leitor, inicialmente 1. A versão de dados determina a interpretação do destino. Na versão 1, cada registro é o par `[codigoCanonico, urlCanonica]` com destino literal. Um shard contém uma ou mais entradas do bucket, ordenadas por código ASCII, sem repetição. Cada chave é completa e relativa à base, com o discriminador do banco e sem barras externas. O gerador omite shards vazios.

O cliente DEVE obter o destino canônico completo da única resposta de dados e do perfil embutido. O shard DEVE agrupar registros quando isso melhorar o aproveitamento sem exceder os orçamentos. Minimizar os bytes por consulta considerando também a ocupação dos shards e o custo da árvore. Um único registro é legítimo quando a distribuição o exigir. É proibido incluir na projeção de runtime autoria, identificadores de usuários, histórico, auditoria, contadores, marcadores de remoção, índices inversos e configurações administrativas.

Índice reverso e [associação de autoria ao código](../operacao/cadastros.md#identidade-e-autoria) pertencem à gestão. A consulta inversa DEVE aplicar a canonização ativa e devolver o código pela comparação da URL canônica completa. O índice pode ser refeito de uma leitura integral do repositório ou materializado de modo determinístico. Se persistido, DEVE ser conferido por recomputação a cada mutação e build. Hash, se utilizado para localizar uma entrada, nunca substitui a igualdade exata. Dados públicos e seu histórico devem ser tratados como públicos mesmo quando o índice reverso fica fora do Pages.

No perfil implementado para o banco, o gerador escolhe entre o JSON compacto e esse JSON em DEFLATE nível 6 com enquadramento zlib e janela de 32 KiB. O primeiro byte de um shard produzido é `0x5B` para JSON direto ou `0x78` para zlib. O leitor binário exige o checksum, o fim de um único fluxo e o consumo integral do corpo dentro do limite de expansão configurado. A URL do shard independe da representação. A 404 aceita o arquivo binário servido como `application/json` ou `application/octet-stream`. Para entregá-lo sem compressão HTTP adicional, o host envia os bytes armazenados sem `Content-Encoding`.

## Arquivo de cadastro manual

O perfil manual literal usa JSON textual UTF-8 na fonte e na publicação. O destino é escrito por extenso. Espaços e quebras de linha válidos são admitidos para facilitar a edição. O leitor desse perfil rejeita aliases, abreviações e valores codificados. A compressão de transporte eventualmente aplicada pelo host é transparente à edição. O envelope manual já publicado usa o identificador fixo de formato `to.jcem`, as duas versões e uma única tupla de código e destino.

O nome do arquivo é único na configuração central e não faz parte do código. Uma pasta presente na árvore examinada ocupa o caminho, mesmo sem JSON. Uma pasta manual intermediária com filhos preservados mantém a reserva na revisão. Uma pasta completamente vazia não tem cadastro nem reserva a reconstituir após desaparecer. Só um registro válido para a própria pasta autoriza navegar. Recusar arquivo incompatível ou inválido com diagnóstico, sem tentar outro formato ou recurso. Enquanto o leitor publicado aceitar somente o envelope legado, a instalação DEVE continuar servindo dados compatíveis. A meta de 40% aplica-se aos arquivos do banco distribuído.

### Transição do cadastro manual

Na rota manual, o leitor DEVE interpretar o corpo de um único GET e distinguir as duas formas pela estrutura do JSON recebido.

- No formato novo, exigir um array com exatamente uma string. O código vem do diretório. Os prefixos `http://` e `https://` identificam um destino literal. O prefixo `a1:` identifica a [representação opcional](#cadastro-manual-opcional-com-string-compactada) quando habilitada. Qualquer outro prefixo é inválido.
- No envelope manual legado, exigir exatamente quatro elementos: marcador de formato, versão literal, versão de canonização e lista de registros. No perfil publicado a forma é `["to.jcem",1,1,[[codigo,url]]]`. Exigir o marcador e as versões reconhecidos pelo perfil e exatamente uma tupla com duas strings. O código armazenado DEVE coincidir com o código canônico do diretório solicitado.

Em ambos os casos, aplicar os limites de bytes e o prazo da tentativa, validar o [destino canônico](#canonização-de-destinos) e excluir [laços](#destinos-vedados-e-laços) antes da navegação. Uma forma desconhecida ou inválida encerra a tentativa sem reinterpretar o corpo nem fazer outro GET.

Atualizar primeiro os leitores do resolvedor e da gestão. Enquanto um leitor antigo em cache puder consumir o arquivo no caminho fixo, servir o formato legado. Ativar a escrita no formato novo somente depois de verificar a compatibilidade da publicação com a política de cache do host. Conservar os bytes dos cadastros existentes, sem conversão automática do acervo.

Para a reversão (rollback), suspender a escrita no formato novo. A partir da revisão corrente do acervo, preparar e conferir a projeção legível pelo leitor antigo, incluindo os cadastros criados, alterados ou removidos durante a transição. Publicar essa projeção antes de reativar o leitor antigo e considerar também as respostas de dados ainda em cache. O aceite exige os mesmos pares ativos de código e destino nas duas projeções.

### Cadastro manual opcional com string compactada

O padrão de edição manual é escrever a URL canônica por extenso. O mantenedor PODE habilitar a representação textual com aliases e escolhê-la para um cadastro. O escritor só deve gerá-la se o array JSON UTF-8 completo, incluindo a tag, ocupar menos bytes que o array literal equivalente, ambos serializados sem espaços. Habilitar a opção preserva os arquivos do acervo.

No exemplo, `["a1:0example!fguia#inicio"]` deve expandir exatamente para `https://example.org/guia#inicio`.

A tag `a1:` fixa a canonização 1 e as regras de prefixos, segmentos e escapes do perfil de referência. As tabelas são `dados.aliases.prefixos` e `dados.aliases.segmentos` da [configuração que define a1](https://github.com/CaminusURI/Caminus/blob/9fba595e4b1195e43c72a0f61c8b1fe11f4367b1/_i.caminus/config/caminus.json). Embuti-las no leitor durante o build. Uma tabela customizada ou outra regra de interpretação exige tag distinta. Orçamentos locais podem ser mais restritivos sem alterar o significado da tag.

Build, gestão e resolvedor DEVEM usar o mesmo codec JavaScript. Limitar os bytes durante a expansão e conferir a forma codificada canônica, a URL reconstruída e a ausência de laço antes de navegar. A gestão compara destinos já expandidos para verificar a unicidade global. Tag desconhecida, opção desabilitada, escape inválido, codificação ambígua ou excesso de bytes encerram a tentativa no mesmo GET. Aplicar a ordem de ativação e reversão da transição manual também ao habilitar ou desabilitar a opção.

## Formato mínimo dos shards

No novo layout, o corpo lógico é uma lista JSON UTF-8 compacta e não vazia de pares `[codigo,valor]`. O caminho identifica o bucket. Como vários códigos podem apontar para esse mesmo arquivo, cada par precisa da chave canônica completa, relativa à base. O layout configurado no leitor antes do GET fixa a canonização e a tabela imutável de aliases. O corpo dispensa envelope, domínio de instalação e números de versão.

No perfil com 256 buckets, os códigos abaixo pertencem ao bucket zero.

```json
[["~A","https://exemplo.org/caminho"],["~EA","https://exemplo.org/outro"]]
```

Um shard DEVE ser homogêneo. Em um shard literal, todos os valores começam com `http://` ou `https://`. Em um shard com aliases, todos começam com um seletor da tabela (no perfil de referência, `0` a `3`). A configuração DEVE garantir discriminação inequívoca antes de publicar. Rejeitar mistura de representações, seletor desconhecido e perfil ambíguo. Validar todos os pares, inclusive os vizinhos da chave solicitada: tipos, ordem ASCII estrita das chaves, pertencimento ao bucket, unicidade dos destinos canônicos e limites de bytes e expansão cumulativa. Omitir buckets vazios. Só devolver o destino ou indicar ausência depois de validar todo o shard.

O escritor DEVE comparar os bytes efetivamente transferidos, sem depender de compressão HTTP. Para cada JSON elegível pelo limite descompactado (literal ou com aliases), considerar a forma direta e o mesmo JSON em zlib. Escolher a menor saída elegível. Em empate, preferir a forma direta e, dentro da mesma forma, o JSON literal. Se nenhuma representação respeitar os limites, a publicação falha e conserva a revisão válida.

Publicar o novo layout em caminho distinto do layout com envelope. Durante a [transição de caches](rotas.md#derivação-e-escala-dos-shards), gerar ambos a partir da mesma revisão, incluindo alterações e remoções. Cada resolvedor consulta somente o caminho de seu perfil, com um GET de dados. Antes de retirar a projeção anterior ou reverter o leitor, conferir a política de cache e a equivalência dos pares ativos.

## Representação reversível das URLs do banco

A ordem de escrita é validar e canonizar, codificar a URL, serializar o shard em JSON compacto e aplicar a compactação de arquivo definida pelo perfil. A leitura inverte as etapas, verifica a versão e valida novamente a URL reconstruída antes da navegação. Gestão, build, verificação e cliente DEVEM compartilhar a mesma interpretação bidirecional. A versão de dados define a representação em cada modalidade. Preservar leitores anteriores em transições apenas a partir de formatos efetivamente publicados, sem criar adaptadores para experimentos. A canonização só muda de versão se mudar a equivalência de destinos.

Para o perfil de aliases, o primeiro caractere do valor codificado identifica um prefixo completo. Os seletores de referência são `0` para `https://`, `1` para `http://`, `2` para `https://www.` e `3` para `http://www.`. O codificador escolhe o prefixo mais longo que coincide literalmente. No restante da string, um alias é formado por `!` seguido de um identificador ASCII de um caractere definido na tabela da versão. Um `!` literal é sempre escrito como `!!`. Os demais caracteres literais são copiados sem transformação. Em cada posição, o codificador consome o trecho coincidente mais longo ou um literal. A tabela exige identificadores e expansões únicos, expansões não vazias e reserva o identificador `!` para escape. A expansão ocorre uma única vez, sem interpretar de novo o texto produzido. Rejeitar versão, seletor ou identificador desconhecido, escape incompleto e representação não canônica.

Por exemplo, `2example!fa!!b?x=%2F#` reconstrói exatamente `https://www.example.org/a!b?x=%2F#`. A posição inicial distingue o seletor dos algarismos ordinários do destino. Uma sequência literal como `!a` é protegida como `!!a`, mesmo se `!a` for um alias daquela versão. As sequências `%2F`, `%25` e `$2` seguem as regras normais da URL. Os esquemas aceitos continuam sendo HTTP e HTTPS. A possibilidade técnica de representar `ftps://` não o autoriza como destino.

Cada versão de dados com aliases identifica sem ambiguidade uma tabela imutável e a regra de escape. Alterar o significado de um identificador exige nova versão, com a [compatibilidade entre layouts](rotas.md#derivação-e-escala-dos-shards) também para resolvedores ainda em cache. A definição pertence à configuração versionada e sua projeção necessária vem embutida no resolvedor. Avaliar segmentos recorrentes de host, caminho e query pelo ganho líquido na amostra, incluindo escapes e custo da tabela. A lista usada na [medição exploratória](../planejamento.md#medição-de-compactação-em-urls-públicas) é uma candidata avaliada. Sua adoção em um perfil publicado depende do aceite.

## Compactação independente de HTTP

O perfil do banco DEVE disponibilizar compactação e descompactação executáveis por JavaScript no navegador. A escrita e o build podem usar a mesma transformação antes da publicação. O artefato DEVE sair preparado para transferência reduzida mesmo quando o host não aplica `Content-Encoding`. Compactar após o download não economiza os bytes dessa consulta. O perfil de lançamento DEVE funcionar em navegador sem API nativa de descompactação. O leitor necessário integra o bundle. Gzip pelas APIs Web foi medido como referência. A recomendação do desenvolvedor para o próximo ensaio é aplicar DEFLATE aos bytes UTF-8 da string JSON. Priorizar o ensaio do bloco binário para shards densos e usar o JSON direto como referência para os esparsos. Comparar também com a representação textual, contabilizando o custo de Base64 quando usado, o decodificador local, o tempo de CPU, a memória e o ganho nos shards esparsos e densos. Definir explicitamente o enquadramento escolhido na versão do perfil. [RFC 1951](https://www.rfc-editor.org/rfc/rfc1951) O conteúdo lógico continua sendo o JSON compacto. A codificação física, o caminho e os tipos de resposta permitidos são definidos pelo perfil conhecido antes do GET. O dicionário e o descompactador necessários devem estar disponíveis localmente. A leitura não pode buscar biblioteca, tabela, manifesto ou arquivo alternativo. [Compression Streams](https://compression.spec.whatwg.org/)

Escolher a representação física pela economia efetiva, inclusive em shards pouco ocupados. Um perfil pode servir JSON com aliases diretamente quando empacotar o arquivo aumentar o custo. A distinção entre representações deve ser determinística no perfil ou no enquadramento inequívoco da mesma resposta. A compressão HTTP eventual é uma camada adicional de transporte. A aceitação exige funcionamento com ela desativada e com o mesmo resultado quando o navegador a processar. Rejeitar expansão além do orçamento antes de materializar o conteúdo integral. Aplicar limites também à reconstrução dos destinos, antes de navegar.

## Canonização de destinos

Usar a mesma função versionada para cadastrar, alterar, remover por URL, buscar inversamente e validar. A versão inicial compara o destino de navegação efetivamente produzido por um parser compatível com WHATWG URL, com as precauções abaixo. O runtime DEVE validar o destino antes de navegar e rejeitar uma entrada que divirja da serialização esperada na versão declarada. Não consultar o destino para deduzir equivalência. [Padrão WHATWG URL](https://url.spec.whatwg.org/)

| Componente | Regra |
| --- | --- |
| Entrada | Exigir URL absoluta textual com esquema `http://` ou `https://` em qualquer caixa, autoridade não vazia na grafia original e host presente após o parsing. Rejeitar credenciais, inclusive `@` vazio na autoridade, espaços e controles ASCII literais, contrabarras, escapes percentuais incompletos e entradas rejeitadas pelo parser. Espaços no recurso devem vir percentualmente codificados. |
| Esquema, host e porta | Aplicar a serialização do navegador para esquema e host, incluindo caixa e IDNA. Omitir porta padrão do esquema conforme a serialização. Preservar portas não padrão e ponto final do host quando aceito pelo parser. Tratar grafias IPv4 aceitas pelo parser por sua serialização e validar o host já normalizado. Não trocar HTTP por HTTPS, adicionar/remover `www` ou unificar hosts por DNS. |
| Caminho | Usar o caminho produzido pelo parser, que inclui `/` em caminho vazio e resolve segmentos-ponto literais ou codificados conforme o navegador. Preservar caixa, barras repetidas, barra terminal e escapes existentes na serialização. Em especial, não tratar `%2F` como barra. |
| Query e fragmento | Preservar a serialização do parser byte a byte, incluindo a presença de `?` ou `#` vazios, ordem, parâmetros repetidos, separadores e caso dos escapes. Não reconstruir com `URLSearchParams`, limpar rastreadores, decodificar escapes nem mudar assinatura ou fragmento. |

Se a serialização não for estável para um caso aceito em Node e nos navegadores suportados, a implementação DEVE rejeitar essa forma ambígua ou adotar uma transformação explicitamente versionada e testada antes de admiti-la. A migração de versão DEVE recalcular a base inteira, reconstruir o índice e apresentar colisões para decisão humana antes de qualquer aplicação. Preservar o esquema de destino e todos os componentes capazes de alterar o recurso, incluindo os elementos usados por URLs assinadas.

## Destinos vedados e laços

Na gestão e no runtime, rejeitar destinos que correspondam ao próprio resolvedor, a uma rota curta ou a arquivos de dados da mesma publicação, incluindo aliases configurados para o Pages e a requisição atual. Para verificar laços, comparar host canônico, base e caminho, incluindo os aliases de barra e caixa que correspondem ao mesmo código. Tratar a variante com ponto DNS final e esquemas que o host encaminha à mesma publicação como equivalentes para esta checagem. Query e fragmento são irrelevantes para a detecção de laço. Reservas internas podem ser verificadas sem rede pela [classificação local](rotas.md). A garantia de resolução termina na navegação ao destino validado.
