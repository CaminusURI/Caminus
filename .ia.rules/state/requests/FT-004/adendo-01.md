# [FEATURE/ARCHITECTURE] Implementar integrações desacopladas com CMS/SSG e núcleo multiplataforma

## Objetivo

Ampliar o produto, como **frente secundária e desacoplada**, com plugins/adaptadores de integração para CMS e SSG, priorizando ecossistemas de publicação e geração de sites estáticos. As integrações devem permitir que páginas, posts e artigos criados, publicados ou alterados nesses sistemas sejam automaticamente processados pelo mecanismo já oferecido pelo produto, incluindo criação, cadastro, atualização e remoção de URLs curtas e dos respectivos códigos curtos.

As integrações NÃO DEVEM recriar, substituir, modificar ou duplicar as regras de negócio do produto. Sua responsabilidade é fornecer a interface entre o CMS/SSG e o núcleo do produto, expondo os recursos e as configurações existentes por meio dos mecanismos nativos e apropriados de cada plataforma.

A evolução deve tornar o produto **multilinguagem, desacoplado e agnóstico quanto ao consumidor**, mantendo equivalência funcional e contratual entre as implementações do núcleo e separando rigorosamente o núcleo das integrações.

## 1. Inspeção, preservação e arquitetura

- Inspecionar a implementação, os contratos, as regras de negócio, os mecanismos de geração/cadastro de URLs curtas e códigos curtos, a estrutura, a distribuição e a governança efetivamente existentes. Não presumir funcionamento, APIs, linguagens, recursos ou limitações não comprovados.
- Preservar o produto nativo e seu funcionamento atual, inclusive sua operação baseada em arquivos estáticos. As integrações constituem produto complementar; não devem tornar plugins, CMS, SSG, servidores ou serviços externos dependências do produto nativo.
- Identificar quais responsabilidades pertencem ao núcleo e quais pertencem a cada integração. O núcleo DEVE permanecer independente de CMS/SSG e não deve conter lógica de descoberta, instalação, ciclo de vida ou comunicação específica dessas plataformas.
- Cada plugin/adaptador DEVE atuar como camada de interface: interpretar os eventos, conteúdos, metadados, configurações e convenções do sistema consumidor; invocar o núcleo correspondente; e traduzir os resultados de volta ao formato e ao ciclo de vida daquele sistema.
- Implementar e organizar cada núcleo por linguagem e cada integração por plataforma em diretórios próprios, adequadamente nomeados, estruturados e aninhados segundo a governança e as convenções reais do repositório. A organização deve facilitar descoberta, manutenção, rastreabilidade, distribuição e evolução independente, sem conflitos com diretórios reservados.
- Antes de introduzir ou reorganizar estruturas, verificar as convenções existentes e preservar compatibilidade. Não realizar reorganizações meramente cosméticas.

## 2. Núcleo multiplataforma e equivalência entre linguagens

O núcleo é responsável exclusivamente pelas regras e operações próprias do produto, sem assumir a integração com CMS/SSG. Deve poder ser consumido por integrações implementadas nas linguagens exigidas pelos respectivos ecossistemas.

- Identificar, para cada plataforma-alvo, a linguagem, o runtime e o mecanismo de integração necessários. Quando o ambiente exigir outra linguagem, disponibilizar uma implementação do núcleo nessa linguagem ou um mecanismo de invocação tecnicamente adequado, sem transferir regras de negócio para o plugin.
- Quando houver implementações do núcleo em linguagens diferentes, elas DEVEM manter equivalência funcional e contratual: mesmas regras de negócio, entradas e saídas semanticamente equivalentes, nomenclatura e conceitos consistentes, comportamento compatível, tratamento correspondente de erros e resultados interoperáveis.
- Diferenças idiomáticas, de desempenho ou de recursos entre linguagens PODEM ser aproveitadas ou tratadas, desde que não provoquem divergência de comportamento, perda de capacidade ou incompatibilidade entre as implementações. Ineficiências identificadas DEVEM ser corrigidas quando viável, sem degradar implementações eficientes.
- Padronizar, tanto quanto tecnicamente possível, contratos, nomenclatura, configurações, operações, formatos de dados, códigos de resultado e comportamento. As particularidades inevitáveis de cada linguagem DEVEM ser documentadas e não podem alterar a semântica do produto.
- Manter retrocompatibilidade entre as implementações e versões do núcleo. Alterações de contrato DEVEM ser coordenadas e verificadas em todas as linguagens afetadas; nenhuma implementação pode evoluir isoladamente de modo a produzir resultados incompatíveis.
- Criar testes de conformidade compartilhados ou equivalentes que verifiquem, para cada implementação, os mesmos cenários, entradas, saídas, regras, erros e resultados. A equivalência não deve depender apenas de documentação ou alegação de compatibilidade.

