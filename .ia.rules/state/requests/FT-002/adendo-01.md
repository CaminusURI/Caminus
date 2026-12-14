# Otimizar o site institucional, adequar/corrigir modus operandi e sintaxe json (se aplicável), garantir a documentação vigente e apresentar os estados da interface

## Problema e contexto

O site institucional está acumulando responsabilidades e informações que pertencem ao próprio projeto ou ao GitHub:

1. Além de oferecer o botão de download, também replica a relação de releases. Isso duplica uma informação já mantida pelo GitHub e tende a tornar o site desnecessariamente denso à medida que novos releases forem publicados.
2. A disponibilidade da documentação depende atualmente da existência de documentação associada a releases. Quando nenhum release fornece essa documentação, a página pode ficar vazia, embora a documentação técnica e de uso mais recente deva estar sempre disponível.
3. O formato de armazenamento dos códigos curtos contém informações aparentemente dedutíveis da própria estrutura de diretórios ou desnecessárias para um projeto estático e independente do domínio de instalação.
4. A página institucional não apresenta visualmente as diferentes aparências que a interface `404.html` pode assumir, dificultando a compreensão do produto antes de utilizá-lo.

## Impacto

A duplicação dos releases aumenta a manutenção e o conteúdo do site sem agregar uma fonte própria de informação. A dependência exclusiva de documentação vinculada a releases pode deixar o usuário sem documentação. Metadados redundantes aumentam o tamanho dos arquivos, acoplam os registros ao ambiente de instalação e dificultam a migração. A ausência de exemplos visuais reduz a clareza sobre os estados e a apresentação do produto.

## Comportamento e correções esperados

### 1. Releases e download

- O site institucional **NÃO DEVE** manter, armazenar, gerar ou listar releases próprios.
- O único botão de download já existente **DEVE** direcionar diretamente à página oficial de releases do repositório no GitHub.
- A listagem dos releases e o destaque do último release estável **DEVEM** ser responsabilidade da página de releases do GitHub, não do site institucional.
- A implementação **NÃO DEVE** manter uma listagem paralela, cards, histórico ou mecanismo próprio de atualização de releases no site.

### 2. Documentação sempre disponível

- A documentação técnica e a documentação de uso **DEVEM** permanecer acessíveis no site institucional, incluindo a versão mais recente.
- Quando houver documentação efetivamente vinculada a um release, a documentação apresentada para esse release **DEVE** corresponder à documentação daquela versão. Não se deve atribuir a um release documentação de outra versão.
- A ausência de documentação vinculada aos releases **NÃO DEVE** deixar a página sem documentação. Nesse caso, a documentação mais recente **DEVE** ser gerada/transpilada a partir da documentação existente no `main`.
- A origem da documentação publicada **DEVE** ser identificável e coerente com a versão apresentada: release correspondente, quando houver documentação nele; caso contrário, `main` como fonte da documentação vigente.
- O processo de geração/publicação **NÃO DEVE** concluir silenciosamente com a documentação vazia ou ausente. Se não houver fonte válida para gerar a documentação técnica e a de uso, a publicação **DEVE** falhar de forma explícita, sem substituir uma documentação válida já publicada por uma saída vazia ou incompleta.
- A solução **DEVE** preservar a possibilidade de consultar a documentação realmente associada às versões disponibilizadas, sem tornar a existência de releases uma condição para a disponibilidade da documentação mais recente.

#### Navegação única e seleção de versões da documentação

