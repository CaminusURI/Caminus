# Instalar e usar o Caminus

Para abrir um link curto basta um navegador com JavaScript ativo. Na primeira instalação, só a gestão manual está disponível. Quem administra o domínio decide se aceita pedidos pelo GitHub e quais operações delega a integrações. A gestão por Issues cuida dos códigos distribuídos, como `~A`. Para escolher um nome por pasta, consulte [cadastros manuais](cadastros-manuais.md).

## Preparar a instalação

Esta etapa cabe a quem pode configurar Issues, Actions e Pages e integrar arquivos ao branch padrão do repositório.

1. Comece com um repositório GitHub com GitHub Actions habilitado. Habilite Issues se for usar esse canal. Se o repositório estiver vazio, envie primeiro o commit de instalação do passo 3 para criar o branch padrão. Em **Settings → Pages → Build and deployment**, escolha **GitHub Actions** como fonte. A política da organização precisa permitir as Actions utilizadas no workflow. O runner precisa poder ler o checkout, gravar o estado no repositório, publicar no ambiente `github-pages` e responder às Issues. Se o primeiro push ocorreu antes da configuração do Pages, abra **Actions → Links do Caminus → Run workflow** no branch padrão. O workflow solicita as permissões por tarefa e usa a credencial que o GitHub fornece à execução.
2. Baixe `caminus-X.Y.Z.zip`, o pacote instalável da seção **Assets** do [release oficial](https://github.com/CaminusURI/Caminus/releases/latest), e confira seu SHA-256 nas notas da versão. O arquivo irmão `caminus-docs-X.Y.Z.zip` serve para consulta offline e para renderizar a documentação. Os releases 0.1.0 e 0.2.0 usam o pacote histórico `.tar.gz`. A versão 0.1.0 oferece o resolvedor estático; a versão 0.2.0 já traz as seis entradas da tabela abaixo.
3. Extraia o pacote na raiz do checkout que vai publicar o site. Por exemplo, na raiz do repositório novo, execute `unzip /caminho/caminus-X.Y.Z.zip`, substituindo o caminho e a versão. Para o formato histórico use `tar -xzf /caminho/caminus-0.2.0.tar.gz`. Inclua a pasta oculta `.github` no commit. Confira o diff, envie os arquivos ao branch padrão e aguarde a execução em **Actions**. Se o branch for protegido, integre-os pelo fluxo de revisão autorizado.
4. Confira o endereço em **Settings → Pages**. Um domínio próprio na raiz dá links como `https://seu-dominio/~A`. Na hospedagem de projeto, a montagem incorpora o caminho do Pages, por exemplo `https://usuario.github.io/repositorio/~A`. O domínio próprio é opcional.
5. Para operar só com pastas e JSON, mantenha a política instalada. Antes de aceitar pedidos, configure as [permissões de gestão](#permissões-de-gestão).

| Arquivo instalado | Para que serve |
| --- | --- |
| `index.html` e `404.html` | Entrada mínima e resolvedor autocontido do visitante. O host precisa servir a 404 preservando o caminho solicitado. |
| `.github/workflows/caminus.yml` | Valida solicitações, integra a operação, monta os arquivos públicos e coordena a publicação e a resposta. |
| `.github/ISSUE_TEMPLATE/caminus.md` | Oferece o modelo **Link curto do Caminus** na criação de Issues. |
| `_i.actions/caminus.mjs` | Programa de gestão e montagem, com as dependências da aplicação incorporadas. O workflow prepara o ambiente Node.js. |
| `_i.actions/politica.json` | Política central de Issues e integrações. Os dois canais vêm desligados. |

Os cadastros pertencem à instalação. O primeiro pedido aceito cria o estado versionado `_i.estado/operacoes.json`, que reúne contador, titularidade e histórico das operações. O Pages recebe somente os HTMLs, os cadastros manuais válidos e os shards destinados ao navegador. Para atualizar o pacote, preserve o estado, as pastas manuais e os valores locais da política. Se já houver shards de uma implantação anterior sem histórico administrativo correspondente, a montagem pede reconciliação. Restaure a fonte e o histórico comprovado antes de emitir novos códigos. A pasta de shards isolada é insuficiente para determinar quais códigos já foram removidos.

## Permissões de gestão

A partir da v0.2.2, edite `_i.actions/politica.json` no ramo de gestão e integre a mudança por commit autorizado. A próxima execução usa a nova política. Trocar `ativa` para `false` suspende o canal sem apagar escolhas ou links. Uma ação negada em qualquer camada bloqueia o pedido. O navegador não recebe a política.

**Exemplo de ativação opcional.** Neste exemplo colaboradores podem pedir novos links, só o proprietário pode pedir alterações e ninguém pode pedir remoções. A instalação `blog` pode criar e alterar. A instalação `revista` só pode criar. Nenhuma pode remover.

```json
{
  "issues": {
    "ativa": true,
    "criar": "colaborador",
    "alterar": "proprietario",
    "remover": "nenhum"
  },
  "integracoes": {
    "ativa": true,
    "permissoes": { "criar": true, "alterar": true, "remover": false },
    "instalacoes": {
      "blog": { "ativa": true, "permissoes": { "criar": true, "alterar": true } },
      "revista": { "ativa": true, "permissoes": { "criar": true } }
    }
  }
}
```

| Nível por ação de Issues | Quem pode solicitar |
| --- | --- |
| `nenhum` | Ninguém. É o valor inicial de cada ação. |
| `autenticado` | Qualquer pessoa autenticada no GitHub com acesso ao canal. |
| `colaborador` | Colaborador confirmado pelo GitHub, inclusive com acesso de leitura. |
| `proprietario` | A conta pessoal dona do repositório. Em uma organização esse nível não admite nenhuma pessoa, nem administradores. |

Para criar, quem abriu a Issue precisa confirmar o pedido. Para alterar ou remover, além do nível configurado, exige-se titularidade do código ou escrita efetiva. Conceder acesso ao canal não transfere links entre titulares.

Cada instalação precisa também de uma [origem autenticada](jekyll.md#ativar-a-gestão) com o mesmo ID e permissões explícitas. O executor exige `true` na operação global, na instalação e na origem. Uma chave omitida de `permissoes` nega a ação. Uma troca de rota requer remoção e criação. Se o destino mudar junto, requer também alteração. O CMS ou SSG continua responsável pelas contas e permissões dos editores.

### Atualizar da v0.2.1 ou anterior

Guarde uma cópia da política antiga. Preserve o diário, os cadastros, os IDs das instalações e os vínculos. Instale o novo arquivo de política junto com a CLI. Os antigos campos `allowDestinationChanges` e `allowRemovals` não concedem acesso na nova versão. Revise cada ação antes de habilitá-la, inclusive no arquivo de origem. Política ausente, inválida ou com chaves repetidas impede a gestão automatizada. Para voltar ao modo manual, desligue ambos os canais. A mudança dispensa reinstalação.

## Criar um link

1. Confira se a política permite criar por Issue. Abra **Issues → New issue → Link curto do Caminus** no repositório da instalação.
2. Use o título `[Caminus]` e coloque este pedido no corpo, trocando a URL pelo seu destino. Os sinais `<` e `>` delimitam onde a URL termina.

   ```text
   Criar <https://example.org/guia>
   ```

3. Envie a Issue e acompanhe a resposta nela. O sistema escolhe o próximo código disponível e o associa ao ID GitHub de quem abriu a Issue. Abra o endereço que a automação confirmar. O primeiro código em uma instalação vazia e sem reserva é `~A`; use sempre o código efetivamente recebido.
4. Para criar um segundo link, abra outra Issue com o mesmo título e, por exemplo, `Criar <https://example.org/agenda>`. Cada Issue corresponde a uma única operação. Um destino canônico já cadastrado, inclusive pela modalidade manual, impede a nova inclusão.

## Alterar o destino

1. Confirme que `issues.alterar` permite sua conta e que você é titular do código ou mantenedor com escrita efetiva. Abra **uma nova Issue**, mesmo que ainda tenha acesso à Issue de criação.
2. Use o título `[Caminus]` e coloque no corpo o código exato e o novo destino. Neste exemplo, substitua `~A` pelo seu código.

   ```text
   Alterar o código ~A para <https://example.org/guia-atualizado>
   ```

3. Se só souber a URL antiga, use `Alterar o destino atual <https://example.org/guia> para <https://example.org/guia-atualizado>` como pedido completo. Depois da confirmação, abra o mesmo link curto e confira o novo destino. A alteração preserva o código e a titularidade.

## Remover um link

1. Confirme que `issues.remover` permite sua conta. Quem solicita deve ser titular ou mantenedor com escrita. Abra outra Issue com o título `[Caminus]`.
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