## 3. Responsabilidades dos plugins/integrações

Cada integração DEVE:

- conectar-se aos eventos e ciclos de vida apropriados da plataforma, respeitando suas APIs, convenções, modelos de conteúdo e mecanismos oficiais;
- detectar a criação, publicação, alteração, atualização e remoção de páginas, posts e artigos, conforme os eventos efetivamente disponibilizados pelo sistema;
- encaminhar ao núcleo os dados e metadados necessários para executar as operações do produto;
- permitir a criação, inclusão/cadastro, alteração e remoção automatizadas da URL curta e de seu código curto correspondente;
- expor as configurações e funcionalidades do produto por uma interface coerente com a plataforma, sem criar regras de negócio paralelas ou opções que contradigam o núcleo;
- preservar a integridade e a rastreabilidade da associação entre o conteúdo de origem, seu caminho/slug e os registros gerenciados pelo produto;
- tratar falhas e reprocessamentos de modo a evitar registros duplicados, alterações indevidas ou perda de dados, respeitando os contratos do núcleo e do sistema consumidor;
- operar sem exigir mudanças no conteúdo, no fluxo editorial ou na arquitetura do consumidor além das necessárias à instalação e configuração da integração.

As integrações DEVEM ser finas e desacopladas. Não devem implementar novamente geração de códigos, regras de resolução, persistência ou outras responsabilidades já pertencentes ao núcleo. Quando uma capacidade necessária não existir no núcleo, sua implementação deve ser feita nele, mantendo o plugin como consumidor dessa capacidade.

## 4. URLs curtas, slugs e configuração editorial

- Permitir que cada página, post ou artigo defina sua própria URL curta, conforme os recursos oferecidos pelo produto e os mecanismos de configuração da plataforma.
- Permitir slugs e segmentos de caminho (*path segments*) personalizados, tanto por conteúdo individual quanto por taxonomias e outras entidades pertinentes do CMS/SSG, quando suportadas pelo sistema consumidor.
- Preservar a possibilidade de utilizar os mecanismos e padrões existentes quando não houver personalização explícita. A integração não deve impor um slug ou caminho global que impeça configurações individuais.
- Garantir que a criação, alteração ou remoção de conteúdo seja refletida nos registros correspondentes do produto, conforme as regras existentes e os contratos definidos para cada operação.
- Não presumir que todas as plataformas possuem os mesmos tipos de conteúdo, taxonomias, eventos ou campos. Mapear as capacidades efetivas de cada alvo e disponibilizar a correspondência possível sem simular recursos inexistentes.
- Quando houver conflito, ausência de dado obrigatório, mudança de slug ou impossibilidade de sincronização, aplicar os contratos e mecanismos do núcleo, preservar a integridade dos registros e informar a condição sem produzir associações incorretas ou sucesso aparente.

## 5. Plataformas-alvo obrigatórias

Implementar integrações funcionais, respeitando os mecanismos oficiais e as particularidades de cada ecossistema, para pelo menos os seguintes alvos:

