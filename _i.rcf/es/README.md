# <img src="https://raw.githubusercontent.com/CaminusURI/institucional/main/marca.png" alt="" width="32" height="32"> Caminus

[Português (Brasil)](../pt-BR/README.md) · [English (US)](../../README.md) · **Español**
[![Compilación y pruebas de Caminus](https://github.com/CaminusURI/tests/actions/workflows/testes.yml/badge.svg?branch=main)](https://github.com/CaminusURI/tests/actions/workflows/testes.yml) [![Versión del producto](https://img.shields.io/github/v/release/CaminusURI/Caminus?label=release)](https://github.com/CaminusURI/Caminus/releases/latest)

Caminus es un acortador de URL para quienes publican un sitio estático y desean mantener sus enlaces en su propio dominio. El navegador encuentra el destino con una única solicitud GET de datos. El sitio puede alojarse en GitHub Pages u otro servidor que sirva una página 404 personalizada en la URI solicitada.

- **Registros manuales** usan nombres legibles, como `/guia/inicio/`. El archivo `guia/inicio/data.json` guarda el destino completo y puede editarse junto con el sitio.
- **Códigos distribuidos** comparten archivos llamados *shards*. El código determina qué archivo consultar. El lector de JSON y DEFLATE forma parte del propio `404.html`.
- **Permisos de gestión** comienzan con acceso únicamente manual. Usted elige quién puede crear, modificar o eliminar enlaces mediante GitHub Issues y qué operaciones delegar a cada instalación de CMS o SSG.

## Instalación

Abra las [versiones oficiales](https://github.com/CaminusURI/Caminus/releases/latest) y elija el paquete instalable `caminus-X.Y.Z.zip` de la versión deseada. El archivo `caminus-docs-X.Y.Z.zip` reúne las guías y el RCF de la misma revisión. Las versiones históricas 0.1.0 y 0.2.0 usan `.tar.gz`. La primera contiene únicamente el resolvedor y el índice, y la segunda ya incluye la gestión por Issues. Extraiga el paquete instalable en la raíz de su repositorio y configure Pages para publicar mediante GitHub Actions. La guía cubre los permisos, la activación del flujo y las actualizaciones. [Instalar y usar Caminus](../../_i.caminus/docs/uso/instalacao.md)

Después de [autorizar la creación por Issue](../../_i.caminus/docs/uso/instalacao.md#permissões-de-gestão) para su cuenta, abra una Issue con el título `[Caminus]` y el cuerpo `Criar <https://example.org/guia>`. El flujo informa el código en la propia Issue tras la confirmación en el host. Quien mantiene el dominio también puede elegir un nombre por directorio y editar su URL completa. [Registros manuales](../../_i.caminus/docs/uso/cadastros-manuais.md)

## Documentación

[Portal institucional](https://caminus.jcem.pro/) · [Documentación por versión](https://caminus.jcem.pro/docs/) · [Demostración](https://d.caminus.jcem.pro/) · [Informe de pruebas](https://t.caminus.jcem.pro/)

[Instalar y usar](../../_i.caminus/docs/uso/instalacao.md) · [Desarrollar y publicar](../../_i.caminus/docs/tecnica/arquitetura.md) · [RCF de Caminus](RCF.md)

La [integración opcional con Jekyll](../../_i.caminus/docs/uso/jekyll.md) usa el complemento `caminus-jekyll-X.Y.Z.zip` de la misma versión. Dos ramas protegidas de su repositorio separan la compilación del sitio de la gestión de los enlaces. La integración exige delegación explícita. La guía muestra cómo cambiar el destino sin perder el código y cómo eliminar únicamente los enlaces creados por la integración.

Consulte la [normativa operativa](https://github.com/CaminusURI/Caminus/blob/main/AGENTS.md) para trabajar en el repositorio.

Autoría de [JeanCarloEM](https://www.jeancarloem.com). [Repositorio de Caminus](https://github.com/CaminusURI/Caminus). Distribuido bajo la licencia [Mozilla Public License 2.0](../../LICENSE.md).
