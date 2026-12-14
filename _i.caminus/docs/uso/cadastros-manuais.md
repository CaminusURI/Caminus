# Cadastros manuais

Para escolher `/guia/inicio/` como link curto, o mantenedor cria `guia/inicio/data.json` no repositório de instalação. A demonstração mantém seus dados no repositório [CaminusURI/demo](https://github.com/CaminusURI/demo). O navegador consulta `guia/inicio/data.json` sob a base publicada.

## Conteúdo de um arquivo

Grave o arquivo em UTF-8, como JSON textual. O leitor aceita tanto o array com a URL por extenso quanto o envelope legado.

### Formato direto

Em uma instalação nova com o leitor atualizado, grave apenas a URL canônica em um array de um elemento. No exemplo, o caminho `guia/inicio/data.json` determina o código `guia/inicio`.

```json
["https://example.org/guia"]
```

Ao atualizar uma instalação, publique primeiro os leitores do resolvedor e da gestão. Enquanto a política de cache do host permitir que um leitor antigo consulte os dados, continue usando o envelope legado nas inclusões e alterações. Use o formato direto para novos arquivos depois de verificar essa condição. Conserve os bytes dos cadastros existentes durante a atualização.

### Formato legado (envelope)

O formato legado usa um envelope com quatro elementos para compatibilidade com leitores em cache.

```json
["to.jcem",1,1,[["guia/inicio","https://example.org/guia"]]]
```

| Posição | Tipo e valor | Significado |
| --- | --- | --- |
| 1 | String exata `"to.jcem"` | Identifica o formato esperado pelo leitor. |
| 2 | Número inteiro `1` | Seleciona a representação literal dos destinos. |
| 3 | Número inteiro `1` | Seleciona o perfil de canonização que os destinos devem satisfazer. |
| 4 | Array com exatamente um par | Contém o registro da própria pasta. O par é um array de duas strings na ordem código, destino. |
| Código | String `"guia/inicio"` | Caminho relativo da pasta, em sua grafia canônica, sem barra inicial, barra final ou nome do arquivo. |
| Destino | String `"https://example.org/guia"` | URL HTTP ou HTTPS completa, já na forma canônica. |

No envelope, as quatro posições são obrigatórias e as duas versões são números JSON. O leitor exige exatamente um par e verifica se o código armazenado coincide com o caminho da pasta. Nos dois formatos, a indentação e as quebras de linha são permitidas. O arquivo inteiro pode ter até 16.384 bytes no build.

O perfil aceita até quatro segmentos de 1 a 32 caracteres. Use letras ASCII minúsculas e dígitos. Depois do primeiro caractere de cada segmento, também se admitem `_` e `-`. São reservados `con`, `prn`, `aux`, `nul`, `com1` até `com9` e `lpt1` até `lpt9`. O ponto não integra o alfabeto. Grave os nomes e a chave em minúsculas mesmo que o visitante digite letras maiúsculas.

Use o destino que um navegador serializa após interpretar a URL. Por exemplo, `https://example.org/` é a forma canônica de `HTTPS://EXAMPLE.ORG:443`. Preserve a query e o fragmento que deseja abrir. Espaços no caminho precisam de codificação, como `%20`. Os cadastros recusam credenciais, contrabarras, controles ASCII e escapes percentuais incompletos. A mesma URL canônica só pode ter um cadastro entre as duas modalidades.

## Criar dois links

Cada diretório guarda o próprio registro. As pastas podem ser irmãs ou estar aninhadas. Este exemplo usa o envelope legado para criar um código pai e um código filho durante a transição.

```text
guia/
  data.json
  inicio/
    data.json
```

Conteúdo de `guia/data.json`:

```json
["to.jcem",1,1,[["guia","https://example.org/indice"]]]
```

Conteúdo de `guia/inicio/data.json`:

```json
["to.jcem",1,1,[["guia/inicio","https://example.org/guia"]]]
```

Faça commit identificado como mantenedor e integre-o pelo branch autorizado. Depois da publicação, abra `/guia/` e `/guia/inicio/` sob a base do site. Mantenha as pastas sem índice próprio para que o host entregue a 404 ao navegador. Uma pasta intermediária pode conter filhos sem ter um link próprio.

## Alterar ou remover

Para mudar o destino de `/guia/inicio/`, edite a URL em `guia/inicio/data.json`. No formato direto, ela é o único elemento do array. No envelope legado, altere o destino do par e preserve o código. Para retirar `/guia/` e conservar o filho, remova apenas `guia/data.json`. Revise a mudança, faça commit e acompanhe a publicação. Issues processam os códigos distribuídos. A edição destes caminhos manuais cabe ao mantenedor pelo Git.

Na demo pública, [o código manual git](https://d.caminus.jcem.pro/git/) abre o repositório e [o código distribuído ~A](https://d.caminus.jcem.pro/~A) abre o release mais recente. [Formato do banco e regras de canonização](../../../_i.rcf/arquitetura/dados.md) · [Pedidos por Issue](instalacao.md)
