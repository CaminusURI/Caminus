# <img src="_i.caminus/site/marca.png" alt="" width="32" height="32"> Caminus

[![Build e testes do Caminus](https://github.com/CaminusURI/Caminus/actions/workflows/blindagem.yml/badge.svg?branch=main)](https://github.com/CaminusURI/Caminus/actions/workflows/blindagem.yml) [![Release do produto](https://img.shields.io/github/v/release/CaminusURI/Caminus?label=release)](https://github.com/CaminusURI/Caminus/releases/latest)

Caminus é um encurtador de URLs para quem publica um site estático e quer manter seus links no próprio domínio. O navegador encontra o destino com um único GET de dados. O site pode ser hospedado no GitHub Pages ou em outro host que sirva uma página 404 personalizada na URI solicitada.

- **Cadastros manuais** usam nomes legíveis, como `/guia/inicio/`. O arquivo `guia/inicio/data.json` guarda o destino por extenso e pode ser editado junto com o site.
- **Códigos distribuídos** compartilham arquivos chamados *shards*. O código determina qual arquivo consultar. O leitor de JSON e DEFLATE faz parte da própria `404.html`.
- **Cadastro por Issue.** A instalação com GitHub Actions aceita pedidos de criação, alteração e remoção do banco distribuído. A pessoa que recebe um link só precisa de um navegador com JavaScript.

## Instalação

Baixe o arquivo `caminus-X.Y.Z.tar.gz` anexado ao [release mais recente](https://github.com/CaminusURI/Caminus/releases/latest). A versão 0.1.0 distribui a 404 e o índice. Para usar o cadastro por Issues, escolha um pacote que inclua `.github/workflows/caminus.yml`, extraia-o na raiz do seu repositório e configure o Pages para publicar por GitHub Actions. O guia cobre as permissões, a ativação do fluxo e as atualizações. [Instalar e usar o Caminus](_i.caminus/docs/uso/instalacao.md)

Para solicitar um link na instalação, abra uma Issue com o título `[Caminus]` e o corpo `Criar <https://example.org/guia>`. O fluxo informa o código na própria Issue após a confirmação no host. Quem mantém o domínio também pode escolher um nome por diretório e editar sua URL por extenso. [Cadastros manuais](_i.caminus/docs/uso/cadastros-manuais.md)

## Documentação

[Página do Caminus](https://caminus.jcem.pro/) · [Documentação publicada](https://caminus.jcem.pro/#guias)

[Instalar e usar](_i.caminus/docs/uso/instalacao.md) · [Desenvolver e publicar](_i.caminus/docs/tecnica/arquitetura.md) · [RCF do Caminus](RCF.md)

Autoria de [JeanCarloEM](https://www.jeancarloem.com). Distribuído sob a [Mozilla Public License 2.0](LICENSE.md).
