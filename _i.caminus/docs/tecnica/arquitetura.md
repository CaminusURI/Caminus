# Arquitetura e operação

O Caminus usa a página de erro da hospedagem como ponto de entrada para links curtos. Em uma visita a uma rota válida, o host entrega o `404.html` preservando a URI. O resolvedor classifica o caminho no navegador, deriva o nome do arquivo na mesma origem e consulta seus dados. Depois de validar o registro e o destino, inicia a navegação. A entrega do HTML e a navegação final são operações distintas do GET de dados.

| Rota de exemplo | Arquivo consultado no perfil ativo | Como o destino é localizado |
| --- | --- | --- |
| `/guia/inicio/` | `/guia/inicio/data.json` | As pastas dão o código. O arquivo pode conter apenas `["https://example.org/guia"]`. |
| `/~A` | `/_i.s/p1l1/0/0.json` | O identificador determina o arquivo. O leitor procura o par cuja chave é `~A`. |

Em um [cadastro manual](../uso/cadastros-manuais.md), `/guia/inicio` e `/guia/inicio/` consultam o mesmo arquivo. O leitor também aceita o envelope anterior e confere se o código gravado coincide com o caminho da pasta.

No banco distribuído, cada arquivo agrupa um ou mais destinos. Esse arquivo, chamado *shard*, contém no formato `p1l1` uma lista de pares `[código, destino]` sem envelope. O gerador escolhe entre JSON compacto e seus bytes comprimidos com DEFLATE no formato zlib. O JavaScript da 404 inclui o descompactador e reconstrói a URL canônica antes de navegar.

Durante a transição, a gestão gera também `/_i.s/p1/0/0.json` com o envelope `p1` para leitores antigos. Ambos os arquivos representam a mesma revisão. Para confirmar uma inclusão, alteração ou remoção, a gestão verifica os dois formatos na mesma tentativa. Cada navegador faz **um GET de dados** no caminho do seu leitor. Mesmo em caso de falha, ele encerra a tentativa sem consultar o outro formato. Veja o [banco distribuído e o vetor de compatibilidade](banco-distribuido.md).

## Trabalhar no checkout

Use Git, Node.js 24 e npm. Na raiz do checkout, instale as dependências das ferramentas e compile:

```sh
npm ci --prefix _i.caminus/produto
npm ci --prefix _i.caminus/prototipos/interfaces
npm run build
```

O compilador lê as fontes TypeScript e SCSS e os modelos de interface. Os arquivos `404.model.html` e `noscript.html` em `_i.caminus/prototipos/interfaces/` podem ser editados e visualizados separadamente. O build incorpora os fragmentos, o JavaScript, o CSS e as traduções em `_i.caminus/dist/produto/404.html`.

## Preparar um release

Use uma revisão Git limpa do produto com acesso às dependências fixadas nos lockfiles. O build usa a mesma implementação JavaScript de DEFLATE no Windows e no Linux. Escolha uma versão estável `X.Y.Z` e um diretório de saída que ainda não exista, de preferência fora do checkout. Na raiz de `CaminusURI/Caminus`, o comando abaixo usa `0.3.0` como exemplo de versão a preparar.

```sh
npm run release -- preparar 0.3.0 ../entrega-caminus-0.3.0
```

O comando cria um checkout limpo do commit atual, recompila o produto, confere o conteúdo dos ZIPs e imprime o SHA da revisão e os SHA-256. Ele gera exatamente dois arquivos:

| Arquivo | Conteúdo e consumidor |
| --- | --- |
| `caminus-X.Y.Z.zip` | Duas páginas HTML, workflow, template de Issue, CLI empacotada e política inicial. Extraído na raiz do repositório da instalação. |
| `caminus-docs-X.Y.Z.zip` | `VERSION` com `X.Y.Z`, README, licença, RCF, as normas Markdown de `_i.rcf/` e os guias Markdown de `_i.caminus/docs/`. Pronto para leitura offline e renderização por versão no portal. |

A preparação termina localmente. Após autorização de publicação, use `npm run release -- publicar X.Y.Z <diretório-dos-ZIPs>` com o GitHub CLI autenticado e permissão para criar releases no produto. O comando confirma o SHA de `main`, recusa uma versão já existente, recompila os dois arquivos e compara seus digests antes de anexá-los a um rascunho. Somente após validar os dois assets o torna público. Cada atualização adota uma nova tag. As tags 0.1.0 e 0.2.0 conservam sua distribuição histórica em `.tar.gz`.

## Montar os consumidores

| Repositório | Como reproduzir o build ou a publicação |
| --- | --- |
| [Portal institucional](https://github.com/CaminusURI/institucional) | No checkout do portal, com GitHub CLI autenticado para leitura, execute `npm ci --ignore-scripts`, `npm test` e `npm run build`. Sirva `dist/` ou execute **Publicar portal institucional → Run workflow**. O gerador usa os ZIPs documentais das tags oficiais e publica em [caminus.jcem.pro](https://caminus.jcem.pro/). |
| [Demonstração](https://github.com/CaminusURI/demo) | Em **Publicar demonstração → Run workflow**, reconstrua a demo. Cada build obtém o pacote estável e o perfil e construtores do commit de sua tag. Publica a projeção de `_i.acervo/manual/` e `_i.acervo/banco/registros.json` em [d.caminus.jcem.pro](https://d.caminus.jcem.pro/). A reimplantação preserva as fontes do acervo. |
| [Suíte de testes](https://github.com/CaminusURI/tests) | No checkout de testes, execute `node scripts/verificar.mjs` com Git, Node.js 24, npm, Python 3 e Firefox. Em **Testar Caminus → Run workflow**, informe o SHA do produto quando precisar de uma revisão específica. O runner instala dependências, compila os ZIPs, exercita os contratos e publica o [relatório identificado pelo SHA](https://t.caminus.jcem.pro/). |

No portal, `/docs/` seleciona a versão documentada mais recente e `/docs/vX.Y.Z/` conserva um endereço por versão. Quando uma tag histórica dispõe apenas do pacote instalável, a interface indica a indisponibilidade de documentação empacotada para aquela tag. Os guias canônicos seguem no repositório principal.

O endereço curto da demo começa na raiz do próprio domínio. A origem de seus cadastros anteriores e as evidências de emissão disponíveis estão descritas no [histórico do acervo](https://github.com/CaminusURI/demo#proveni%C3%AAncia-e-emiss%C3%A3o). Em uma instalação que aceite Issues, a autoridade para a emissão é o estado versionado daquela instalação. [Guia de operação](../uso/instalacao.md)

## Diagnosticar uma resolução

Nas ferramentas de rede do navegador, confira a requisição inicial da rota, a consulta ao JSON ou shard e a navegação final. Uma página HTML devolvida no lugar dos dados, destino incompatível ou código ausente encerra a tentativa na interface de erro. A política de laços impede voltar ao próprio resolvedor. Os comportamentos de erro e as mensagens têm [contrato próprio](../../../_i.rcf/arquitetura/resolvedor.md).

[Guia de instalação](../uso/instalacao.md) · [RCF do Caminus](../../../RCF.md) · [Publicação e documentação](../../../_i.rcf/operacao/publicacao.md)
