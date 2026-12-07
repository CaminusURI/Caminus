# RCF do to.jcem

O to.jcem é um encurtador de URLs sem servidor de aplicação. O GitHub Pages entrega arquivos estáticos e o navegador resolve o código e abre o destino. O cadastro manual por diretórios reais e o banco distribuído em shards coexistem. O cliente determina o arquivo de dados localmente e faz um único GET por tentativa de resolução de uma rota válida. A entrega inicial do `404.html` e a navegação ao destino são operações distintas desse GET.

## Como ler esta especificação

**DEVE**, **NÃO DEVE** e **PODE** indicam obrigação, proibição e permissão. Exemplos, estimativas e recomendações identificados no texto são informativos. Uma escolha pendente só entra em vigor quando sua decisão for incorporada à norma responsável. Um perfil que dependa dessa escolha pode ser experimentado isoladamente, com os parâmetros publicados como provisórios.

O RCF fixa o escopo e distribui a autoridade normativa pelas áreas abaixo. A norma da área é a definição canônica de seu contrato. Configurações, código, testes, guias e exemplos devem aplicá-lo. Diante de contradição entre normas, corrija a especificação antes de implementar a regra em disputa. Os protótipos servem como evidência de intenção e ponto de partida para regressões.

| Norma | Contrato canônico |
| --- | --- |
| [Rotas e particionamento](_RCF/arquitetura/rotas.md) | URI curta, modalidades, namespaces, perfil de códigos e derivação do arquivo. |
| [Dados e canonização](_RCF/arquitetura/dados.md) | Formato do JSON, equivalência de destinos, integridade e consulta reversa. |
| [Resolvedor](_RCF/arquitetura/resolvedor.md) | Consulta HTTP, validação da resposta, navegação e interface do `404.html`. |
| [Gestão de cadastros](_RCF/operacao/cadastros.md) | Identidade e autorização pelo GitHub, edição manual, processamento de Issues e transações. |
| [Build, publicação e documentação](_RCF/operacao/publicacao.md) | [Configuração centralizada](_RCF/operacao/publicacao.md#configuração-centralizada), estrutura do projeto, entrega por Actions e independência do produto. |
| [Verificação e aceite](_RCF/verificacao.md) | Critérios de aceite automatizados e operacionais. |

## Base examinada

O repositório contém três protótipos, um README inicial e a licença MPL 2.0. Esta revisão especifica a evolução desses artefatos.

| Artefato | O que orienta a especificação |
| --- | --- |
| [404.prop1.html](404.prop1.html) | Experimenta conversão posicional e distribuição em diretórios. O fluxo lê configuração, código e hash em três requisições sequenciais. A condição `true \|\| …` força XHR e a leitura de `location.href` mistura rota com os demais componentes da URL. O novo contrato exige configuração embutida, rota pelo caminho e destino completo na primeira resposta. |
| [404.prop2.html](404.prop2.html) | Experimenta GET assíncrono e cadastro por JSON. A expressão que remove o último segmento consulta `/data.json` para `/fulodetal` e `/amendoa/data.json` para `/amendoa/plus`. O atalho `/radio` inicia navegação sem encerrar a resolução. O array de uma URL não identifica o registro e a checagem com `new URL` não limita o esquema. O `noscript` combina conteúdo embutido e navegação externa. |
| [NOSCRIPT.prop.html](NOSCRIPT.prop.html) | Oferece uma fonte editável e visualizável com mensagens em quatro idiomas. O build deverá extrair o conteúdo do fragmento e manter o invólucro de prévia separado. |
