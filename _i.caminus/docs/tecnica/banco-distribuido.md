# Banco distribuído do Caminus — leitura p1l1 e compatibilidade p1

Um cliente com o código `~EA` consegue calcular o único arquivo que deve baixar, mesmo sem conhecer os demais cadastros. Um administrador que possui a árvore completa consegue fazer a operação inversa e listar, pesquisar ou analisar todos os destinos. Ambos usam o mesmo perfil de caminhos, números, versões e aliases descrito abaixo.

## Do cadastro ao arquivo público

No repositório [CaminusURI/demo](https://github.com/CaminusURI/demo), a fonte distribuída versionada é `_i.acervo/banco/registros.json`. Ela contém um array JSON de pares de strings `[codigo,destino]`. A ordem de entrada é livre. `[]` representa o banco vazio e gera zero shards. A fonte manual fica em `_i.acervo/manual/<código>/data.json`. A árvore publicada expõe as pastas manuais e os shards calculados. Para ler o banco público, bastam essa árvore e o perfil da mesma revisão. O histórico de emissão, a titularidade e as solicitações são informações de gestão e não podem ser reconstruídos desses arquivos.

Com os três cadastros distribuídos abaixo, dois códigos compartilham arquivo. Use este conteúdo em `entrada.json` para reproduzir o exemplo.

```json
[["~A","https://example.org/artigos/um"],["~EA","https://example.org/artigos/dois"],["~B","https://example.org/"]]
```

```text
raiz publicada/
  404.html
  index.html
  _i.s/
    p1l1/
      0/
        0.json       ~A e ~EA
        1.json       ~B
    p1/
      0/
        0.json       ~A e ~EA (layout compatível)
        1.json       ~B (layout compatível)
```

O leitor ativo consulta `_i.s/p1l1/0/0.json` tanto para `~A` quanto para `~EA`. A lista literal contém os dois pares em ordem ASCII de código, sem envelope.

```json
[["~A","https://example.org/artigos/um"],["~EA","https://example.org/artigos/dois"]]
```

Essa lista já é um arquivo válido em UTF-8. O gerador também avalia a representação com aliases e a compactação zlib. Dentro de um mesmo arquivo, use URLs literais em todos os pares ou aliases em todos. O leitor rejeita a mistura mesmo quando a chave solicitada está correta.

O leitor anterior consulta `_i.s/p1/0/0.json`. Durante a transição, a gestão gera os dois arquivos a partir da mesma revisão. Cada navegador faz um único GET de dados no formato do seu leitor, mesmo se a resposta falhar. O envelope de quatro elementos da tabela abaixo pertence exclusivamente a `p1`. As posições começam em zero.

| Posição | Tipo | Significado e valores |
| --- | --- | --- |
| 0 | string | Identificador literal `"to.jcem"`, inclusive maiúsculas/minúsculas. |
| 1 | número | Versão da representação dos destinos. `1` significa URL literal. `2` usa o dicionário de aliases abaixo. Um arquivo usa uma única versão para todas as tuplas. |
| 2 | número | Versão da canonização de URLs. O perfil atual exige `1` nas duas representações. |
| 3 | array não vazio | Cada elemento é um array de exatamente duas strings, o código completo e seu destino na representação indicada pela posição 1. |

Parênteses, comentários, trailing commas, chaves nomeadas, tuplas abreviadas ou campos adicionais são inválidos. Aplicam-se os delimitadores, as aspas duplas e os escapes normais de JSON. O escritor usa UTF-8 sem BOM, espaços supérfluos ou quebra de linha final. O leitor textual aceita espaços JSON antes do array e um BOM UTF-8 inicial. Os registros têm ordem ASCII estritamente crescente de **código completo**. Isso difere de ordenar o valor inteiro ou usar regras de idioma. Todo registro precisa pertencer ao bucket físico que o contém. O leitor examina inclusive as tuplas posteriores ao resultado encontrado.

No [cadastro manual](../uso/cadastros-manuais.md), o caminho da pasta determina o código e o arquivo `data.json` pode conter apenas `["https://example.org/"]`. O envelope manual antigo continua aceito com versão de dados 1, uma única tupla, código igual ao caminho canônico sem barras externas e URL literal.

## Inteiro, código e caminho

1. O intervalo inclusivo dos identificadores é de 0 a 18.446.744.073.709.551.615. Trabalhe com inteiros exatos (`BigInt` em JavaScript). Para codificar, escreva o número em base 64 posicional, com o dígito mais significativo à esquerda, e anteponha `~`. O alfabeto, em ordem de valor, é `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_`. A comparação distingue caixa. `A` é zero e `_` é 63. Não há padding.
2. Para decodificar, remova exatamente um `~`. Com o acumulador iniciado em zero, multiplique por 64 e some o índice de cada símbolo. Exija ao menos um dígito e rejeite caracteres fora do alfabeto, zero inicial em mais de um dígito e transbordamento. `~A` representa zero, `~BA` representa 64 e `~P__________` representa o máximo. Uma barra ao final invalida a rota distribuída.
3. O bucket é o resto do inteiro por 256. Expresse-o em **dois** dígitos hexadecimais minúsculos, com zero à esquerda. O recurso relativo à base pública é `_i.s/p1l1/<primeiro>/<segundo>.json`. Assim, `~EA` vale 256, com resto 0, e `~D_` vale 255, com resto 255 e caminho `_i.s/p1l1/f/f.json`. Para o leitor anterior, troque apenas o segmento `p1l1` por `p1`.
4. Agrupe pelo caminho e ordene cada grupo por código ASCII. Um novo registro pode ocupar um bucket vazio ou juntar-se aos registros de um arquivo já existente. Cada layout admite até 16 diretórios com até 16 arquivos cada. Um bucket vazio é omitido. O limite por arquivo é em bytes, sem quantidade fixa de linhas ou de tuplas. O perfil não subdivide automaticamente um bucket cheio e não cria um índice de descoberta.

A emissão automática sequencial e a preservação de lacunas e códigos removidos têm contrato próprio. A criação manual de um vetor em uma árvore de ensaio apenas estabelece as associações daquela árvore. Importar dados públicos para gestão exige também a evidência administrativa correspondente. [Alocação e layouts](../../../_i.rcf/arquitetura/rotas.md) · [Estado de emissão](../../../_i.rcf/operacao/cadastros.md)

## URLs e igualdade

Antes de aceitar o texto recebido, exija `http://` ou `https://` sem distinguir caixa e uma autoridade não vazia antes do primeiro `/`, `?` ou `#`. Recuse `@` na autoridade, inclusive credenciais vazias, contrabarra, caracteres ASCII U+0000–U+0020 e U+007F, e cada `%` que não venha seguido de dois dígitos hexadecimais. Analise por WHATWG URL, exija hostname e obtenha `href`. Essa serialização é o destino canônico. Em dados **armazenados**, a igualdade com o texto original deve ser exata.

Por exemplo, a entrada de cadastro `HTTPS://EXAMPLE.ORG:443` canoniza para `https://example.org/`. O valor armazenado já deve ter essa segunda grafia. Para pesquisa inversa, canonize a consulta e compare toda a string. Preserve os componentes emitidos pelo parser, inclusive a ordem e repetições da query, escapes e fragmento. A unicidade vale tanto para o código quanto para a URL canônica, inclusive entre o acervo manual e o banco.

## Dicionário de aliases da versão 2

Em `p1`, a versão 2 do envelope indica o uso de aliases. Em `p1l1`, cada URL começa com `http://` ou `https://` quando literal, ou com um dos seletores `0` a `3` quando codificada. O perfil fixa a tabela abaixo para ambos os leitores. O primeiro caractere seleciona um prefixo. Cada token subsequente é um caractere literal, `!!` para uma exclamação literal, ou `!` seguido de um identificador de segmento. Os valores do dicionário são literais com distinção de caixa.

| Seletor | Prefixo | Seletor | Prefixo |
| --- | --- | --- | --- |
| `0` | `https://` | `1` | `http://` |
| `2` | `https://www.` | `3` | `http://www.` |

| Token | Segmento | Token | Segmento |
| --- | --- | --- | --- |
| `!a` | `github.com/` | `!g` | `.net/` |
| `!b` | `youtube.com/watch?v=` | `!h` | `/articles/` |
| `!c` | `youtu.be/` | `!i` | `/blog/` |
| `!d` | `wikipedia.org/wiki/` | `!j` | `/posts/` |
| `!e` | `.com/` | `!k` | `?utm_source=` |
| `!f` | `.org/` | `!l` | `&utm_medium=` |

Escolha o maior prefixo que combina com o início. Percorra o restante da URL uma única vez, da esquerda para a direita. Em cada posição, consuma o segmento mais longo que combinar. Se nada combinar, copie o caractere e duplique cada exclamação copiada. O processo serve para a URL inteira, sem particionar domínio, caminho, query ou fragmento. Na leitura, consuma o seletor e depois expanda os tokens, sem reinterpretar a saída. Rejeite seletor ou token desconhecido e escape final incompleto. Recodifique o resultado e exija igualdade exata com a representação recebida. Por exemplo, `2example!fa!!b?x=%2F#` expande para `https://www.example.org/a!b?x=%2F#`. A versão com o segmento `.org/` por extenso decodificaria para a mesma URL, mas falha na recodificação.

## Quatro representações físicas

Para cada bucket ocupado, o escritor serializa uma versão literal e outra com aliases, no formato próprio de cada layout. Valida ambas e limita a 32.768 bytes UTF-8 a soma dos destinos reconstruídos em `p1l1` e no envelope com aliases de `p1`. Mantém somente os JSONs de até **16.384 bytes** cada, contando também delimitadores, aspas, escapes e códigos. Sem candidato elegível, a montagem falha. Para cada elegível produz também um único fluxo zlib contendo DEFLATE nível 6, janela de 32 KiB, sem dicionário externo. Escolhe a menor sequência de bytes. Em empate, a prioridade decresce de JSON literal para JSON com aliases, zlib do literal e zlib com aliases. A escolha é independente por arquivo.

Para os três registros deste guia, os tamanhos em bytes antes de qualquer compressão HTTP foram os seguintes. O menor valor de cada linha corresponde ao arquivo escolhido.

| Caminho | JSON literal | JSON com aliases | zlib literal | zlib com aliases |
| --- | ---: | ---: | ---: | ---: |
| `_i.s/p1l1/0/0.json` | 84 | 64 | 62 | **52** |
| `_i.s/p1l1/0/1.json` | 31 | **21** | 39 | 29 |
| `_i.s/p1/0/0.json` | 100 | 80 | 78 | **68** |
| `_i.s/p1/0/1.json` | 47 | **37** | 55 | 45 |

O leitor ativo encontra `[["~B","0example!f"]]` diretamente em `1.json`. Para ler `0.json`, primeiro expande o fluxo zlib e depois decodifica os aliases. Os próximos exemplos mostram o envelope preservado para leitores anteriores.

No caminho `_i.s/p1/0/0.json` do vetor, os dois candidatos textuais têm, respectivamente, 100 e 80 bytes.

```json
["to.jcem",1,1,[["~A","https://example.org/artigos/um"],["~EA","https://example.org/artigos/dois"]]]
```

```json
["to.jcem",2,1,[["~A","0example!fartigos/um"],["~EA","0example!fartigos/dois"]]]
```

Nesta geração, os candidatos zlib mediram 78 e **68 bytes**. O segundo foi publicado. Esta é a sequência correspondente em hexadecimal. Grave os bytes que ela representa, sem conversão para texto ou Base64.

```text
789c8b562ac9d7cb4a4ecd55d231d231d4898e56aa7354d2513248ad48cc2dc849554c4b2c2ac94ccf2fd62fcd558ad58956aa73c52e9d929f59ac141b1b0b00f9451a3a
```

A assinatura inicial é `78 9c` neste vetor. O corpo contém os blocos DEFLATE e os últimos quatro bytes contêm o Adler-32 do JSON expandido em ordem de rede. O checksum detecta erros de conteúdo e não autentica sua origem. Implementações de DEFLATE podem escolher blocos diferentes e ainda recuperar exatamente o mesmo JSON. Para o bucket vizinho `_i.s/p1/0/1.json`, os quatro candidatos mediram 47, **37**, 55 e 45 bytes. O arquivo publicado começa com `5b`, o byte de abertura do array, e contém diretamente:

```json
["to.jcem",2,1,[["~B","0example!f"]]]
```

## Reproduzir e consultar o vetor

Em uma pasta nova, salve o primeiro array de três pares como `entrada.json`. Salve o programa abaixo como `exemplo.mjs` e execute `node exemplo.mjs` com Node.js 24. Ele utiliza apenas a biblioteca padrão, gera dois arquivos por formato, reabre os quatro arquivos e confere os destinos. Em seguida, executa busca por código, consulta reversa e filtro. Para repetir o ensaio, use outra pasta vazia. A gravação exclusiva impede substituir os arquivos anteriores. O programa cobre apenas os dois fragmentos usados pelo vetor. Um leitor geral deve aplicar todo o dicionário e as validações descritas acima.

```javascript
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';

const entrada = JSON.parse(readFileSync('entrada.json', 'utf8'));
const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function caminho(codigo) {
  assert.match(codigo, /^~(?:A|[B-Za-z0-9_-][A-Za-z0-9_-]*)$/);
  let valor = 0n;
  for (const digito of codigo.slice(1)) valor = valor * 64n + BigInt(alfabeto.indexOf(digito));
  assert.ok(valor <= 18446744073709551615n);
  const hex = (valor % 256n).toString(16).padStart(2, '0');
  return '_i.s/p1/' + hex[0] + '/' + hex[1] + '.json';
}

const grupos = new Map();
for (const [codigo, url] of entrada) {
  const arquivo = caminho(codigo);
  if (!grupos.has(arquivo)) grupos.set(arquivo, []);
  grupos.get(arquivo).push([codigo, url]);
}
const indice = new Map();
for (const [arquivo, pares] of grupos) {
  pares.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const compactos = pares.map(([codigo, url]) => {
    assert.match(url, /^https:\/\/example\.org\/[a-z/]*$/);
    return [codigo, url.replace('https://example.org/', '0example!f')];
  });
  const diretos = [[1, pares], [2, compactos]]
    .map(([v, p]) => Buffer.from(JSON.stringify(['to.jcem', v, 1, p])))
    .filter(bytes => bytes.length <= 16384);
  assert.ok(diretos.length);
  const candidatos = [...diretos, ...diretos.map(bytes => deflateSync(bytes, { level: 6 }))];
  const menor = candidatos.reduce((a, b) => b.length < a.length ? b : a);
  mkdirSync(dirname(arquivo), { recursive: true });
  writeFileSync(arquivo, menor, { flag: 'wx' });
  // Gerar arquivo do bucket ativo com /p1l1/
  const arquivoL1 = arquivo.replace('/p1/', '/p1l1/');
  const listas = [pares, compactos]
    .map(lista => Buffer.from(JSON.stringify(lista)))
    .filter(bytes => bytes.length <= 16384);
  assert.ok(listas.length);
  const candidatosL1 = [...listas, ...listas.map(bytes => deflateSync(bytes, { level: 6 }))];
  const menorL1 = candidatosL1.reduce((a, b) => b.length < a.length ? b : a);
  mkdirSync(dirname(arquivoL1), { recursive: true });
  writeFileSync(arquivoL1, menorL1, { flag: 'wx' });
  // Validar arquivo gerado
  const bytesL1 = readFileSync(arquivoL1);
  let jsonL1 = bytesL1;
  if (bytesL1[0] === 0x78) {
    const fluxo = inflateSync(bytesL1, { maxOutputLength: 32768, info: true });
    assert.equal(fluxo.engine.bytesWritten, bytesL1.length);
    jsonL1 = fluxo.buffer;
  }
  const paresL1 = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(jsonL1));
  if (paresL1[0][1].startsWith('0example!f')) {
    assert.deepEqual(paresL1, compactos);
    const decodificados = paresL1.map(([cod, dest]) => [cod, dest.replace('0example!f', 'https://example.org/')]);
    assert.deepEqual(decodificados, pares);
  } else {
    assert.deepEqual(paresL1, pares);
  }
}
for (const arquivo of grupos.keys()) {
  const bytes = readFileSync(arquivo);
  assert.ok(bytes.length <= 32768);
  let json = bytes;
  if (bytes[0] === 0x78) {
    const fluxo = inflateSync(bytes, { maxOutputLength: 32768, info: true });
    assert.equal(fluxo.engine.bytesWritten, bytes.length);
    json = fluxo.buffer;
  }
  const [id, versao, canonizacao, pares] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(json));
  assert.equal(id, 'to.jcem');
  assert.ok(versao === 1 || versao === 2);
  assert.equal(canonizacao, 1);
  for (const [codigo, destino] of pares) {
    assert.equal(caminho(codigo), arquivo);
    const url = versao === 1 ? destino : destino.replace('0example!f', 'https://example.org/');
    assert.equal(new URL(url).href, url);
    indice.set(codigo, url);
  }
}
assert.deepEqual(indice, new Map(entrada));
console.log(indice.get('~EA'));
console.log([...indice].find(([, url]) => url === 'https://example.org/')[0]);
console.log([...indice.values()].filter(url => new URL(url).pathname.startsWith('/artigos/')).length);
```

A saída esperada contém `https://example.org/artigos/dois`, `~B` e `2` em três linhas. Para montar a árvore de ensaio manualmente, use uma pasta vazia e siga estes passos.

1. Em `_i.s/p1l1/0/0.json`, salve a lista literal de `~A` e `~EA` mostrada no início. Em `_i.s/p1l1/0/1.json`, grave `[["~B","0example!f"]]`.
2. Em `_i.s/p1/0/`, salve os bytes do vetor hexadecimal em `0.json` e o envelope de 37 bytes em `1.json`. Também é válido salvar o envelope literal de 100 bytes em `0.json`.
3. Copie os dois HTMLs do pacote à raiz e configure a hospedagem para entregar a 404 preservando a rota solicitada. Ao abrir `/~EA`, confira um GET para `/_i.s/p1l1/0/0.json` com o leitor ativo ou `/_i.s/p1/0/0.json` com o anterior. Ambos devem levar a `https://example.org/artigos/dois`.

## Implementar um leitor de produção

- **Descoberta local.** Em um snapshot completo, percorra `_i.s/p1l1/` e confira `_i.s/p1/` separadamente. Compare os mapas finais de código e destino sem contar duas vezes os mesmos registros. Em cada layout, valide o caminho de cada um e confira todas as tuplas. Um banco vazio pode omitir até o diretório `_i.s`. Mantenha um mapa de código para URL e outro de URL para código para detectar duplicações globais e oferecer busca reversa. Para incluir cadastros manuais nas estatísticas, leia os `data.json` das pastas válidas e aplique a mesma unicidade de destino. Uma cópia parcial não demonstra ausência global.
- **Consulta remota.** A 404 valida a grafia do código e calcula o caminho na base pública. Rota inválida termina antes de consultar dados. Para uma rota válida, solicita somente o shard na mesma origem, sem credenciais, com cache `no-store`, recusando redirecionamentos do arquivo. O prazo do perfil é de 15.000 ms para a tentativa, incluindo o processamento. O leitor de dados exige HTTP 200. Uma resposta 404/410 indica recurso ausente. Um shard válido sem o código indica código ausente. HTML no lugar de dados, falha de rede e resposta HTTP inesperada têm tratamentos próprios. A consulta não segue links da árvore para procurar outro arquivo.
- **Entrada física.** Limite o corpo lido a 32.768 bytes, mesmo sem Content-Length. Se o primeiro byte for `78` hexadecimal, infle **um** fluxo zlib com o mesmo limite de saída, exigindo fim do fluxo, checksum válido e consumo de toda a entrada. Recuse truncamento, bytes adicionais, gzip ou DEFLATE cru. Nos demais casos, interprete o corpo como JSON textual. Decodifique UTF-8 estrito e confira o tipo de conteúdo, quando presente. São aceitos `application/json`, subtipos com sufixo `+json`, `text/plain` e `application/octet-stream`. O servidor pode enviar os bytes armazenados sem Content-Encoding. Eventual compressão HTTP é desfeita pelo navegador antes da inspeção do corpo.
- **Validação lógica.** Confira a lista de pares em `p1l1` ou o envelope e a versão em `p1`. Verifique todas as tuplas, a ordenação, a pertença ao bucket e cada URL. Em `p1l1` e na versão 2 de `p1`, contabilize os bytes UTF-8 conforme expande os tokens e rejeite a tentativa de ultrapassar o saldo de 32.768 bytes de destinos do arquivo. Falhas de qualquer tupla invalidam o shard inteiro. Use a URL reconstruída somente após completar a validação. A navegação faz uma checagem adicional contra laço com o próprio endereço, o resolvedor e seus caminhos de dados nas montagens configuradas.
- **Casos de rejeição.** `~AA` tem zero inicial; `~B` em `0/0.json` pertence a outro bucket; duas tuplas `~A` violam ordenação estrita; o seletor inicial `4` é desconhecido; `0example!fpath!` termina em escape incompleto. Um HTML que veio com status 200 não é shard. Em caso de falha, preserve a última publicação válida antes de gerar uma substituta.

A configuração da revisão contém os limites, os alfabetos e o dicionário efetivamente embutidos. Outros layouts discutidos no planejamento exigem instalação de um perfil que os suporte. [Perfil de referência](https://github.com/CaminusURI/Caminus/blob/6167923a50d94eb3b66b617b703d1e5a8fb17e34/_i.caminus/config/caminus.json) · [Contrato de dados](../../../_i.rcf/arquitetura/dados.md) · [Contrato de resolução](../../../_i.rcf/arquitetura/resolvedor.md)
