# RCF do Caminus

**Português (Brasil)** · [English (US)](../../RCF.md) · [Español](../es/RCF.md)

Caminus é um encurtador de URLs sem servidor de aplicação. O GitHub Pages entrega arquivos estáticos e o navegador resolve o código e abre o destino. O nome oficial foi escolhido pelo desenvolvedor em 8 de dezembro de 2026 pela associação criativa com caminhos até um destino. A [avaliação nominal](../planejamento.md#avaliação-de-caminus) registra os usos homônimos encontrados. A [norma de dados](../arquitetura/dados.md) define o cadastro manual de um destino e a compatibilidade com os envelopes já publicados.

O cadastro manual corresponde a diretórios reais contados desde a raiz do domínio e usa por padrão a URL canônica por extenso no JSON da pasta. A [forma textual compactada](../arquitetura/dados.md#cadastro-manual-opcional-com-string-compactada) é facultativa e exige habilitação explícita. Um diretório com filhos e sem esse arquivo reserva o caminho sem autorizar redirecionamento. Uma pasta totalmente vazia não gera reserva persistente. O banco distribuído agrupa registros em shards com compactação própria. O perfil de referência distingue as modalidades localmente e faz um único GET de dados por tentativa de rota válida. A entrega do `404.html` e a navegação ao destino são operações distintas desse GET. As condições para avaliar um perfil excepcional estão na [norma do resolvedor](../arquitetura/resolvedor.md#exceção-condicional-para-rotas-ambíguas).

O repositório [CaminusURI/Caminus](https://github.com/CaminusURI/Caminus) mantém o produto e as fontes canônicas dos guias e deste RCF. Cada novo release DEVE distribuir o ZIP instalável e o ZIP documental correspondentes à mesma revisão. Portal, demonstração com acervo e suíte de testes são consumidores com repositórios e publicações próprios. Consulte as [fronteiras de distribuição](../operacao/publicacao.md#estrutura-do-projeto).

## Como ler esta especificação

**DEVE**, **NÃO DEVE** e **PODE** indicam obrigação, proibição e permissão. Exemplos, estimativas e recomendações identificados no texto são informativos. Uma escolha pendente só entra em vigor quando sua decisão for incorporada à norma responsável. Um perfil que dependa dessa escolha pode ser experimentado isoladamente, com os parâmetros publicados como provisórios.

O RCF fixa o escopo e distribui a autoridade normativa pelas áreas abaixo. A norma da área é a definição canônica de seu contrato. Configurações, código, testes, guias e exemplos devem aplicá-lo. Diante de contradição entre normas, corrija a especificação antes de implementar a regra em disputa. Os protótipos servem como evidência de intenção e ponto de partida para regressões.

| Norma | Contrato canônico |
| --- | --- |
| [Rotas e particionamento](../arquitetura/rotas.md) | URI curta, modalidades, namespaces, perfil de códigos e derivação do arquivo. |
| [Dados e canonização](../arquitetura/dados.md) | Formato do JSON, equivalência de destinos, integridade e consulta reversa. |
| [Resolvedor](../arquitetura/resolvedor.md) | Consulta HTTP, validação da resposta, navegação e interface do `404.html`. |
| [Gestão de cadastros](../operacao/cadastros.md) | Identidade e autorização pelo GitHub, edição manual, processamento de Issues e transações. |
| [Núcleo e integrações opcionais](../operacao/integracoes.md) | Identidade institucional, autorização delegada, sincronização editorial e equivalência entre linguagens. |
| [Build, publicação e documentação](../operacao/publicacao.md) | [Configuração centralizada](../operacao/publicacao.md#configuração-centralizada), estrutura do projeto, entrega por Actions e independência do produto. |
| [Verificação e aceite](../verificacao.md) | Critérios de aceite automatizados e operacionais. |

## Base examinada

O [planejamento consolidado](../planejamento.md#pendências-para-decisão) reúne as perguntas em aberto e remete às normas responsáveis. A descrição abaixo corresponde ao inventário inicial.

A revisão inicial continha as três propostas HTML abaixo, um README inicial e a licença MPL 2.0. As novas [prévias de interface e seu contrato](../arquitetura/resolvedor.md#idiomas-e-prévias-visuais) são exclusivamente para avaliação.

| Artefato | O que orienta a especificação |
| --- | --- |
| [404.prop1.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop1.html) | Experimenta conversão posicional e distribuição em diretórios. O fluxo lê configuração, código e hash em três requisições sequenciais. A condição `true \|\| …` força XHR e a leitura de `location.href` mistura rota com os demais componentes da URL. O novo contrato exige configuração embutida, rota pelo caminho e destino completo na primeira resposta. |
| [404.prop2.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop2.html) | Experimenta GET assíncrono e cadastro por JSON. A expressão que remove o último segmento consulta `/data.json` para `/fulodetal` e `/amendoa/data.json` para `/amendoa/plus`. O atalho `/radio` inicia navegação sem encerrar a resolução. O array de uma URL não identifica o registro e a checagem com `new URL` não limita o esquema. O `noscript` combina conteúdo embutido e navegação externa. |
| [NOSCRIPT.prop.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/NOSCRIPT.prop.html) | Oferece uma fonte editável e visualizável com mensagens em quatro idiomas. O build deverá extrair o conteúdo do fragmento e manter o invólucro de prévia separado. |
