# Caminus

Caminus é um projeto de encurtador de URLs em HTML e JavaScript, sem servidor de aplicação. O nome oficial, escolhido pela associação com caminhos até um destino, foi confirmado pelo desenvolvedor em 8 de dezembro de 2026. [Fundamento e especificação](RCF.md)

O projeto está em especificação. Para cadastrar manualmente o código `guia/inicio`, o modelo prevê uma pasta pública `/guia/inicio/` e, nela, um arquivo de dados com a URL canônica escrita por extenso. Uma pasta intermediária sem JSON reserva o caminho enquanto contiver filhos. Uma pasta completamente vazia não precisa ser preservada. Só o registro válido autoriza abrir o destino. Os códigos automáticos usam arquivos compartilhados chamados *shards*. Em ambas as modalidades, o perfil de referência localiza o destino com um GET de dados.

Consulte o [formato de cadastro manual](_RCF/arquitetura/dados.md#arquivo-de-cadastro-manual), as [regras de gestão](_RCF/operacao/cadastros.md) e os [critérios de aceite](_RCF/verificacao.md).

As prévias visuais permitem avaliar [processamento](prototipos/interfaces/processamento.html), [erro](prototipos/interfaces/404.model.html) e [orientação sem JavaScript](prototipos/interfaces/noscript.html). A [404 autocontida de avaliação](prototipos/interfaces/404.html) também abre com JavaScript desativado.

Para editar, abra `prototipos/interfaces/`. Os arquivos `404.model.html` e `noscript.html` podem ser abertos diretamente no navegador. Edite as interações em `previa.ts` e os estilos em `visual.scss`. Use `npm ci` e `npm run build` nesse diretório para reproduzir os artefatos. Durante a edição, `npm run watch` recompila as fontes a cada alteração.

Autoria de JeanCarloEM. Licença MPL 2.0. [Autor](https://www.jeancarloem.com) · [Licença](LICENSE) · [Repositório](https://github.com/JeanCarloEM/to.jcem) · [Releases](https://github.com/JeanCarloEM/to.jcem/releases)
