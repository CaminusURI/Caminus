# <img src="https://raw.githubusercontent.com/CaminusURI/institucional/main/marca.png" alt="" width="32" height="32"> Caminus

**Português (Brasil)** · [English (US)](../../README.md) · [Español](../es/README.md)
[![Build e testes do Caminus](https://github.com/CaminusURI/tests/actions/workflows/testes.yml/badge.svg?branch=main)](https://github.com/CaminusURI/tests/actions/workflows/testes.yml) [![Release do produto](https://img.shields.io/github/v/release/CaminusURI/Caminus?label=release)](https://github.com/CaminusURI/Caminus/releases/latest)

Caminus é um encurtador de URLs para quem publica um site estático e quer manter seus links no próprio domínio. O navegador encontra o destino com um único GET de dados. O site pode ser hospedado no GitHub Pages ou em outro host que sirva uma página 404 personalizada na URI solicitada.

- **Cadastros manuais** usam nomes legíveis, como `/guia/inicio/`. O arquivo `guia/inicio/data.json` guarda o destino por extenso e pode ser editado junto com o site.
- **Códigos distribuídos** compartilham arquivos chamados *shards*. O código determina qual arquivo consultar. O leitor de JSON e DEFLATE faz parte da própria `404.html`.
- **Permissões de gestão** começam com acesso apenas manual. Você escolhe quem pode criar, alterar ou remover links por GitHub Issues e quais operações delegar a cada instalação de CMS ou SSG.

## Instalação

Abra os [releases oficiais](https://github.com/CaminusURI/Caminus/releases/latest) e escolha o pacote instalável `caminus-X.Y.Z.zip` da versão desejada. O arquivo `caminus-docs-X.Y.Z.zip` reúne os guias e o RCF da mesma revisão. Os releases históricos 0.1.0 e 0.2.0 usam `.tar.gz`; o primeiro contém apenas o resolvedor e o índice, e o segundo já inclui a gestão por Issues. Extraia o pacote instalável na raiz do seu repositório e configure o Pages para publicar por GitHub Actions. O guia cobre as permissões, a ativação do fluxo e as atualizações. [Instalar e usar o Caminus](../../_i.caminus/docs/uso/instalacao.md)

Depois de [autorizar a criação por Issue](../../_i.caminus/docs/uso/instalacao.md#permissões-de-gestão) para sua conta, abra uma Issue com o título `[Caminus]` e o corpo `Criar <https://example.org/guia>`. O fluxo informa o código na própria Issue após a confirmação no host. Quem mantém o domínio também pode escolher um nome por diretório e editar sua URL por extenso. [Cadastros manuais](../../_i.caminus/docs/uso/cadastros-manuais.md)

## Documentação

[Portal institucional](https://caminus.jcem.pro/) · [Documentação por versão](https://caminus.jcem.pro/docs/) · [Demonstração](https://d.caminus.jcem.pro/) · [Relatório de testes](https://t.caminus.jcem.pro/)

[Instalar e usar](../../_i.caminus/docs/uso/instalacao.md) · [Desenvolver e publicar](../../_i.caminus/docs/tecnica/arquitetura.md) · [RCF do Caminus](RCF.md)

A [integração opcional com Jekyll](../../_i.caminus/docs/uso/jekyll.md) usa o complemento `caminus-jekyll-X.Y.Z.zip` da mesma versão. Dois ramos protegidos do seu repositório separam a compilação do site da gestão dos links. A integração exige delegação explícita. O guia mostra como mudar o destino sem perder o código e como remover apenas os links criados pela integração.

Consulte a [governança operacional](https://github.com/CaminusURI/Caminus/blob/main/AGENTS.md) para trabalhar no repositório.

Autoria de [JeanCarloEM](https://www.jeancarloem.com). [Repositório do Caminus](https://github.com/CaminusURI/Caminus). Distribuído sob a [Mozilla Public License 2.0](../../LICENSE.md).
