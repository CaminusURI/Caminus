# Rotas e particionamento

## Base pública e caminho curto

Cada build DEVE embutir a base pública absoluta do pathname (com barras inicial e final), os aliases de publicação e os perfis de rota aceitos. Exemplos de base são `/` para domínio próprio e `/to.jcem/` para um site de projeto. A base é configuração de implantação. O segmento do repositório, a origem dos dados e a modalidade nunca são deduzidos por sondagem ou por busca relativa à página de erro.

1. Ler apenas `location.pathname`; comparar a base completa com fronteira de segmento. A raiz da base, acesso direto a `404.html`, caminhos fora da base e recursos internos ficam fora do resolvedor. Query e fragmento de entrada não identificam códigos e não são anexados ao destino.
2. Separar em segmentos nas barras literais. Uma única barra terminal pode ser removida como alias. Rejeitar segmentos vazios internos, barra terminal repetida, percentuais inválidos e caracteres proibidos. Se o perfil aceitar aliases de escape, decodificar cada segmento uma vez e validar novamente; nunca dividir um segmento decodificado. Sequências que resultem em ponto, barra, contrabarra, percentual residual, caracteres de controle ou caracteres fora do alfabeto do perfil são inválidas. Um perfil que aceite somente a grafia literal rejeita qualquer `%`.
3. Selecionar a modalidade e a versão por regra local, antes de normalizar seus segmentos e compor o caminho de dados. Para rotas publicáveis, gerador, resolvedor e administrador usam o mesmo validador e as mesmas equivalências. A validação do navegador começa pelo caminho que ele expõe: o navegador pode já ter eliminado segmentos-ponto antes de carregar a página. Nunca cadastrar essas grafias nem prometer que o script pode recuperar os bytes originais da requisição.

Os caracteres `.` e `\` são proibidos em qualquer segmento de código. O literal `/` separa exclusivamente segmentos manuais. Um registro do banco distribuído tem um único segmento. Caso e aliases, prefixos, limites de comprimento e de profundidade e alfabeto de cada modalidade DEVERÃO estar definidos explicitamente no perfil ativo.

## Modalidades e árvore pública

| Modalidade | Caminho de dados |
| --- | --- |
| Manual | Uma raiz interna reservada, seguida por **todos** os segmentos canônicos do código como diretórios reais, mais o nome de arquivo definido no perfil. Um diretório intermediário pode conter seu próprio cadastro e subdiretórios. O JSON na folha de um caminho estabelece o cadastro desse caminho. |
| Banco distribuído | Uma raiz interna reservada por formato de particionamento, seguida pelo caminho determinístico calculado a partir do código canônico. Cada shard pode reunir vários códigos. Um código resolve diretamente para um shard, inclusive quando ele ainda não existe. |

O perfil DEVE expressar duas gramáticas disjuntas mesmo para códigos de segmento único e reservar a área interna na **primeira** posição da rota pública. A publicação DEVE manter diretórios de dados sob raízes internas reservadas. Nenhum arquivo, diretório, página de documentação ou redirect do host pode ocupar a URL curta de um código válido ou causar uma nova requisição para chegar ao JSON. Em particular, publicar os diretórios manuais diretamente na raiz dos códigos pode provocar canonicalização de caminho pelo host antes de carregar a 404.

O build DEVE confrontar a gramática e suas equivalências com a árvore pública inteira, incluindo raízes, páginas `index`, aliases, caminhos normalizados, caixa, codificação e combinações arquivo/diretório. DEVE também verificar portabilidade da árvore-fonte e da árvore publicada. Rejeitar nomes de dispositivos reservados no Windows, pontos ou espaços finais, componentes que colidam sob comparação sem caixa e links simbólicos em entradas publicáveis. Um alfabeto sensível a caixa requer uma representação física que preserve a distinção mesmo em sistemas sem sensibilidade a caixa. O perfil DEVE reservar margem para nomes e caminhos no checkout do Windows. [Regras de nomes no Windows](https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file)

## Alfabeto e codificação

A configuração versionada DEVE declarar o conjunto **ordenado** de símbolos, distinção de caixa, normalização somente ASCII quando aplicável, sintaxe das versões, limites e convenções de alocação. Se houver conversão posicional, o índice no array define o dígito. A forma canônica DEVE distinguir zero de uma entrada vazia, proibir representações alternativas do mesmo número (por exemplo, zeros iniciais) e preservar inteiros grandes sem perda de precisão. O resolvedor precisa apenas da identidade canônica e da função de shard. O alocador DEVE validar toda emissão contra os cadastros existentes e contra as reservas.

| Candidato para o banco | Capacidade com seis símbolos, sem contar prefixo | Consequência |
| --- | ---: | --- |
| Base 32 ASCII sem distinção de caixa, com símbolos visualmente ambíguos excluídos | 1.073.741.824 combinações | Mais fácil de ditar. Exige documentar os símbolos omitidos e o comportamento para grafias parecidas. |
| Base 36 alfanumérica sem distinção de caixa | 2.176.782.336 combinações | Usa todas as letras ASCII e algarismos, com risco de confusão visual entre alguns pares. |
| Base 62 alfanumérica sensível a caixa | 56.800.235.584 combinações | Mais capacidade por símbolo. Alterar a caixa troca o código. |
| Base 64 sensível a caixa, com `-` e `_` adicionais | 68.719.476.736 combinações | Usa dois sinais seguros em URLs. Se a raiz interna começar por `_`, a disjunção precisa ser garantida pela gramática, por exemplo com um prefixo obrigatório no banco. |

São combinações teóricas de seis posições livres. Em uma codificação posicional com largura variável, a quantidade de formas canônicas de seis dígitos é `(N-1) × N^5`; reservas reduzem a capacidade. Com caixa indiferente, as 52 letras se reduzem a 26 símbolos. Mesmo adicionando todos os caracteres não reservados de URL permitidos pelas proibições deste RCF (`-`, `_` e `~`), há apenas 39 símbolos antes das reservas. Bases superiores exigiriam validar caracteres adicionais de ponta a ponta. [Sintaxe genérica de URI](https://www.rfc-editor.org/rfc/rfc3986#section-2.3)

## Derivação e escala dos shards

O perfil DEVE fixar entradas, algoritmo, parâmetros, representação dos componentes de caminho, extensão de arquivo e vetores de teste. O mesmo cálculo DEVE ser usado no build, no resolvedor e no cadastro. A derivação deve depender somente do código canônico e do perfil embutido. É proibido calcular profundidade por tentativa de acesso, carregar manifestos em runtime ou inferir o formato pelo sucesso de um GET.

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

O perfil escolhido DEVE definir um teto de corpo para o cliente, um teto operacional de shard para o build e como ampliar capacidade. Ambos devem comportar os registros válidos existentes. Um novo perfil pode preservar códigos antigos reempacotando todo o banco junto com o resolvedor num mesmo artefato, desde que a transição com caches antigos seja comprovada. Se for necessário manter layouts lado a lado, o código já aceito deve continuar classificável localmente, por exemplo com uma nova marca de versão reservada para códigos novos. Nenhuma migração autoriza descobrir a versão com outra consulta.
