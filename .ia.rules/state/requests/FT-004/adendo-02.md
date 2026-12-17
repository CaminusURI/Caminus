# [COMPATIBILITY] Garantir leitura de códigos manuais no formato JSON legado e disponibilizar conversor

## Contexto e objetivo

Garantir retrocompatibilidade pontual com o formato legado do banco de dados de códigos manuais do encurtador, independentemente de decisões técnicas eventualmente adotadas em demandas anteriores que tenham estabelecido outro padrão de armazenamento.

Essa compatibilidade NÃO implica substituir ou reverter o padrão técnico vigente, mas assegurar que os registros legados continuem sendo corretamente interpretados.

## Requisitos

### 1. Compatibilidade de leitura

Caso o formato atualmente adotado seja diferente, o encurtador DEVE também reconhecer, interpretar e processar corretamente os registros manuais no formato JSON legado, cuja estrutura corresponde a um array de strings contendo a URL:

`["https://exemplo.com/url"]`

- Respeitar a sintaxe e a estrutura JSON válidas.
- Interpretar corretamente a URL armazenada no array, sem confundir esse formato com strings simples ou outras estruturas.
- Preservar a compatibilidade com o formato de armazenamento vigente, sem regressões ou alterações indevidas em seu comportamento.
- Restringir essa compatibilidade adicional ao caso legado descrito, sem ampliar arbitrariamente o escopo de formatos aceitos.

### 2. Conversão do banco de dados legado

Caso seja necessário manter outro formato como padrão, DEVE existir um script próprio e específico para converter o banco de dados manual legado para o formato efetivamente adotado.

O mecanismo de conversão DEVE:

- Poder ser executado localmente e por GitHub Actions.
- Disponibilizar acionamento sob demanda pelo GitHub.
- Preservar integralmente os registros, URLs e informações válidas durante a conversão.
- Evitar perda, corrupção, duplicação ou alteração indevida dos dados.
- Permitir identificar registros inválidos ou não conversíveis, sem descartá-los silenciosamente.
- Respeitar a estrutura e os mecanismos efetivamente utilizados pelo repositório.

## Critérios de aceite

- [ ] O encurtador reconhece e processa o formato JSON legado quando aplicável, mesmo que outro padrão seja adotado como formato principal.
- [ ] A URL armazenada no array é interpretada corretamente.
- [ ] A compatibilidade adicional não compromete o formato vigente nem os registros existentes.
- [ ] Quando necessária a conversão, existe script específico, executável localmente e por GitHub Actions.
- [ ] A conversão pode ser iniciada sob demanda pelo GitHub.
- [ ] A conversão preserva os dados e identifica explicitamente registros inválidos ou não conversíveis.
- [ ] Testes demonstram a leitura dos registros legados, a compatibilidade com o formato vigente e a integridade da conversão.

**Resultado esperado:** retrocompatibilidade efetiva e pontual com o formato JSON legado dos códigos manuais, sem comprometer decisões técnicas vigentes, acompanhada de mecanismo seguro de migração quando necessário.
