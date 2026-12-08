# Caminus

Caminus é um projeto de encurtador de URLs em HTML e JavaScript, sem servidor de aplicação. O nome oficial, escolhido pela associação com caminhos até um destino, foi confirmado pelo desenvolvedor em 8 de dezembro de 2026. [Fundamento e especificação](RCF.md)

O resolvedor abre códigos manuais e distribuídos. Para cadastrar manualmente o código `guia/inicio`, publique o arquivo de dados em `/guia/inicio/data.json` com a URL canônica escrita por extenso. Uma pasta intermediária sem JSON reserva o caminho enquanto contiver filhos. Os códigos automáticos usam arquivos compartilhados chamados *shards*. A 404 lê o JSON de cada shard diretamente ou após expandir DEFLATE com enquadramento zlib. O destino pode estar por extenso ou com aliases. Em ambas as modalidades, o resolvedor localiza o destino com um GET de dados.

Consulte o [formato de cadastro manual](_RCF/arquitetura/dados.md#arquivo-de-cadastro-manual), as [regras de gestão](_RCF/operacao/cadastros.md) e os [critérios de aceite](_RCF/verificacao.md).

As prévias visuais permitem avaliar [processamento](prototipos/interfaces/processamento.html), [erro](prototipos/interfaces/404.model.html) e [orientação sem JavaScript](prototipos/interfaces/noscript.html). A [404 autocontida de avaliação](prototipos/interfaces/404.html) também abre com JavaScript desativado.

Estes comandos geram a 404 com o resolvedor real a partir da raiz do repositório.

```sh
npm ci --prefix prototipos/interfaces
npm ci --prefix produto
npm run build
```

O build escreve `dist/produto/404.html` com o JavaScript, o CSS e as traduções incorporados. Para testar a resolução, sirva esse arquivo como página de erro mantendo o endereço curto no navegador e publique os arquivos de dados sob a mesma origem. Cada recompilação lê as fontes editáveis das três interfaces. A distribuição do banco compactado, a gestão e a publicação automatizada seguem em implementação.

Para editar, abra `prototipos/interfaces/`. Os arquivos `404.model.html` e `noscript.html` podem ser abertos diretamente no navegador. Edite as interações em `previa.ts` e os estilos em `visual.scss`. Use `npm ci` e `npm run build` nesse diretório para reproduzir os artefatos. Durante a edição, `npm run watch` recompila as fontes a cada alteração.

Autoria de JeanCarloEM. Licença MPL 2.0. [Autor](https://www.jeancarloem.com) · [Licença](LICENSE) · [Repositório](https://github.com/JeanCarloEM/to.jcem) · [Releases](https://github.com/JeanCarloEM/to.jcem/releases)