- Na página institucional, a documentação técnica e a documentação de uso **DEVEM** possuir um único ponto de entrada: um único botão/link de **Documentação**, sem enumerar versões, releases ou criar um botão/link individual para cada versão.
- Esse botão/link **DEVE** abrir uma página/portal central de documentação, que apresente inicialmente a documentação vigente definida pelas regras desta seção e permita consultar as versões documentais anteriores por meio de um único seletor de versão.
- A documentação técnica e a documentação de uso **DEVEM** permanecer acessíveis a partir desse portal, sob um contexto de versão coerente. Podem continuar organizadas em seções ou rotas próprias, mas **NÃO DEVEM** exigir pontos de entrada separados na página institucional nem seletores de versão independentes que possam divergir.
- O portal **DEVE** apresentar o seletor de versão em posição evidente e consistente, preferencialmente no cabeçalho ou na navegação superior, próximo à identificação da documentação. O controle **DEVE** possuir rótulo claro (por exemplo, `Versão`), aparência profissional, elegante e integrada ao layout, indicação inequívoca da versão selecionada e comportamento responsivo.
- O seletor **DEVE** ser operável por teclado e possuir identificação acessível. A troca de versão **DEVE** conduzir à documentação correspondente, preservando a página/seção equivalente quando existir; caso não exista equivalente, **DEVE** abrir a página inicial da documentação daquela versão, sem apresentar conteúdo de outra versão nem gerar rota inválida.
- O seletor **DEVE** listar exclusivamente versões para as quais exista documentação efetivamente disponível. A versão apresentada, sua identificação e seu conteúdo **DEVEM** corresponder à mesma origem/versionamento. A ausência de um tipo de documentação em determinada versão **NÃO DEVE** ser preenchida silenciosamente com conteúdo de outra versão; deve ser informada explicitamente, mantendo acessível a documentação vigente daquele tipo.
- A versão vigente **DEVE** ser selecionada por padrão conforme as regras anteriores: documentação do release correspondente quando disponível; caso contrário, documentação gerada/transpilada a partir de `main`. Quando a origem for `main`, a interface **DEVE** identificá-la claramente como documentação atual/em desenvolvimento, sem apresentá-la falsamente como release estável.
- Versões antigas ou não estáveis **DEVEM** ser identificadas de maneira clara, evitando que o usuário confunda documentação histórica/de desenvolvimento com a documentação estável vigente. Quando aplicável, a interface **DEVE** sinalizar que a versão consultada não é a mais recente/estável e oferecer acesso direto à versão vigente.
- O portal institucional **DEVE** disponibilizar no máximo as **10 versões documentais mais recentes**: se existirem menos de 10 versões válidas, **DEVE** apresentar todas; se existirem mais, **DEVE** limitar a geração/transpilação, publicação e navegação às 10 mais recentes. A entrada `main`, quando utilizada como versão documental, conta para esse limite.
- O limite de 10 **DEVE** ser aplicado antes da geração/transpilação e publicação, e não apenas ocultando opções excedentes no seletor. Versões além desse limite **NÃO DEVEM** ser processadas nem disponibilizadas pelo portal institucional; seu histórico e consulta **DEVEM** permanecer sob responsabilidade do GitHub. O portal **PODE** oferecer um link direto à página oficial de releases do GitHub para esse histórico, sem replicar sua listagem.
- A ordenação **DEVE** refletir a sequência real das versões, da mais recente para a mais antiga, respeitando a convenção de versionamento efetivamente utilizada pelo projeto (por exemplo, comparação semântica quando aplicável) ou a cronologia oficial dos releases. **NÃO DEVE** depender de ordenação lexicográfica que coloque versões em sequência incorreta.
- O seletor de documentação **NÃO** constitui uma listagem de releases: deve conter somente as versões documentais efetivamente disponíveis e serve exclusivamente à navegação entre elas. Permanecem vedados no site institucional o catálogo, o histórico e a replicação de releases definidos na subseção 1.

**Nota de dimensionamento:** o limite de 10 versões é um requisito específico deste projeto, não um padrão universal. A documentação oficial do Docusaurus recomenda manter menos de 10 versões devido ao aumento de tempo de build e complexidade; também documenta seletor com subconjunto configurável e arquivamento de versões antigas. O Read the Docs alerta que menus extensos podem ficar difíceis de navegar e oferece mecanismos para ocultar versões sem necessariamente remover seus documentos. Portanto, a implementação **DEVE** respeitar o limite solicitado de 10, mas também medir e validar o custo real de geração, publicação e carregamento nesse limite, sem reduzi-lo por conveniência nem excedê-lo silenciosamente.

### 3. Simplificação do formato dos códigos curtos

Avalie pertinencia relativo a potencial prolaxidade, redunancia desnecessária, exigencia técnica incompatível, e aplique se for o caso. É necessário segmentar, segregar e compartimentalizar os dados conforme contexto, escopo, aplicação e uso, centralizando aquilo que for possível, mantendo para download apenas e tão somente os dados realmente essenciais para o cumprimento do objetivo do projeto - dados existentes alem disso que estrapolem a necessidades reais não devem existir (salvo por exemplos shard contendo multiplos registro, mas cada registro pode eliminar dados e metadados que não são necessários ao consumir client-side).