| Plataforma | Ecossistema / modo exigido |
|---|---|
| **Jekyll** | Ruby; prioridade de implementação, considerando especialmente GitHub Pages e GitHub Actions |
| **Hugo** | Go |
| **Eleventy (11ty)** | JavaScript / Node.js |
| **Astro** | JavaScript / TypeScript |
| **Zola** | Rust |
| **Pelican** | Python |
| **MkDocs** | Python |
| **Docusaurus** | JavaScript / React |
| **VitePress** | JavaScript / Vue |
| **Hexo** | JavaScript / Node.js |
| **Sphinx** | Python |
| **Gatsby** | JavaScript / React |
| **Next.js** | modo de exportação estática (*static export*) |
| **Nuxt** | modo de geração estática (*static generation*) |
| **SvelteKit** | `adapter-static` |

Jekyll DEVE ser tratado como prioridade, sem reduzir a qualidade, a arquitetura ou a cobertura dos demais alvos. A lista estabelece o mínimo requerido; a arquitetura não deve impedir a inclusão posterior de outras plataformas compatíveis.

A compatibilidade DEVE ser comprovada nos modos indicados. Não declarar integração funcional apenas porque o plugin instala, compila ou é reconhecido: validar o fluxo de publicação e sincronização de conteúdo e os resultados produzidos pelo núcleo.

## 6. Preservação do funcionamento estático e limites de integração

- Nenhum plugin, dependência, serviço, runtime ou mecanismo de integração PODE impedir, bloquear, degradar indevidamente ou tornar dependente de infraestrutura adicional o funcionamento nativo do produto baseado em arquivos estáticos.
- As integrações DEVEM respeitar o modelo de execução e distribuição de cada CMS/SSG, priorizando operações compatíveis com o processo de build/publicação estática quando esse for o modo-alvo.
- Não introduzir exigências de servidor permanente, banco de dados, serviço remoto ou execução dinâmica no site publicado quando não forem necessárias ao funcionamento já estabelecido do produto ou ao mecanismo oficial da plataforma. Necessidades específicas e inevitáveis de um alvo DEVEM ficar restritas à respectiva integração e ser explicitadas, sem contaminar o núcleo nem o produto nativo.
- A ausência, desativação, falha ou remoção de um plugin NÃO DEVE impedir o uso do produto nativo nem alterar suas regras de negócio.
- Não impor alterações no mecanismo de funcionamento do produto para acomodar limitações arbitrárias de uma integração. Se determinado alvo não puder operar sem comprometer os requisitos fundamentais, documentar a incompatibilidade e não introduzir uma solução que bloqueie o produto.

## 7. Distribuição e composição dos itens de release

Cada release DEVE disponibilizar, de forma distinta, identificável e independente:

1. **Produto nativo:** distribuição original do produto, sem plugins de CMS/SSG, preservando o modelo atual de consumo e funcionamento.
2. **Distribuição(ões) com integrações:** pacote(s) contendo os plugins/adaptadores implementados, organizados para instalação e consumo nos respectivos CMS/SSG.

A composição dos pacotes de integração DEVE ser decidida após avaliar tecnicamente o conjunto de plataformas e seus mecanismos oficiais de instalação e importação:

- Verificar se todas as integrações podem coexistir em um único item de release, mantendo estrutura interna clara, instalação simples — inclusive no estilo copiar e colar — e compatibilidade com os importadores oficiais de cada plataforma.
- Validar que a coexistência não provoque conflitos de arquivos, nomes, dependências, runtimes, versões, configurações, processos de build, instalação, importação ou execução; não cause falhas, corrupção, sobrescrita ou ativação cruzada entre integrações.
- Se um pacote único for tecnicamente seguro e compatível com os fluxos de consumo dos alvos, disponibilizá-lo com identificação clara e organização interna apropriada.
- Se nem todas as integrações puderem coexistir com segurança, identificar os subconjuntos compatíveis e agrupá-los em itens de release distintos, sempre que isso simplificar o consumo sem criar conflitos.
- Disponibilizar em itens exclusivos, devidamente nomeados, as integrações que não puderem ser agrupadas com outras sem comprometer instalação, importação, isolamento ou funcionamento.
- Nomear cada item de modo inequívoco, identificando as plataformas incluídas e evitando confusão com o produto nativo.

A decisão de empacotamento deve ser demonstrada por validações reais de instalação, importação e uso. Não agrupar integrações apenas para reduzir o número de arquivos de release, nem separá-las sem necessidade técnica ou benefício claro ao consumidor.

