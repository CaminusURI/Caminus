# Núcleo e integraciones opcionales

[Português (Brasil)](../../operacao/integracoes.md) · [English (US)](../../en-US/operacao/integracoes.md) · **Español**

## Autoridad

Cada instalación de un CMS o SSG representa **una sola identidad institucional**. La plataforma se encarga en exclusiva de las cuentas, permisos, autenticación y auditoría editorial. Caminus NO DEBE solicitar, importar ni guardar la identidad individual de los usuarios editoriales. La prueba administrativa de quién activa la integración queda en la infraestructura de gestión.

La instalación y la detección del CMS/SSG NO DEBEN otorgar privilegios. Aplicar la [política central](cadastros.md#autorización-y-configuración) por instalación, incluso si varias usan la misma plataforma. Validar cada origen por separado. El vínculo local solo restringe la delegación. La integración prescinde de Issues y confirmación por operación sin ampliar los derechos editoriales. Reconstruir eventos ya aceptados tras una revocación no autoriza nuevas solicitudes. [94a8616]

El administrador DEBE vincular un identificador opaco, estable y único a un origen autenticado, un ámbito de publicación y una política. Verificar el vínculo y su vigencia en el límite de confianza antes de aplicar la solicitud y antes del commit. La identidad procede del ejecutor autorizado para el origen, nunca del contenido. En Actions, separar la compilación editorial sin permiso de escritura del trabajo de gestión de confianza. Este comprueba el repositorio de origen por ID estable, la referencia protegida, la revisión y la procedencia del artefacto. El código editorial no puede ejecutarse en el trabajo con autoridad de gestión. Un nombre de plataforma, dominio, ruta, identificador aislado o token genérico de escritura no demuestra delegación.

El núcleo comprueba la titularidad mediante el vínculo guardado. Rechazar operaciones sobre registros de otra instalación, incluso de la misma plataforma, o de [canales nativos](cadastros.md). No reclamar un registro por coincidencia de URL o slug. La desactivación, revocación, desinstalación o pérdida de acceso suspende nuevas modificaciones y conserva los registros y la resolución estática. La reinstalación solo recupera la asociación tras comprobar el vínculo. Los cambios de versión, dominio, ruta o equipo no transfieren la titularidad. Sin prueba, exigir conciliación administrativa.

## Interfaz del núcleo

El núcleo concentra validación, autorización, asignación, asociación, transacciones, persistencia y proyecciones. Cada adaptador traduce eventos, configuraciones y contenido y presenta los resultados. El primer núcleo usa TypeScript compilado a JavaScript. Otros lenguajes pueden invocarlo localmente sin shell mediante JSON UTF-8 por entrada y salida estándar o implementar el mismo contrato con los mismos vectores. El navegador no requiere adaptadores.

1. Separar el contexto verificado (instalación, revisión de origen, revisión administrativa esperada, política y cobertura) de la solicitud. Rechazar claves desconocidas o repetidas, versiones incompatibles, campos de autoridad suministrados por el contenido y tipos inválidos antes de cualquier efecto. Excluir las credenciales de mensajes, historial y proyecciones públicas.
2. En la versión 1, identificar la entidad por la tupla de instalación, tipo e ID estable en origen. El título, la URL, la posición, la ruta y el slug pueden cambiar. Exigir ID persistente si la identidad nativa es insuficiente. Nunca adivinar una asociación tras un cambio de nombre. Una revisión no puede declarar dos veces la misma entidad.
3. La solicitud indica sincronización incremental o inventario, revisión, operaciones explícitas y, para altas o cambios, destino publicado. Cada entrada declara la intención de mantener el destino actualizado o eliminarlo. Sin personalización se usa el contador común. Una ruta corta personalizada, incluso de taxonomía, usa la gramática y la proyección de directorios del [perfil de rutas](../arquitetura/rotas.md) con titularidad institucional registrada. No modifica carpetas de terceros. Admitir solo entidades con destino real. Rechazar capacidades no admitidas sin sustituir la ruta por otra.
4. Un cambio de URL conserva el código. Cambiar la propia ruta corta exige solicitud explícita y autorización de eliminación y creación en la misma transacción. Prohibir la reutilización indebida y los cambios disfrazados de eliminación y alta. Validar la unicidad global en ambas modalidades y todos los orígenes, reservas, bucles, [canonicalización y límites](../arquitetura/dados.md). No consultar destinos durante la validación.
5. La respuesta versionada identifica operación, resultado, código cuando corresponda y publicación. Distinguir aplicación, ausencia de cambios, repetición, conflicto, rechazo, entrada inválida, capacidad no disponible y fallo. La aceptación administrativa y la publicación confirmada son estados distintos. Un fallo produce un diagnóstico sin secretos y una señal de error al solicitante, sin falsas indicaciones de éxito.

### Mensajes de la versión 1

Transmitir un objeto por invocación. Ejemplo de lote editorial incremental que el ejecutor ya vinculó al origen.

```json
{"versao":1,"operacao":"lote-42","revisao":"r42","modo":"incremental","itens":[{"tipo":"post","id":"art-42","acao":"sincronizar","destino":"https://example.org/blog/inicio/"}]}
```

Los cinco campos son obligatorios. `operacao` es la clave estable del lote en la instalación. `revisao` debe coincidir con el origen verificado. `modo` admite `incremental` o `inventario`. Cada elemento requiere `tipo`, `id` y `acao`. Para `sincronizar`, exigir `destino`. El campo opcional `caminho` personaliza la ruta. Omitirlo conserva la ruta existente o solicita asignación automática en el alta. Para `remover`, omitir destino y ruta y resolver por la asociación. Los identificadores son cadenas no vacías. Rechazar entidades repetidas en el lote.

Ejemplo de respuesta administrativa tras la escritura y antes del despliegue.

```json
{"versao":1,"operacao":"lote-42","resultado":"aplicado","publicacao":"pendente","itens":[{"tipo":"post","id":"art-42","codigo":"~A"}]}
```

Los resultados estables son `aplicado`, `inalterado`, `repetido`, `conflito`, `recusado`, `invalido`, `indisponivel`, `falha`. Los estados de publicación son `pendente`, `confirmada`, `falhou` o `nao_aplicavel`. Ordenar los resultados según la entrada. En caso de error del lote, devolver una lista vacía y el diagnóstico de la etapa sin exponer destinos. Si no se puede interpretar la clave, usar `null` para la operación fallida.

## Enlaces cortos en los generadores

El resolvedor estático, la asignación y el diario DEBEN permanecer independientes de los dominios del acortador. Solo la capa común de integraciones lee la configuración opcional de enlaces. Exigir una lista no vacía de nombres DNS distintos en `dominios`, un `principal` de la lista e `itens` con `tipo`, `id` y `codigo` canónico. Comparar dominios sin distinguir mayúsculas. Rechazar configuraciones inválidas, pares o códigos duplicados y dominios no autorizados antes de devolver un enlace. [PENDENTE-CODIGO]

La gestión DEBE devolver en `caminus-links.json` los elementos sincronizados de la respuesta aceptada, sin eliminaciones ni destinos. Comprobar la publicación antes de usar el mapa de la instalación en la siguiente compilación. El código conserva mayúsculas y segmentos. La URL usa `https://`, el dominio elegido o principal y el código desde la raíz, independientemente del sitio editorial. Un par ausente no genera enlace. [PENDENTE-CODIGO]

Jekyll DEBE cargar los enlaces en `site:pre_render` y Eleventy durante la configuración. Ambos ofrecen los filtros `caminus_url` y `caminus_codigo` por ID y tipo, con dominio opcional para la URL. Astro ofrece `linksAstro` antes de compilar y en los componentes. La API de Node expone `url` y `codigo` con los mismos argumentos. Cada nueva integración DEBE reutilizar esta capa antes de renderizar y conservar el inventario sin configuración. [PENDENTE-CODIGO]

## Sincronización y recuperación

El núcleo DEBE reconocer los reenvíos por instalación, revisión e identidad de la operación. Vincular la clave al resumen SHA-256 de la solicitud normalizada en [JSON canónico](https://www.rfc-editor.org/rfc/rfc8785.html) con versión explícita, sin depender del orden de las propiedades. Usar cadenas decimales para enteros grandes e ID numéricos sin redondeo e instantes UTC explícitos. Respetar el orden de las listas con significado secuencial. Conservar los hashes históricos y su algoritmo para comprobar reenvíos antiguos. La misma clave con otro contenido genera conflicto. Una repetición no avanza el contador ni restaura una revisión superada y puede reanudar una publicación pendiente.

Una eliminación exige intención autorizada y revisión correspondiente. No basta un elemento ausente, borrador, filtro, configuración incompleta, eliminación de un complemento o compilación parcial. La conciliación automática por diferencia exige inventario completo y verificado del mismo ámbito, política explícita de eliminación por diferencia y evidencia de eliminación en origen. Sin prueba, conservar el vínculo e indicar la situación pendiente. Rechazar escrituras basadas en inventarios incompletos cuando comprometan la integridad.

Aplicar la [transacción común](cadastros.md#transacción-concurrencia-y-recuperación) al lote completo. Revalidar todos los orígenes contra la misma revisión y producir un único estado con vínculos, titularidad, registros, eliminaciones, huecos, contador y diario. Ningún efecto parcial si falla una entrada. Serializar todos los escritores de cada instalación de Caminus y comprobar la revisión esperada al escribir. Ante divergencias, releer y revalidar sin sobrescribir cambios simultáneos. Conservar datos e historial nativos. Los escritores incompatibles deben rechazar el estado nuevo. Nunca simular números de Issue ni cuentas de GitHub. Si falla el despliegue, conservar la última publicación íntegra y repetir solo la entrega del estado aceptado.

## Conformidad

Mantener un núcleo por lenguaje y un adaptador por plataforma bajo raíces internas distintas. Aplicar los mismos vectores a cada implementación y comparar estado, pares canónicos, respuesta, rechazos y ausencia de efectos indebidos. La primera integración es Jekyll en Ruby con compilación en Actions. Tras la escritura inventariar solo páginas y documentos publicados, sin duplicar entradas presentes en colecciones. Considerar la base del sitio y solo taxonomías con página generada. Mantener el inventario administrativo fuera del artefacto público. La entrega del acortador sigue la [publicación nativa](publicacao.md).

Exigir las mismas pruebas en Hugo, Eleventy, Astro, Zola, Pelican, MkDocs, Docusaurus, VitePress, Hexo, Sphinx, Gatsby, Next.js con exportación estática, Nuxt con generación estática y SvelteKit con adapter-static. Verificar por destino instalación, importación, flujo editorial, publicación, actualización, desinstalación, fallo, aislamiento y funcionamiento nativo sin complemento. Solo anunciar una plataforma como disponible tras estas pruebas.