O formato atualmente exemplificado para `guia/inicio`, em cadastro manual (e potencialmente o mesmo ou equivalente para o banco de dados distribuído) é:

```json
["to.jcem", 1, 1, [["guia/inicio", "https://example.org/guia"]]]
```

Onde o arquivo de dados é `guia/inicio/data.json`.

A estrutura de diretórios já identifica o código curto (`guia/inicio`), e o projeto deve funcionar independentemente do domínio no qual seus arquivos estáticos estejam hospedados. Os campos de domínio, caminho repetido e valores numéricos sem finalidade demonstrada aparentam ser metadados redundantes.

- O formato **DEVE** ser simplificado para armazenar somente os dados necessários à resolução do código curto.
- metadados e outros dados, caso identififcados como necesários com `to.jcem` e `1,1` podem ser centralizados ou alocados em arquivos separados, para diminuir a pegada de download.
- Como formato-alvo, o arquivo `guia/inicio/data.json` **DEVE** poder conter diretamente o destino, por exemplo:

```json
["https://example.org/guia"]
```

**NOTA:** Seus equivalente de banco de dados distribuídos **DEVEM** seguir critérios semelhantes.

- O caminho do próprio arquivo **JÁ** identifica o código curto. O caminho (`guia/inicio`) **NÃO DEVE** ser repetido no conteúdo do arquivo sem necessidade técnica comprovada.
- O domínio da instalação (`to.jcem` no exemplo) **NÃO DEVE** ser armazenado como parte do registro. A resolução **DEVE** funcionar sem vínculo com um domínio específico, permitindo mudar o domínio ou mover a instalação sem editar os registros apenas por causa dessa mudança.
- Campos numéricos ou identificadores de formato, como `1,1`, **NÃO DEVEM** ser mantidos sem função concreta, necessária e documentada. A mera possibilidade abstrata de uso futuro não justifica sua permanência.
- O mesmo princípio de formato mínimo **DEVE** valer para registros manuais e registros produzidos/consumidos pelo banco de dados distribuído.
- Antes de remover campos, a implementação **DEVE** inspecionar todos os leitores, gravadores, geradores, validadores, exemplos e documentação que dependam do formato atual. A simplificação **NÃO DEVE** quebrar silenciosamente a resolução de códigos existentes nem introduzir divergência entre os fluxos manual e automatizado.
- Se a inspeção demonstrar uma necessidade funcional concreta para algum metadado ou uma restrição de compatibilidade, essa necessidade **DEVE** ser documentada e limitada ao mínimo indispensável. Na ausência dessa demonstração, deve prevalecer o formato compacto proposto.
- Caso seja necessária compatibilidade com registros antigos, a transição **DEVE** ser explícita e testada; não se deve perpetuar o formato redundante apenas por conveniência de implementação.

### 4. Apresentação visual dos estados de `404.html`

- A página institucional **DEVE** apresentar imagens reais da interface `404.html`, ilustrando suas diferentes variações/estados funcionais.
- A apresentação **DEVE** incluir, no mínimo, os estados existentes de processamento, ausência de código e erro, além dos demais estados efetivamente implementados.
- As imagens **DEVEM** representar a interface real do produto, e não mockups que não correspondam ao comportamento implementado.
- Para evitar duplicação de conteúdo e inconsistências decorrentes da responsividade, **DEVEM** ser apresentadas somente capturas da aparência mobile.
- Cada imagem **DEVE** ser identificada de forma suficiente para que o visitante compreenda qual estado está sendo demonstrado.

## Critérios de aceite

