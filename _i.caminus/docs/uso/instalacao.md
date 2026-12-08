# Instalar e usar o Caminus

Quem recebe um link curto só precisa abri-lo em um navegador com JavaScript ativo. Quem tem apenas o código pode digitá-lo na página inicial do domínio público do Caminus. O botão Abrir leva ao mesmo caminho curto que seria digitado na barra de endereço. O restante deste guia é para quem mantém o domínio e os destinos.

## Instalar no seu domínio

1. Abra os [releases do Caminus](https://github.com/JeanCarloEM/Caminus/releases) e baixe o arquivo `caminus-X.Y.Z.tar.gz` anexado à versão desejada. As notas informam o SHA-256 do pacote e dos arquivos.
2. Extraia o pacote **na raiz publicada do domínio**. O pacote contém apenas `index.html` e `404.html`. Ao atualizar, substitua esses dois arquivos e mantenha os diretórios de dados do seu domínio. Você pode usar um repositório Git vazio para começar.
3. Configure a hospedagem para servir `404.html` quando uma rota estiver ausente, mantendo o endereço solicitado no navegador. No GitHub Pages, publique os arquivos e teste o comportamento com o domínio que receberá os links. Um host que troque o endereço por `/404.html` perde o código que o visitante abriu.

O navegador recebe o JavaScript e os estilos dentro da própria 404. A instalação do pacote dispensa npm, banco de dados em execução e servidor de aplicação.

## Criar o primeiro link

Para disponibilizar `/guia/inicio/`, crie a pasta `guia/inicio` na raiz publicada e salve nela um arquivo `data.json` com este conteúdo. Troque o destino de exemplo por uma URL HTTP ou HTTPS absoluta, canônica e sem credenciais.

```json
["to.jcem",1,1,[["guia/inicio","https://example.org/guia"]]]
```

Publique a pasta e abra `/guia/inicio/` no seu domínio. O código escrito no arquivo deve coincidir com o caminho da pasta. O resolvedor consulta `/guia/inicio/data.json` e abre o destino. Para o cadastro manual, a URL por extenso facilita a edição. Mantenha a pasta sem uma página de índice própria.

## Consultar, alterar ou retirar um destino

Quem mantém a publicação pode conferir a associação abrindo o JSON da pasta. No fluxo manual, revise e versione a alteração no repositório autorizado e publique novamente. Remover o JSON desativa o destino quando a revisão chegar ao host. Outros códigos aninhados podem continuar usando suas próprias pastas. Para pedir uma mudança em um link de outra pessoa, procure quem o publicou. O primeiro release distribui o resolvedor; a gestão por Issues está especificada para desenvolvimento.

## Se o link não abrir

Confira se o endereço está completo e se o navegador permite JavaScript. Se o problema persistir, informe o código a quem mantém o domínio. Para investigar, confira a revisão publicada, o status da resposta do arquivo de dados e a correspondência entre pasta e registro. Uma resposta de ausência pode significar que o caminho está reservado ou que o código inexiste. O navegador só informa a causa que consegue comprovar.

[Referência técnica](../tecnica/arquitetura.md) · [Contrato do cadastro manual](../../../_i.rcf/arquitetura/dados.md#arquivo-de-cadastro-manual)
