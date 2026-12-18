# [SECURITY/FEATURE] Implementar configuração global e granular de permissões para gestão via GitHub e integrações CMS/SSG

## Objetivo

Implementar no **Caminus** uma configuração global, centralizada, persistente e ajustável, que controle explicitamente as permissões de gestão dos registros, tanto por meio do GitHub Issues quanto pelas integrações com CMS/SSG.

O controle DEVE permitir habilitação, desabilitação e delegação granular de permissões, preservando a segurança por padrão e a autonomia dos mecanismos nativos de gerenciamento de usuários dos sistemas integrados.

## 1. Gestão via GitHub Issues

A configuração DEVE permitir:

- Habilitar ou desabilitar globalmente toda a gestão por GitHub Issues.
- Habilitar ou desabilitar individualmente cada operação, independentemente das demais:
  - Criação de registros.
  - Edição de registros.
  - Remoção de registros.
- Definir, separadamente para cada operação, o nível de autorização:
  - Qualquer usuário autenticado do GitHub.
  - Qualquer colaborador do repositório.
  - Exclusivamente o proprietário do repositório.
  - Nenhum usuário: operação desabilitada, permitindo somente gestão manual.

A desabilitação global DEVE prevalecer sobre as permissões individuais, sem apagar suas configurações, permitindo reativação posterior conforme a política definida.

## 2. Gestão delegada a CMS/SSG

A configuração DEVE permitir habilitar, desabilitar e limitar granularmente a gestão delegada às integrações CMS/SSG.

- Permitir controlar globalmente a gestão delegada.
- Permitir configurar individualmente cada integração, inclusive quando houver múltiplos CMS/SSG instalados ou disponíveis.
- Permitir definir quais operações cada integração pode executar, respeitando os limites de delegação estabelecidos.
- Permitir alterar essas configurações posteriormente, inclusive após a instalação e entrada em funcionamento das integrações.
- As restrições globais DEVEM prevalecer sobre permissões individuais ou delegações locais.

## 3. Segurança e precedência obrigatórias

**O padrão de segurança DEVE ser negar todas as operações automatizadas e delegadas.**

- Na instalação inicial, todas as permissões DEVEM permanecer desabilitadas.
- Somente o cadastro e a gestão manual DEVEM estar disponíveis por padrão.
- Nenhuma permissão de gestão via GitHub Issues ou CMS/SSG poderá ser habilitada implicitamente, por detecção automática, conveniência ou configuração presumida.
- A habilitação de qualquer permissão DEVE exigir alteração manual e explícita da configuração.
- Alterações de permissões DEVEM produzir efeito efetivo em todos os pontos de execução correspondentes, sem depender de permissões presumidas pelo cliente ou pela interface.
- Configurações individuais NÃO DEVEM permitir contornar restrições globais.

## 4. Autonomia dos CMS/SSG

A gestão de usuários, autenticação, autorização e níveis de acesso dos usuários finais permanece sob responsabilidade exclusiva de cada CMS/SSG.

O Caminus NÃO DEVE recriar, substituir ou assumir esses mecanismos. Sua responsabilidade limita-se a verificar, conferir e configurar as permissões e condições de acesso da própria integração CMS/SSG ao Caminus, respeitando os mecanismos nativos do sistema consumidor.

A delegação concedida à integração NÃO DEVE implicar concessão automática de privilégios aos usuários do CMS/SSG além daqueles autorizados pelo próprio sistema.

## Critérios de aceite

- [ ] Existe configuração global e centralizada para controle das permissões.
- [ ] A gestão via GitHub Issues pode ser habilitada ou desabilitada globalmente.
- [ ] Criação, edição e remoção possuem controles independentes e níveis de autorização configuráveis.
- [ ] Os níveis de autorização do GitHub contemplam as quatro condições especificadas.
- [ ] A gestão delegada a CMS/SSG pode ser habilitada, desabilitada e limitada globalmente e individualmente por integração.
- [ ] Múltiplas integrações podem possuir configurações independentes.
- [ ] As configurações podem ser alteradas após a instalação, sem exigir reinstalação.
- [ ] A instalação inicial mantém todas as permissões automatizadas e delegadas desabilitadas.
- [ ] Nenhuma operação automatizada é habilitada sem autorização manual explícita.
- [ ] As restrições globais prevalecem sobre configurações individuais e delegações.
- [ ] Os controles efetivos impedem operações não autorizadas, independentemente do ponto de entrada.
- [ ] A gestão de usuários e permissões internas dos CMS/SSG permanece sob responsabilidade de cada sistema.
- [ ] As permissões da integração não ampliam indevidamente os privilégios dos usuários dos sistemas consumidores.

**Resultado esperado:** um modelo de autorização global, granular, configurável e seguro por padrão, que permita controlar independentemente a gestão via GitHub Issues e CMS/SSG, com delegação explícita, múltiplas integrações, alterações posteriores e preservação integral da autonomia dos sistemas consumidores.
