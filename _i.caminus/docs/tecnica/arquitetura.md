# Arquitetura e operação

O Caminus usa a página de erro da hospedagem como ponto de entrada para links curtos. Em uma visita a uma rota válida, o host entrega o `404.html` preservando a URI. O resolvedor classifica o caminho no navegador, deriva o nome do arquivo na mesma origem e consulta seus dados. Depois de validar o registro e o destino, inicia a navegação. A entrega do HTML e a navegação final são operações distintas do GET de dados.

| Rota de exemplo | Arquivo consultado no perfil inicial | Como o destino é localizado |
| --- | --- | --- |
| `/guia/inicio/` | `/guia/inicio/data.json` | A pasta e o código do registro devem coincidir. |
| `/~A` | `/_i.s/p1/0/0.json` | O identificador determina o shard; o leitor busca o registro correspondente dentro dele. |

Os shards agrupam destinos para equilibrar o tamanho do download e a quantidade de arquivos. Podem conter JSON compacto ou seus bytes comprimidos com DEFLATE no formato zlib. O JavaScript da 404 inclui o leitor necessário para ambientes sem descompactação nativa. O navegador recupera a URL canônica completa antes de navegar. O pacote público contém apenas os dados necessários ao redirecionamento. A gramática do perfil, a expansão de aliases e os limites de leitura estão nos [contratos de rota](../../../_i.rcf/arquitetura/rotas.md) e [de dados](../../../_i.rcf/arquitetura/dados.md).

## Trabalhar no checkout

Use Node.js 24, a versão usada pelo CI. Na raiz do checkout, instale as dependências das ferramentas e compile:

```sh
npm ci --prefix _i.caminus/produto
npm ci --prefix _i.caminus/prototipos/interfaces
npm run build
node --test _i.caminus/testes/*.test.mjs
```

O compilador lê as fontes TypeScript e SCSS e os modelos de interface. Os arquivos `404.model.html` e `noscript.html` em `_i.caminus/prototipos/interfaces/` podem ser editados e visualizados separadamente. O build incorpora os fragmentos, o JavaScript, o CSS e as traduções em `_i.caminus/dist/produto/404.html`.

## Preparar os dados e a publicação

O perfil está em `_i.caminus/config/caminus.json`; as fontes de montagem estão em `_i.caminus/config/estrutura.json`. Coloque os arquivos manuais em `_i.acervo/manual/` e mantenha os pares de código e destino em `_i.acervo/banco/registros.json`. A seção `acervo` configura esses caminhos. O construtor valida os dados e deriva os caminhos dos shards antes da publicação. Os espaços internos têm prefixo reservado com ponto. Consulte o [formato de cadastro manual](../uso/cadastros-manuais.md).

Com o GitHub CLI autenticado e permissão no repositório, `npm run publish` despacha o workflow do Pages para o SHA atual e acompanha sua conclusão. O workflow de release é separado. Em uma árvore limpa, `npm run release -- produto X.Y.Z --dry-run` verifica o nome do pacote. Retire `--dry-run` para solicitar a publicação da versão. O workflow compara o arquivo extraído com a montagem de referência, testa o resolvedor e publica o tar com seus hashes.

## Gerar o site e a documentação

Antes de publicar a apresentação, execute `npm ci --prefix _i.caminus/site --ignore-scripts` e `npm run build:site`. O segundo comando usa o GitHub CLI para consultar as versões e os arquivos de download. O gerador converte os guias e RCFs diretamente do Markdown, preserva as âncoras e confere as referências locais. A saída independente fica em `_i.caminus/dist/site/`. No Pages, o gerador coloca a apresentação em `/index.html` e seus recursos e documentos em `site.montagem`. Os códigos manuais e distribuídos continuam acessíveis desde a raiz do domínio. O antigo endereço da apresentação encaminha à raiz e conserva as âncoras com JavaScript ativo. O empacotador do release monta a 404 e o índice mínimo sem ler os cadastros. O Pages lê o acervo versionado e publica cada JSON manual na rota do código e cada shard na raiz interna do banco.

No branch principal, mudanças nas fontes do site, dos guias, dos RCFs, na configuração ou nos cadastros acionam o Pages. A conclusão bem-sucedida do workflow de release também atualiza a lista de downloads. O comando manual de publicação continua disponível.

## Diagnosticar uma resolução

Nas ferramentas de rede do navegador, confira a requisição inicial da rota, a consulta ao JSON ou shard e a navegação final. Uma página HTML devolvida no lugar dos dados, destino incompatível ou código ausente encerra a tentativa na interface de erro. A política de laços impede voltar ao próprio resolvedor. Os comportamentos de erro e as mensagens têm [contrato próprio](../../../_i.rcf/arquitetura/resolvedor.md).

[Guia de instalação](../uso/instalacao.md) · [RCF do Caminus](../../../RCF.md) · [Publicação e documentação](../../../_i.rcf/operacao/publicacao.md)
