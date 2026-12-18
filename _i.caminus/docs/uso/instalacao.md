# Instalar e usar o Caminus

Para abrir um link curto basta um navegador com JavaScript ativo. Para pedir um link novo, entre no GitHub com sua conta e abra uma Issue no repositório que publica **o domínio em que você quer o link**. Qualquer pessoa autorizada a abrir Issues ali pode solicitar a criação. A gestão por Issues cuida dos códigos distribuídos, como `~A`. Para escolher um nome por pasta, consulte [cadastros manuais](cadastros-manuais.md).

## Preparar a instalação

Esta etapa cabe a quem pode configurar Issues, Actions e Pages e integrar arquivos ao branch padrão do repositório.

1. Comece com um repositório GitHub com Issues e GitHub Actions habilitados. Se o repositório estiver vazio, envie primeiro o commit de instalação do passo 3 para criar o branch padrão. Em **Settings → Pages → Build and deployment**, escolha **GitHub Actions** como fonte. A política da organização precisa permitir as Actions utilizadas no workflow. O runner precisa poder ler o checkout, gravar o estado no repositório, publicar no ambiente `github-pages` e responder às Issues. Se o primeiro push ocorreu antes da configuração do Pages, abra **Actions → Links do Caminus → Run workflow** no branch padrão. O workflow solicita as permissões por tarefa e usa a credencial que o GitHub fornece à execução.
2. Baixe `caminus-X.Y.Z.zip`, o pacote instalável da seção **Assets** do [release oficial](https://github.com/CaminusURI/Caminus/releases/latest), e confira seu SHA-256 nas notas da versão. O arquivo irmão `caminus-docs-X.Y.Z.zip` serve para consulta offline e para renderizar a documentação. Os releases 0.1.0 e 0.2.0 usam o pacote histórico `.tar.gz`. A versão 0.1.0 oferece o resolvedor estático; a versão 0.2.0 já traz as seis entradas da tabela abaixo.
3. Extraia o pacote na raiz do checkout que vai publicar o site. Por exemplo, na raiz do repositório novo, execute `unzip /caminho/caminus-X.Y.Z.zip`, substituindo o caminho e a versão. Para o formato histórico use `tar -xzf /caminho/caminus-0.2.0.tar.gz`. Inclua a pasta oculta `.github` no commit. Confira o diff, envie os arquivos ao branch padrão e aguarde a execução em **Actions**. Se o branch for protegido, integre-os pelo fluxo de revisão autorizado.
4. Confira o endereço em **Settings → Pages**. Um domínio próprio na raiz dá links como `https://seu-dominio/~A`. Na hospedagem de projeto, a montagem incorpora o caminho do Pages, por exemplo `https://usuario.github.io/repositorio/~A`. O domínio próprio é opcional.
5. Escolha as operações permitidas em `_i.actions/politica.json`. A criação vem habilitada. Para permitir alteração, troque apenas `allowDestinationChanges` para `true`. Para permitir remoção, use `allowRemovals`. São valores JSON booleanos, sem aspas. Faça commit da política no branch padrão antes de usar a operação correspondente.

| Arquivo instalado | Para que serve |
| --- | --- |
| `index.html` e `404.html` | Entrada mínima e resolvedor autocontido do visitante. O host precisa servir a 404 preservando o caminho solicitado. |
| `.github/workflows/caminus.yml` | Valida solicitações, integra a operação, monta os arquivos públicos e coordena a publicação e a resposta. |
| `.github/ISSUE_TEMPLATE/caminus.md` | Oferece o modelo **Link curto do Caminus** na criação de Issues. |
| `_i.actions/caminus.mjs` | Programa de gestão e montagem, com as dependências da aplicação incorporadas. O workflow prepara o ambiente Node.js. |
| `_i.actions/politica.json` | Configuração das duas permissões de mutação, inicialmente desabilitadas. |

Os cadastros pertencem à instalação. O primeiro pedido aceito cria o estado versionado `_i.estado/operacoes.json`, que reúne contador, titularidade e histórico das operações. O Pages recebe somente os HTMLs, os cadastros manuais válidos e os shards destinados ao navegador. Para atualizar o pacote, preserve o estado, as pastas manuais e os valores locais da política. Se já houver shards de uma implantação anterior sem histórico administrativo correspondente, a montagem pede reconciliação. Restaure a fonte e o histórico comprovado antes de emitir novos códigos. A pasta de shards isolada é insuficiente para determinar quais códigos já foram removidos.

## Criar um link

1. Abra **Issues → New issue → Link curto do Caminus** no repositório da instalação.
2. Use o título `[Caminus]` e coloque este pedido no corpo, trocando a URL pelo seu destino. Os sinais `<` e `>` delimitam onde a URL termina.

   ```text
   Criar <https://example.org/guia>
   ```

3. Envie a Issue e acompanhe a resposta nela. O sistema escolhe o próximo código disponível e o associa ao ID GitHub de quem abriu a Issue. Abra o endereço que a automação confirmar. O primeiro código em uma instalação vazia e sem reserva é `~A`; use sempre o código efetivamente recebido.
4. Para criar um segundo link, abra outra Issue com o mesmo título e, por exemplo, `Criar <https://example.org/agenda>`. Cada Issue corresponde a uma única operação. Um destino canônico já cadastrado, inclusive pela modalidade manual, impede a nova inclusão.

## Alterar o destino

1. Confirme que `allowDestinationChanges` está habilitado e que você é titular do código ou mantenedor com escrita efetiva. Abra **uma nova Issue**, mesmo que ainda tenha acesso à Issue de criação.
2. Use o título `[Caminus]` e coloque no corpo o código exato e o novo destino. Neste exemplo, substitua `~A` pelo seu código.

   ```text
   Alterar o código ~A para <https://example.org/guia-atualizado>
   ```

3. Se só souber a URL antiga, use `Alterar o destino atual <https://example.org/guia> para <https://example.org/guia-atualizado>` como pedido completo. Depois da confirmação, abra o mesmo link curto e confira o novo destino. A alteração preserva o código e a titularidade.

## Remover um link

1. Confirme que `allowRemovals` está habilitado. Quem solicita deve ser titular ou mantenedor com escrita. Abra outra Issue com o título `[Caminus]`.
2. Envie um dos dois seletores. Pelo código, o corpo completo é:

   ```text
   Remover o código ~A
   ```

   Pelo destino atual, use `Remover o destino atual <https://example.org/guia-atualizado>`.
3. Aguarde a confirmação de remoção na própria Issue. O link deixará de redirecionar. O contador preserva a identidade emitida e prossegue de onde parou.

## Acompanhar ou corrigir um pedido

O workflow atende à abertura, edição ou reabertura de uma Issue do Caminus. Ele confere título, corpo e identidade pela API do GitHub. Nomes de usuário e alegações de permissão escritos na solicitação não concedem acesso. Em cada Issue, envie uma única frase ou os campos em linhas separadas. Esta forma equivale ao exemplo de alteração:

```text
Operação: alterar
Código: ~A
Novo destino: <https://example.org/guia-atualizado>
```

O campo `Destino atual` pode substituir `Código`; use apenas um dos dois. O código distribuído distingue maiúsculas de minúsculas. O destino precisa ser uma URL HTTP ou HTTPS absoluta. Use escapes completos como `%20` para espaços. Entradas com credenciais, barras invertidas ou escapes incompletos são rejeitadas. Uma URL que volte ao próprio resolvedor pode causar um laço e também é rejeitada.

| O que aconteceu | Como prosseguir |
| --- | --- |
| O pedido foi publicado | A resposta na Issue informa o link ou a remoção. O encerramento segue a confirmação dos dados no Pages. |
| O modelo não aparece ou não há execução | Confira se o template e o workflow estão no branch padrão, se Actions e Issues estão habilitados e se o título começa com `[Caminus]`. |
| O pedido está incompleto ou a Issue mudou durante o processamento | Leia o diagnóstico na Issue ou em **Actions**, confira o registro atual e edite o pedido com uma intenção explícita. Para uma criação, a pessoa que abriu a Issue precisa confirmar a correção. |
| A política ou a autoria impede a operação | O mantenedor pode revisar a política. Para mudar ou remover um cadastro de terceiro, peça a ação à pessoa titular ou a um mantenedor. |
| Há uma colisão com nome da raiz ou destino já cadastrado | A emissão pula nomes ocupados e registra a lacuna. Uma colisão introduzida sobre um código já ativo, ou um destino duplicado, exige correção do acervo pelo mantenedor. |
| O branch exige PR | O mantenedor deve integrar a mudança proposta pelo caminho autorizado e retomar o processamento após o merge. Confira no log a etapa de integração e a referência gerada. |
| O commit foi aceito, mas o deploy ou a conferência falhou | Mantenha a Issue aberta. Em **Actions**, abra a execução e use **Re-run all jobs** após corrigir o impedimento. A reexecução reconhece a operação aceita. Quando uma operação posterior já substituiu o resultado, confira o estado atual antes de pedir outra mudança. |

Ao investigar uma falha de abertura, confira a revisão publicada, o código completo e o status HTTP do arquivo de dados no navegador. Uma resposta de ausência pode corresponder a uma pasta reservada sem cadastro ou a um caminho inexistente.

[Cadastros manuais](cadastros-manuais.md) · [Integração com Jekyll](jekyll.md) · [Eleventy em validação](eleventy.md) · [Referência técnica](../tecnica/arquitetura.md) · [Regras de gestão](../../../_i.rcf/operacao/cadastros.md)