## 8. Documentação

Criar ou atualizar documentação, conforme a governança e a estrutura do repositório, cobrindo:

- separação de responsabilidades entre produto nativo, núcleo multilinguagem e plugins/adaptadores;
- arquitetura, contratos e equivalência entre implementações do núcleo;
- instalação, configuração, atualização e remoção de cada integração;
- plataformas, versões/modos suportados e limitações efetivamente verificadas;
- mapeamento dos eventos de conteúdo e dos campos/metadados utilizados;
- configuração de URLs curtas, códigos curtos, slugs individuais, caminhos e taxonomias;
- comportamento diante de criação, publicação, alteração, remoção, conflitos e falhas de sincronização;
- composição dos itens de release, indicando claramente qual pacote instalar para cada plataforma;
- preservação do uso nativo e estático do produto, independentemente das integrações.

Incluir exemplos funcionais e instruções compatíveis com os mecanismos oficiais de cada alvo. Não apresentar exemplos, modos ou compatibilidades não validados como funcionais.

## Critérios de aceite

- [ ] O produto nativo permanece disponível e funcional sem plugins, CMS/SSG ou dependências adicionais introduzidas pelas integrações.
- [ ] A arquitetura separa claramente núcleo e plugins, mantendo o núcleo agnóstico quanto ao CMS/SSG e os plugins como adaptadores de interface.
- [ ] As implementações do núcleo nas linguagens necessárias mantêm contratos, regras de negócio e resultados equivalentes, com testes de conformidade entre elas.
- [ ] As integrações não duplicam nem alteram as regras de negócio do produto; encaminham as operações ao núcleo correspondente.
- [ ] Páginas, posts e artigos são sincronizados automaticamente nos eventos suportados por cada plataforma, incluindo criação/publicação, alteração e remoção.
- [ ] Cada conteúdo pode possuir URL curta própria, com suporte a slugs/caminhos personalizados e às taxonomias ou entidades pertinentes quando oferecidas pelo alvo.
- [ ] As URLs curtas e os códigos curtos correspondentes são criados, cadastrados, atualizados e removidos pelo mecanismo do produto, sem divergência entre integrações.
- [ ] Estão implementadas e funcionalmente validadas integrações para Jekyll, Hugo, Eleventy, Astro, Zola, Pelican, MkDocs, Docusaurus, VitePress, Hexo, Sphinx, Gatsby, Next.js em *static export*, Nuxt em *static generation* e SvelteKit com `adapter-static`; Jekyll recebe prioridade de implementação.
- [ ] Cada integração respeita os mecanismos oficiais, os ciclos de vida, as linguagens e as limitações reais de seu CMS/SSG, sem presumir recursos inexistentes.
- [ ] Nenhuma integração bloqueia, inviabiliza ou altera indevidamente o funcionamento estático e independente do produto.
- [ ] As implementações estão organizadas em diretórios próprios, contextuais, rastreáveis e compatíveis com a governança do repositório.
- [ ] Cada release contém um item nativo sem plugins e itens de integração claramente identificados e separados.
- [ ] O agrupamento dos plugins em pacotes foi definido e validado quanto à coexistência, instalação, importação, isolamento e funcionamento; integrações incompatíveis possuem distribuição exclusiva.
- [ ] A documentação explica arquitetura, contratos, instalação, configuração, operações editoriais, compatibilidade, limitações e distribuição de todas as integrações entregues.
- [ ] Testes verificam os fluxos de sincronização, personalização de URLs/slugs, equivalência entre núcleos, isolamento entre plugins, funcionamento estático e instalação/consumo dos itens de release.

**Resultado esperado:** produto nativo preservado e complementado por um ecossistema de integrações CMS/SSG desacopladas, sustentado por núcleos multilinguagem funcionalmente equivalentes. Cada plataforma deve apenas adaptar seus mecanismos ao produto, sem duplicar suas regras de negócio, enquanto o produto mantém independência, retrocompatibilidade, funcionamento estático e distribuição própria.

