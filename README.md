# <img src="_i.caminus/site/marca.png" alt="" width="32" height="32"> Caminus

[![Build e testes do Caminus](https://github.com/JeanCarloEM/Caminus/actions/workflows/blindagem.yml/badge.svg?branch=main)](https://github.com/JeanCarloEM/Caminus/actions/workflows/blindagem.yml) [![Release do produto](https://img.shields.io/github/v/release/JeanCarloEM/Caminus?label=release)](https://github.com/JeanCarloEM/Caminus/releases/latest)

Caminus é um encurtador de URLs para quem publica um site estático e quer manter seus links no próprio domínio. O navegador encontra o destino com um único GET de dados. O site pode ser hospedado no GitHub Pages ou em outro host que sirva uma página 404 personalizada na URI solicitada.

- **Cadastros manuais** usam nomes legíveis, como `/guia/inicio/`. O arquivo `guia/inicio/data.json` guarda o destino por extenso e pode ser editado junto com o site.
- **Códigos distribuídos** compartilham arquivos chamados *shards*. O código determina qual arquivo consultar. O leitor de JSON e DEFLATE faz parte da própria `404.html`.
- **Distribuição autônoma.** O pacote contém os arquivos públicos para hospedar o resolvedor. TypeScript, Sass e Node.js são usados durante o desenvolvimento.

## Instalação

Baixe o [pacote da versão 0.1.0](https://github.com/JeanCarloEM/Caminus/releases/download/v0.1.0/caminus-0.1.0.tar.gz), extraia-o na raiz publicada do domínio e configure o host para servir `404.html` nas rotas ausentes, preservando o endereço no navegador. Os hashes do pacote e dos arquivos acompanham as [notas da versão](https://github.com/JeanCarloEM/Caminus/releases/tag/v0.1.0).

Para criar o primeiro link, publique `guia/inicio/data.json` com o registro abaixo. Ao abrir `/guia/inicio/`, o navegador buscará esse arquivo e seguirá para o repositório do Caminus.

```json
["to.jcem",1,1,[["guia/inicio","https://github.com/JeanCarloEM/Caminus"]]]
```

## Documentação

[Página do Caminus](https://caminus.jcem.pro/_i.docs/) · [Experimentar a demo](https://caminus.jcem.pro/projeto/)

[Instalar e usar](_i.caminus/docs/uso/instalacao.md) · [Desenvolver e publicar](_i.caminus/docs/tecnica/arquitetura.md) · [RCF do Caminus](RCF.md)

Autoria de [JeanCarloEM](https://www.jeancarloem.com). Distribuído sob a [Mozilla Public License 2.0](LICENSE.md).
