# Dados e canonização

## Identidade e representação

Cada código canônico ativo identifica exatamente um destino canônico e cada destino canônico ativo tem exatamente um código, considerando o conjunto das duas modalidades. O repositório é a fonte de verdade. A conferência global DEVE percorrer as duas modalidades usando a equivalência de código de [Rotas](rotas.md) e a equivalência de destino desta norma.

O formato inicial de dados é JSON compacto, UTF-8, com envelope `["to.jcem", versaoDados, versaoCanonizacao, registros]`. As duas versões começam em 1 e devem ser inteiros positivos conhecidos pelo leitor. Cada entrada de `registros` é a tupla `[codigoCanonico, urlCanonica]`. Um JSON manual contém exatamente uma entrada para o seu diretório. Um shard contém uma ou mais entradas ordenadas pelo código ASCII, sem repetição, todas atribuídas ao seu caminho pela função do perfil. Shards vazios são omitidos. O código armazenado é completo e relativo à base, sem barras externas e com o discriminador do banco quando aplicável. O exemplo cadastra o código manual `amendoa/plus`.

```json
["to.jcem",1,1,[["amendoa/plus","https://example.org/guia#inicio"]]]
```

O JSON DEVE conter o destino completo para resolução direta. Índice reverso e [associação de autoria ao código](../operacao/cadastros.md#identidade-e-autoria) pertencem à gestão e ficam fora do artefato de runtime. A consulta inversa DEVE aplicar a canonização ativa e devolver o código pela comparação da URL canônica completa. O índice pode ser refeito de uma leitura integral do repositório ou materializado de modo determinístico. Se persistido, DEVE ser conferido por recomputação a cada mutação e build. Hash, se utilizado para localizar uma entrada, nunca substitui a igualdade exata. Dados públicos e seu histórico devem ser tratados como públicos mesmo quando o índice reverso fica fora do Pages.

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
