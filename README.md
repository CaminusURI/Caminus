# <img src="https://raw.githubusercontent.com/CaminusURI/institucional/main/marca.png" alt="" width="32" height="32"> Caminus

[Português (Brasil)](_i.rcf/pt-BR/README.md) · **English (US)** · [Español](_i.rcf/es/README.md)
[![Caminus build and tests](https://github.com/CaminusURI/tests/actions/workflows/testes.yml/badge.svg?branch=main)](https://github.com/CaminusURI/tests/actions/workflows/testes.yml) [![Product release](https://img.shields.io/github/v/release/CaminusURI/Caminus?label=release)](https://github.com/CaminusURI/Caminus/releases/latest)

Caminus is a URL shortener for people who publish a static site and want to keep their links on their own domain. The browser finds the destination with a single GET request for data. You can host the site on GitHub Pages or any host that serves a custom 404 page at the requested URI.

- **Manual entries** use readable names such as `/guia/inicio/`. The file `guia/inicio/data.json` stores the full destination URL. You can edit it alongside the site.
- **Distributed codes** share files called *shards*. The code determines which file to request. The JSON and DEFLATE reader is built into `404.html`.
- **Management permissions** start with manual access only. You choose who can create, change, or remove links through GitHub Issues and which operations to delegate to each CMS or SSG installation.

## Installation

Open the [official releases](https://github.com/CaminusURI/Caminus/releases/latest) and select the `caminus-X.Y.Z.zip` installation package for the version you want. The `caminus-docs-X.Y.Z.zip` file contains the guides and RCF from the same revision. Historical releases 0.1.0 and 0.2.0 use `.tar.gz`. The former contains only the resolver and index. The latter also includes management through Issues. Extract the installation package at the root of your repository and set up Pages to deploy through GitHub Actions. The guide covers permissions, workflow activation, and updates. [Install and use Caminus](_i.caminus/docs/uso/instalacao.md)

After you [enable creation through Issues](_i.caminus/docs/uso/instalacao.md#permissões-de-gestão) for your account, open an Issue with the title `[Caminus]` and body `Criar <https://example.org/guia>`. The workflow posts the code in the Issue after verifying it on the host. Domain maintainers can also choose a directory name and edit the full URL. [Manual entries](_i.caminus/docs/uso/cadastros-manuais.md)

## Documentation

[Project website](https://caminus.jcem.pro/) · [Documentation by version](https://caminus.jcem.pro/docs/) · [Demo](https://d.caminus.jcem.pro/) · [Test report](https://t.caminus.jcem.pro/)

[Install and use](_i.caminus/docs/uso/instalacao.md) · [Develop and publish](_i.caminus/docs/tecnica/arquitetura.md) · [Caminus RCF](RCF.md)

The [optional Jekyll integration](_i.caminus/docs/uso/jekyll.md) uses the matching `caminus-jekyll-X.Y.Z.zip` add-on. Two protected branches in your repository separate the site build from link management. The integration requires explicit delegation. The guide shows how to change a destination without losing the code and how to remove only the links created by the integration.

See the [operational governance rules](https://github.com/CaminusURI/Caminus/blob/main/AGENTS.md) for work in this repository.

By [JeanCarloEM](https://www.jeancarloem.com). [Caminus repository](https://github.com/CaminusURI/Caminus). Distributed under the [Mozilla Public License 2.0](LICENSE.md).
