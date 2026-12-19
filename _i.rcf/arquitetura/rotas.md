# Rotas e particionamento

**Português (Brasil)** · [English (US)](../en-US/arquitetura/rotas.md) · [Español](../es/arquitetura/rotas.md)

## Base pública e caminho curto

Cada build DEVE embutir, a partir da [configuração centralizada](../operacao/publicacao.md#configuração-centralizada), a base pública absoluta do pathname, os aliases de publicação e a projeção dos perfis e caminhos públicos. Na publicação do Caminus os códigos começam em `/` do domínio. Uma montagem em subcaminho, como `/to.jcem/`, pode exercitar a configuração em ensaio, mas não satisfaz a correspondência pública decidida para o produto. O segmento do repositório, a origem dos dados e a modalidade nunca são deduzidos por sondagem ou por busca relativa à página de erro.

1. Ler apenas `location.pathname` e comparar a base completa com fronteira de segmento. A raiz da base, os pontos de entrada do host, os caminhos fora da base e os recursos internos ficam fora do resolvedor. Query e fragmento de entrada não identificam códigos e não são anexados ao destino.
2. Separar nas barras literais e conservar a informação de uma única barra terminal até classificar a modalidade. A barra terminal identifica inequivocamente um diretório manual. Retirá-la apenas para obter o código canônico da pasta. Rejeitar segmentos vazios internos, barra terminal repetida, qualquer `%` no caminho curto e caracteres fora da gramática. Assim, escapes de ponto, barra ou contrabarra nunca são reinterpretados como partes de um código.
3. Selecionar a modalidade e a versão por regra local, antes de normalizar os segmentos e compor o caminho de dados. Para a pasta manual `guia`, `/guia` e `/guia/` identificam o mesmo cadastro, o mesmo destino e o mesmo arquivo. Com a barra explícita, é proibido tentar o banco, mesmo se o arquivo da pasta faltar. No perfil de referência `/~BA` é do banco e `/~BA/` falha na gramática manual antes do GET. Gerador, resolvedor e administrador usam o mesmo validador e as mesmas equivalências. A validação do navegador começa pelo caminho que ele expõe, que pode já ter perdido segmentos-ponto. Nunca cadastrar essas grafias nem prometer que o script pode recuperar os bytes originais da requisição.

Os caracteres `.` e `\` são proibidos em qualquer segmento de código. O literal `/` separa exclusivamente segmentos manuais. Um registro do banco distribuído tem um único segmento. Caso e aliases, prefixos, limites de comprimento e de profundidade e alfabeto de cada modalidade DEVERÃO estar definidos explicitamente no perfil ativo.

## Modalidades e árvore pública

| Modalidade | Caminho de dados |
| --- | --- |
| Manual | Cada segmento canônico do código corresponde a um diretório real na mesma posição desde a raiz pública, inclusive o último. Uma pasta pode ter subpastas e, como único arquivo próprio de cadastro, o JSON de nome globalmente configurado. A existência da pasta reserva seu caminho, inclusive quando só há filhos. O cadastro exige o JSON esperado com registro válido para a pasta. A existência de arquivo inválido é erro de integridade. |
| Banco distribuído | Raiz, identificador de layout e modelo de caminho configurados. Cada shard pode reunir vários códigos. Um código resolve diretamente para um shard, inclusive quando ele ainda não existe. |

Com o nome global `data.json`, a URI curta `/guia` leva ao arquivo `/guia/data.json`, e `/guia/inicio` leva a `/guia/inicio/data.json`. O nome do arquivo nunca integra o código. Na árvore publicada, só são admitidos nas pastas manuais o arquivo de dados e as subpastas admitidas. É proibido instalar nelas `index.html` ou equivalente que entregue conteúdo automaticamente ao abrir a pasta. O índice institucional na raiz do site é uma entrada distinta.

O perfil de referência usa gramáticas disjuntas inclusive para um segmento: `guia` identifica uma pasta manual e `~BA` identifica o banco. A barra interna distingue apenas os manuais aninhados. A publicação reserva a **primeira** posição para namespaces internos do banco e da documentação e protege a URI de cada código contra ocupações incompatíveis. A pasta real correspondente ao próprio código manual é exigida. O host deve entregar a 404 do projeto para a rota manual admitida. O comportamento para a grafia com e sem barra terminal precisa de validação no host de publicação.

Aplicar as reservas configuradas antes de classificar o código, considerando equivalências de caixa e codificação do host. A configuração de referência reserva os primeiros segmentos iniciados pelo prefixo literal `_i.` para os caminhos internos, como `_i.s` e `_i.docs`. O resolvedor não consulta dados para caminhos reservados.

O ponto literal do prefixo garante a separação inclusive se o sublinhado fizer parte do alfabeto. O código distribuído `~D_` e a pasta manual `meu_guia/parte_2` conservam a grafia. A configuração deve recusar um alfabeto que admita ponto ou uma raiz interna sem a reserva. A forma visível `_i.s` permite incluir os shards no artefato do Pages com a filtragem padrão de arquivos ocultos.

O checkout mantém as fontes do produto sob `_i.caminus/` e as normas sob `_i.rcf/`. As entradas de ferramentas e os arquivos individuais admitidos na raiz constam de `_i.caminus/config/estrutura.json`. O build e a integração contínua verificam a raiz física. Na montagem pública, cada arquivo manual precisa corresponder à rota exata cadastrada e cada shard ao caminho calculado para um código do banco. O verificador percorre todas as pastas e recusa arquivo, subpasta, link ou grafia inesperada, inclusive dentro de raízes reservadas. A reserva de um nome nunca autoriza publicar uma cópia do checkout.

Todas as pastas reais da raiz pública, inclusive as que só contêm filhos, excluem da emissão automática qualquer candidato homônimo. Para arquivos da raiz, a colisão **direta de nome** exige que o nome inteiro não contenha ponto e seja equivalente a um código válido. `guia.html` não reserva o código `guia` por seu nome-base. Um arquivo sem ponto como `~BA` impede a emissão de `~BA`. Um arquivo com ponto pode interferir por outro motivo, como a entrega automática de `guia/index.html` pelo host. Validar esse comportamento separadamente.

Uma pasta manual completamente vazia não tem valor persistente para o projeto. Enquanto existir fisicamente na árvore examinada, verificar o nome para evitar colisão. Se desaparecer no checkout, não criar marcador, reserva administrativa ou diretório artificial para recriá-la. Uma pasta intermediária com filhos preservados continua presente e reservada. Na área do banco, criar o diretório junto com o primeiro arquivo de dados necessário. Omitir estruturas vazias.

O emissor DEVE pular o valor ocupado, registrar o valor e o motivo da lacuna e prosseguir até o próximo elegível ou o esgotamento. Revalidar as reservas na revisão de integração e confrontar também a árvore final gerada antes do deploy. Se aparecer posteriormente uma pasta ou arquivo que tome a URI de um código já emitido, bloquear a revisão conflitante, indicar o caminho responsável e preservar a última publicação válida. A falta de cobertura da raiz impede a emissão dependente.

O build DEVE confrontar a gramática e suas equivalências com a árvore pública inteira, incluindo raízes, páginas `index`, aliases, caminhos normalizados, caixa, codificação e combinações arquivo/diretório. DEVE também verificar portabilidade da árvore-fonte e da árvore publicada. Rejeitar nomes de dispositivos reservados no Windows, pontos ou espaços finais, componentes que colidam sob comparação sem caixa e links simbólicos em entradas publicáveis. Um alfabeto sensível a caixa requer uma representação física que preserve a distinção mesmo em sistemas sem sensibilidade a caixa. O perfil DEVE reservar margem para nomes e caminhos no checkout do Windows. [Regras de nomes no Windows](https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file)

## Alfabeto e codificação

A gramática de cada modalidade DEVE ser derivada dos limites e conjuntos do perfil ativo. Para conversão posicional, o índice no alfabeto ordenado define o dígito e o tamanho do alfabeto define a base. Validar que os dígitos sejam únicos após a normalização configurada. A forma canônica DEVE distinguir zero de uma entrada vazia, proibir representações alternativas do mesmo número (por exemplo, zeros iniciais) e preservar inteiros grandes sem perda de precisão. O alocador DEVE validar toda emissão contra os cadastros existentes e contra as reservas.

| Candidato para o banco | Capacidade com seis símbolos, sem contar prefixo | Consequência |
| --- | ---: | --- |
| Base 32 ASCII sem distinção de caixa, com símbolos visualmente ambíguos excluídos | 1.073.741.824 combinações | Mais fácil de ditar. Exige documentar os símbolos omitidos e o comportamento para grafias parecidas. |
| Base 36 alfanumérica sem distinção de caixa | 2.176.782.336 combinações | Usa todas as letras ASCII e algarismos, com risco de confusão visual entre alguns pares. |
| Base 62 alfanumérica sensível a caixa | 56.800.235.584 combinações | Mais capacidade por símbolo. Alterar a caixa troca o código. |
| Base 64 sensível a caixa, com `-` e `_` adicionais | 68.719.476.736 combinações | Usa dois sinais seguros em URLs. O sublinhado continua disponível no código. O ponto de `_i.` separa as raízes internas de todas as sequências desse alfabeto. |

São combinações teóricas de seis posições livres. Em uma codificação posicional com largura variável, a quantidade de formas canônicas de seis dígitos é `(N-1) × N^5` antes de descontar reservas. Com caixa indiferente, as 52 letras se reduzem a 26 símbolos. Mesmo adicionando todos os caracteres não reservados de URL permitidos pelas proibições deste RCF (`-`, `_` e `~`), há apenas 39 símbolos antes das reservas. Bases superiores exigiriam validar caracteres adicionais de ponta a ponta. [Sintaxe genérica de URI](https://www.rfc-editor.org/rfc/rfc3986#section-2.3)

### Perfil inicial de códigos

Os valores a seguir descrevem a configuração inicial de referência. A validação e a alocação são determinadas pelo perfil carregado.

- **Manual.** De um a quatro segmentos de 1 a 32 caracteres. Cada segmento DEVE corresponder a `[A-Za-z0-9][A-Za-z0-9_-]*`. Normalizar somente `A–Z` para minúsculas antes de comparar, armazenar e derivar o caminho. Aplicar as reservas de nomes da árvore, inclusive em segmentos aninhados. `fulodetal` e `Amendoa/Plus` são exemplos válidos, sendo `amendoa/plus` a forma canônica do segundo.
- **Banco.** Um único segmento `~` seguido de um identificador posicional base 64. Usar, nesta ordem, `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_` como array de dígitos. A marca `~` discrimina a modalidade e fica fora do alfabeto numérico. Qualquer segmento inicial que comece por `~` e não satisfaça uma gramática publicada é inválido. O formato reserva `~~` para futura identificação explícita de versão. Usar a ordem de símbolos de base64url, com interpretação de inteiro posicional, sem padding e sem conversão de bytes. [Alfabeto base64url](https://www.rfc-editor.org/rfc/rfc4648#section-5)
- **Alocação.** O contador inicial emite em sequência crescente a partir de zero, com inteiro sem sinal de 64 bits e aritmética exata. Nesse alfabeto, `~A` representa zero e `~P__________` é o maior valor. Com 11 dígitos, o primeiro está entre `B` e `P`. Calcular o limite da representação a partir da base e do intervalo numérico configurados. Preservar a identidade dos códigos emitidos e o contador monotônico para evitar reatribuição. A emissão e o avanço do contador fazem parte da mesma transação de cadastro.

## Derivação e escala dos shards

O perfil DEVE fixar entradas, algoritmo, parâmetros, representação dos componentes de caminho, extensão de arquivo e vetores de teste. O mesmo cálculo DEVE ser usado no build, no resolvedor e no cadastro. A derivação deve depender somente do código canônico e do perfil embutido. É proibido calcular profundidade por tentativa de acesso, carregar manifestos em runtime ou inferir o formato pelo sucesso de um GET.

No particionamento por resto, calcular o módulo `M` em base `N` aplicando `resto = (resto × N + dígito) mod M` a cada dígito, a partir de zero e com aritmética exata. Usar apenas um sufixo de `k` dígitos se `N^k` for múltiplo de `M`. A base e os índices dos dígitos vêm do alfabeto ativo. O modelo de caminho e a representação dos buckets vêm do layout ativo.

| Particionamento | Benefício | Custo e condição de uso |
| --- | --- | --- |
| Prefixo literal em blocos de um ou dois símbolos | Fácil de localizar à mão. Blocos de dois geram até 1.296 ramificações em base 36 e 4.096 em base 64. | Prefixos comuns e IDs sequenciais podem concentrar registros. Usar só com distribuição e nomenclatura física verificadas. |
| Resto do identificador sequencial por quantidade fixa de buckets | Distribuição previsível para alocação sequencial e cálculo direto. | Depende de IDs numéricos. IDs escolhidos por pessoas podem concentrar registros se o perfil aceitar essa opção. |
| Prefixo de hash estável do código, em diretórios de fan-out baixo | Independe da grafia escolhida e espalha códigos semelhantes. Os nomes físicos podem ser minúsculos mesmo para códigos sensíveis a caixa. | Caminhos menos legíveis. Colisões de bucket são esperadas e resolvidas pelo código inteiro no JSON. Medir custo do hash e concentração real. |

Exemplo de estimativa com 100.000 registros, distribuição uniforme e média de 120 bytes por registro no JSON, sem contar envelope, compressão ou cabeçalhos.

| Buckets possíveis | Registros por bucket em média | JSON médio por bucket |
| ---: | ---: | ---: |
| 64 | 1.562,50 | 183,1 KiB |
| 256 | 390,63 | 45,8 KiB |
| 1.024 | 97,66 | 11,4 KiB |
| 4.096 | 24,41 | 2,9 KiB |

A média não limita o maior shard. Comparar com uma amostra real ou simulada explicitando comprimento das URLs, distribuição dos códigos, maior shard, P50/P95 de bytes por **consulta**, quantidade de arquivos e fan-out. Medir compressão no host e custo de Git, build, deploy e manutenção. Como referências externas, o GitHub recomenda até 3.000 entradas por diretório no repositório. O Pages documenta limite de 1 GB publicado, timeout de deploy de 10 minutos e limite flexível de 100 GB de banda mensal. Esses valores precisam ser reverificados ao implementar e operar. [Limites do repositório](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) · [Limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

O perfil escolhido DEVE definir um teto de corpo para o cliente, um teto operacional de shard para o build e como ampliar capacidade. Ambos devem comportar os registros válidos existentes. Alterações de prefixo, alfabeto, normalização ou caminho DEVEM preservar a classificação de códigos emitidos e o destino associado. O build deve rejeitar combinações ambíguas. Para alterações de gramática, a configuração pode manter os perfis anteriores em paralelo e reservar um prefixo disjunto para novas emissões. Para alterações apenas de layout, o build pode reempacotar todo o banco junto com o resolvedor num mesmo artefato, desde que preserve os caminhos usados por bundles anteriores durante a transição de caches. Nenhuma migração autoriza descobrir a versão com outra consulta.

### Perfil inicial de shards

Para a fase de até 10 mil cadastros, o layout de referência `p1` usa 256 buckets. Como `64²` é múltiplo de 256, bastam os índices dos dois últimos dígitos, com zero na ausência do penúltimo. Calcular `bucket = (penultimo × 64 + ultimo) mod 256`. Nesse layout, a raiz é `_i.s` e o resultado usa dois dígitos hexadecimais minúsculos, preservando zero à esquerda. O primeiro é o diretório, o segundo é o nome-base do JSON. A árvore tem até 16 diretórios com até 16 arquivos cada.

| Código | Bucket | Arquivo relativo à base |
| --- | --- | --- |
| `~A` | `00` | `_i.s/p1/0/0.json` |
| `~BA` | `40` | `_i.s/p1/4/0.json` |
| `~Qa` | `1a` | `_i.s/p1/1/a.json` |
| `~qa` | `9a` | `_i.s/p1/9/a.json` |
| `~D_` | `ff` | `_i.s/p1/f/f.json` |
| `~EA` | `00` | `_i.s/p1/0/0.json` |

O layout `p1` conserva o envelope. O layout `p1l1` usa a [lista de pares](dados.md#formato-mínimo-dos-shards), canonização 1 e a tabela fixa de `a1` sem a tag manual. Nos seis vetores acima, trocar apenas o segmento `p1` por `p1l1`. Cada leitor DEVE aceitar somente o corpo de seu layout. Na transição, gerar ambas as projeções da mesma revisão e conferir a igualdade dos pares ativos antes de publicar. A ausência ou falha de uma resposta nunca autoriza consultar o outro caminho.

Com 10 mil alocações consecutivas, há 39 ou 40 registros por bucket, ou cerca de 4,6 KiB por shard na hipótese de 120 bytes por registro. Usar inicialmente 16 KiB de JSON UTF-8 decodificado como limite do build para arquivos de dados, inclusive manuais, e 32 KiB como limite de leitura no cliente. Ambos abrangem o JSON inteiro, incluindo o envelope quando presente, e precisam estar na configuração central. Acompanhar o maior shard e iniciar avaliação da expansão ao atingir 75% do limite de build. Se os dados excederem o limite antes da expansão, preservar a publicação válida e manter a operação que causou o excedente pendente com diagnóstico.

Para crescer além de 100 mil, testar como primeira expansão `p2` com `mod 4096` sobre o mesmo par de dígitos, em três dígitos hexadecimais com preenchimento e caminho `_i.s/p2/<primeiro>/<segundo>/<terceiro>.json`. São cerca de 24 registros por bucket em 100 mil alocações, pela mesma hipótese, sem alterar os códigos públicos. Antes de ativar `p2`, medir limites e validar coexistência de resolvedores antigos e novos. Gerar ambos os layouts a partir do mesmo snapshot durante o período de compatibilidade e atualizar ambos em cada publicação desse período. Cada bundle continua consultando somente o layout que traz embutido. Encerrar a compatibilidade só após verificar a política de cache do host e a janela estabelecida para bundles antigos. Se a expansão exceder o orçamento de compatibilidade, programar a transição mais cedo ou publicar uma versão de rota separada para novas emissões.
