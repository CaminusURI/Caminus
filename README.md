# Caminus

Caminus é um projeto de encurtador de URLs em HTML e JavaScript, sem servidor de aplicação. O nome oficial, escolhido pela associação com caminhos até um destino, foi confirmado pelo desenvolvedor em 8 de dezembro de 2026. [Fundamento e especificação](RCF.md)

O resolvedor abre códigos manuais e distribuídos. Para cadastrar manualmente o código `guia/inicio`, publique o arquivo de dados em `/guia/inicio/data.json` com a URL canônica escrita por extenso. Uma pasta intermediária sem JSON reserva o caminho enquanto contiver filhos. Os códigos automáticos usam arquivos compartilhados chamados *shards*. A 404 lê o JSON de cada shard diretamente ou após expandir DEFLATE com enquadramento zlib. O destino pode estar por extenso ou com aliases. Em ambas as modalidades, o resolvedor localiza o destino com um GET de dados.

As fontes, ferramentas e saídas de build ficam sob `_i.caminus/`, e as normas sob `_i.rcf/`. O prefixo reservado contém um ponto, proibido em códigos. Os shards são publicados sob `/_i.s/`. A pasta manual `meu_guia/` e o código de banco `~D_` continuam válidos. Rode `npm run verificar:raiz` para conferir a estrutura do checkout.

Consulte o [formato de cadastro manual](_i.rcf/arquitetura/dados.md#arquivo-de-cadastro-manual), as [regras de gestão](_i.rcf/operacao/cadastros.md) e os [critérios de aceite](_i.rcf/verificacao.md).

As prévias visuais permitem avaliar [processamento](_i.caminus/prototipos/interfaces/processamento.html), [erro](_i.caminus/prototipos/interfaces/404.model.html) e [orientação sem JavaScript](_i.caminus/prototipos/interfaces/noscript.html). A [404 autocontida de avaliação](_i.caminus/prototipos/interfaces/404.html) também abre com JavaScript desativado.

Estes comandos geram a 404 com o resolvedor real a partir da raiz do repositório.

```sh
npm ci --prefix _i.caminus/prototipos/interfaces
npm ci --prefix _i.caminus/produto
npm run build
```

O build escreve `_i.caminus/dist/produto/404.html` com o JavaScript, o CSS e as traduções incorporados. Cada recompilação lê as fontes editáveis das três interfaces. A gestão de cadastros por Issues segue em implementação.

Para hospedar o produto em outro repositório, extraia `caminus-X.Y.Z.tar.gz` na raiz publicada. Configure o host para servir `404.html` nas rotas ausentes preservando a URI solicitada. Mantenha o índice, os diretórios manuais e os shards da revisão nas posições em que foram extraídos. As notas de release incluem os hashes para conferência.

Com o GitHub CLI autenticado, `npm run publish` publica a revisão no Pages e acompanha a conferência da 404 no domínio. Em uma árvore limpa, `npm run release -- produto X.Y.Z` solicita a distribuição do pacote para a versão estável indicada. Acrescente `--dry-run` para conferir a versão e o nome do arquivo sem publicar.

Para editar, abra `_i.caminus/prototipos/interfaces/`. Os arquivos `404.model.html` e `noscript.html` podem ser abertos diretamente no navegador. Edite as interações em `previa.ts` e os estilos em `visual.scss`. Use `npm ci` e `npm run build` nesse diretório para reproduzir os artefatos. Durante a edição, `npm run watch` recompila as fontes a cada alteração.

Autoria de JeanCarloEM. Licença MPL 2.0. [Autor](https://www.jeancarloem.com) · [Licença](LICENSE.md) · [Repositório](https://github.com/JeanCarloEM/to.jcem) · [Releases](https://github.com/JeanCarloEM/to.jcem/releases)