- [ ] O site institucional mantém somente o botão de download, sem listar ou armazenar releases.
- [ ] O botão de download abre a página oficial de releases do repositório no GitHub; a listagem e o destaque do último release estável ficam a cargo do GitHub.
- [ ] A documentação técnica e a documentação de uso mais recentes estão acessíveis mesmo quando nenhum release possui documentação associada.
- [ ] Quando a documentação estiver associada a um release, a versão exibida corresponde à documentação daquele release; quando não estiver, a versão vigente é gerada/transpilada a partir de `main`.
- [ ] A geração/publicação não permite que a página seja publicada sem documentação técnica e de uso válida; a falha por ausência de fonte é explícita e não apaga a versão válida existente.
- [ ] A página institucional possui um único botão/link de Documentação, que abre o portal central, sem enumerar versões ou apresentar um link individual para cada release.
- [ ] O portal central apresenta a documentação vigente por padrão e permite alternar versões por um único seletor claramente identificado, responsivo e localizado no cabeçalho/navegação superior.
- [ ] O seletor apresenta no máximo as 20 versões documentais mais recentes (ou todas, se houver menos de 20), incluindo `main` na contagem quando utilizado; versões excedentes não são geradas/transpiladas nem publicadas pelo site.
- [ ] As versões no seletor estão em ordem correta, identificadas sem ambiguidade e vinculadas exclusivamente à documentação correspondente; a troca não mistura conteúdo de versões diferentes nem conduz a rotas inválidas.
- [ ] A documentação técnica e a de uso compartilham um contexto de versão coerente; a ausência de uma delas em versão histórica é informada, sem substituição silenciosa por conteúdo de outra versão.
- [ ] O histórico acima do limite do portal continua acessível diretamente pelo GitHub, sem catálogo ou listagem paralela de releases no site institucional.
- [ ] A geração/publicação de até 20 versões documentais tem seu custo de build, tamanho de saída e carregamento validado, sem processamento de versões além do limite.
- [ ] O formato novo dos códigos curtos elimina o domínio da instalação, a repetição do caminho e os campos sem função comprovada, adotando o formato compacto de destinos, como `["https://example.org/guia"]`, salvo necessidade técnica concreta documentada.
- [ ] Códigos curtos manuais e registros do banco de dados distribuído continuam resolvendo corretamente com o formato simplificado.
- [ ] A mudança de domínio da instalação não exige alterar os registros dos códigos curtos.
- [ ] A página institucional exibe capturas mobile reais de todos os estados implementados de `404.html`, incluindo animação de processamento, ausência de código e erro, com identificação de cada estado.

## Validação necessária

- Verificar o destino efetivo do botão de download e confirmar que não resta listagem ou armazenamento de releases no site.
- Validar a geração da documentação em pelo menos dois cenários: release com documentação vinculada e ausência de documentação nos releases, usando `main` como fonte. Validar também que a publicação é bloqueada, sem apagar a versão válida existente, quando não houver fonte apta a gerar a documentação.
- Validar a navegação da documentação com 0, 1, 10 e mais de 10versões disponíveis: a versão vigente deve continuar como padrão; até 10 devem ser disponibilizadas conforme a regra; versões excedentes não devem ser geradas/transpiladas nem publicadas pelo portal.
- Testar a seleção de versões, a ordenação, a identificação de `main`/release estável/versão histórica, a preservação da rota equivalente e o fallback para a página inicial da versão quando a rota não existir. Confirmar que conteúdo técnico ou de uso nunca é obtido silenciosamente de outra versão.
- Validar o seletor em viewport desktop e mobile, por teclado e com identificação acessível; confirmar que permanece visível, compreensível e utilizável sem comprometer o cabeçalho ou a navegação.
- Medir e registrar tempo de geração/build, tamanho da saída publicada e carregamento do portal com 10 versões. Confirmar que versões excedentes não são processadas; se houver custo excessivo, otimizar o processo sem reduzir o limite solicitado nem introduzir armazenamento redundante de releases.
- Testar a leitura e a gravação do formato compacto nos fluxos manual e distribuído; testar códigos em diretórios aninhados, múltiplos destinos caso essa capacidade exista no formato atual e a mudança do domínio de hospedagem.
- Inventariar os estados realmente implementados em `404.html`, capturar cada estado em viewport mobile e conferir que as imagens apresentadas correspondem à interface executável.
- Atualizar os exemplos e a documentação técnica afetados pelo formato de dados e pelo fluxo de publicação, removendo instruções que contradigam o comportamento final.

## Referências de boas práticas

- [Docusaurus — Versioning](https://docusaurus.io/docs/versioning): documenta a seleção de versões na navegação, a possibilidade de limitar e ordenar o subconjunto exibido, a identificação da versão vigente e recomenda manter poucas versões ativas por causa do custo de build e da complexidade.
- [Read the Docs — Versions](https://docs.readthedocs.com/platform/stable/versions.html): documenta os conceitos `latest` e `stable`, a associação das versões a tags/branches e avisos para versões não estáveis ou antigas.
- [Read the Docs — Hiding a version and keeping its documentation online](https://docs.readthedocs.com/platform/stable/guides/hiding-a-version.html): demonstra o problema de menus sobrecarregados e a distinção entre ocultar uma versão da navegação e remover sua documentação.
