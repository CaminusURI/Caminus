# Datos y canonicalización

[Português (Brasil)](../../arquitetura/dados.md) · [English (US)](../../en-US/arquitetura/dados.md) · **Español**

## Identidad y representación

En el conjunto de las dos modalidades, cada código canónico activo identifica exactamente un destino canónico y cada destino canónico activo tiene exactamente un código. El repositorio es la fuente de verdad. La comprobación global DEBE recorrer ambas modalidades usando la equivalencia de código de [Rutas](rotas.md) y la de destino de esta norma.

En el registro manual la ruta del archivo identifica el código. El nuevo formato literal de `amendoa/plus/data.json` es un arreglo JSON UTF-8 con una sola cadena que contiene la URL canónica completa. El mismo archivo sirve en otro origen sin alterar sus bytes. El dominio de instalación, código, marcador y números de versión quedan fuera del registro.

```json
["https://example.org/guia#inicio"]
```

En el perfil de base de datos publicado, el JSON compacto UTF-8 usa la envoltura `["to.jcem", versaoDados, versaoCanonizacao, registros]`. Las versiones son enteros positivos conocidos por el lector, inicialmente 1. La versión de datos determina cómo interpretar el destino. En la versión 1 cada registro es el par `[codigoCanonico, urlCanonica]` con destino literal. Un shard contiene una o más entradas del bucket ordenadas por código ASCII, sin duplicados. Cada clave es completa y relativa a la base, con el discriminador de la base de datos y sin barras exteriores. El generador omite los shards vacíos.

El cliente DEBE obtener el destino canónico completo de la única respuesta de datos y del perfil incorporado. El shard DEBE agrupar registros cuando mejore el aprovechamiento sin exceder los presupuestos. Minimizar los bytes por consulta considerando la ocupación de los shards y el coste del árbol. Un único registro es legítimo si la distribución lo exige. Se prohíbe incluir en la proyección de ejecución autoría, identificadores de usuarios, historial, auditoría, contadores, marcadores de eliminación, índices inversos y configuraciones administrativas.

El índice inverso y la [asociación de autoría al código](../operacao/cadastros.md#identidad-y-autoría) pertenecen a la gestión. La consulta inversa DEBE aplicar la canonicalización activa y devolver el código comparando la URL canónica completa. El índice puede reconstruirse leyendo todo el repositorio o materializarse de manera determinista. Si se guarda, DEBE comprobarse recalculándolo en cada modificación y compilación. Un hash usado para localizar una entrada nunca sustituye la igualdad exacta. Los datos públicos y su historial deben tratarse como públicos aunque el índice inverso quede fuera de Pages.

En el perfil implementado para la base de datos el generador elige entre JSON compacto y ese mismo JSON en DEFLATE nivel 6 con envoltura zlib y ventana de 32 KiB. El primer byte de un shard generado es `0x5B` para JSON directo o `0x78` para zlib. El lector binario exige la suma de comprobación, el fin de un único flujo y el consumo íntegro del cuerpo dentro del límite de expansión configurado. La URL del shard no depende de la representación. La 404 acepta el archivo binario servido como `application/json` o `application/octet-stream`. Para entregarlo sin compresión HTTP adicional el servidor envía los bytes almacenados sin `Content-Encoding`.

## Archivo de registro manual

El perfil manual literal usa texto JSON UTF-8 en la fuente y en la publicación. Escribir el destino completo. Se admiten espacios y saltos de línea válidos para facilitar la edición. El lector rechaza alias, abreviaciones y valores codificados. La compresión de transporte del servidor es transparente para la edición. La envoltura manual ya publicada usa el identificador de formato fijo `to.jcem`, las dos versiones y una sola tupla de código y destino.

La configuración central define un nombre de archivo único que no forma parte del código. Una carpeta presente en el árbol examinado ocupa su ruta incluso sin JSON. Una carpeta manual intermedia con subdirectorios conservados mantiene la reserva en la revisión. Una carpeta totalmente vacía no tiene registro ni reserva que reconstruir tras desaparecer. Solo un registro válido para la propia carpeta autoriza la navegación. Rechazar archivos incompatibles o inválidos con diagnóstico sin intentar otro formato o recurso. Mientras el lector publicado solo acepte la envoltura antigua, la instalación DEBE seguir sirviendo datos compatibles. La meta del 40% se aplica a los archivos de la base distribuida.

### Transición del registro manual

En la ruta manual el lector DEBE interpretar el cuerpo de un único GET y distinguir ambas formas por la estructura del JSON recibido.

- En el nuevo formato exigir un arreglo de exactamente una cadena. El código procede del directorio. Los prefijos `http://` y `https://` identifican un destino literal. El prefijo `a1:` identifica la [representación opcional](#registro-manual-opcional-con-cadena-comprimida) cuando está habilitada. Cualquier otro prefijo es inválido.
- Exigir exactamente cuatro elementos en la envoltura manual antigua, a saber, marcador de formato, versión literal, versión de canonicalización y lista de registros. El perfil publicado usa `["to.jcem",1,1,[[codigo,url]]]`. Exigir el marcador y las versiones reconocidos y una sola tupla de dos cadenas. El código almacenado DEBE coincidir con el código canónico del directorio solicitado.

En ambos casos aplicar los límites de bytes y el plazo del intento, validar el [destino canónico](#canonicalización-de-destinos) y excluir [bucles](#destinos-prohibidos-y-bucles) antes de navegar. Una forma desconocida o inválida termina el intento sin reinterpretar el cuerpo ni hacer otro GET.

Actualizar primero los lectores del resolvedor y de la gestión. Servir el formato antiguo mientras un lector anterior en caché pueda consumir el archivo de ruta fija. Activar la escritura en el nuevo formato solo tras verificar la compatibilidad de la publicación con la política de caché del servidor. Conservar los bytes de los registros existentes sin conversión automática de la colección.

Para revertir, suspender la escritura en el nuevo formato. Desde la revisión actual de la colección preparar y comprobar la proyección que puede leer el lector antiguo, considerando los registros creados, modificados o eliminados durante la transición. Publicarla antes de reactivar el lector antiguo y considerar también las respuestas de datos aún en caché. La aceptación exige los mismos pares activos de código y destino en ambas proyecciones.

### Registro manual opcional con cadena comprimida

Por defecto se escribe la URL canónica completa en la edición manual. El mantenedor PUEDE habilitar la representación textual con alias y elegirla para un registro. Generarla solo si el arreglo JSON UTF-8 completo con la etiqueta ocupa menos bytes que el arreglo literal equivalente, ambos serializados sin espacios. Activar la opción conserva los archivos existentes.

En el ejemplo `["a1:0example!fguia#inicio"]` debe expandirse exactamente a `https://example.org/guia#inicio`.

La etiqueta `a1:` fija la canonicalización 1 y las reglas de prefijos, segmentos y escapes del perfil de referencia. Incorporar al lector durante la compilación las tablas `dados.aliases.prefixos` y `dados.aliases.segmentos` de la [configuración que define a1](https://github.com/CaminusURI/Caminus/blob/9fba595e4b1195e43c72a0f61c8b1fe11f4367b1/_i.caminus/config/caminus.json). Una tabla personalizada u otra regla de interpretación exige una etiqueta distinta. Los presupuestos locales pueden ser más estrictos sin cambiar el significado de la etiqueta.

Compilación, gestión y resolvedor DEBEN usar el mismo códec JavaScript. Limitar los bytes durante la expansión y verificar la codificación canónica, la URL reconstruida y la ausencia de bucles antes de navegar. La gestión compara destinos expandidos para comprobar la unicidad global. Una etiqueta desconocida, opción deshabilitada, escape inválido, codificación ambigua o exceso de bytes termina el intento en el mismo GET. Aplicar el orden de activación y reversión de la transición manual también al habilitar o deshabilitar la opción.

## Formato mínimo de los shards

En el nuevo diseño el cuerpo lógico es una lista JSON UTF-8 compacta y no vacía de pares `[codigo,valor]`. La ruta identifica el bucket. Varios códigos pueden apuntar al mismo archivo, por lo que cada par necesita la clave canónica completa relativa a la base. El diseño configurado en el lector antes del GET fija la canonicalización y la tabla inmutable de alias. El cuerpo prescinde de envoltura, dominio de instalación y números de versión.

En el perfil de 256 buckets los siguientes códigos pertenecen al bucket cero.

```json
[["~A","https://exemplo.org/caminho"],["~EA","https://exemplo.org/outro"]]
```

Un shard DEBE ser homogéneo. En uno literal todos los valores empiezan por `http://` o `https://`. En uno con alias todos empiezan por un selector de la tabla (de `0` a `3` en el perfil de referencia). La configuración DEBE garantizar una distinción inequívoca antes de publicar. Rechazar representaciones mezcladas, selectores desconocidos y perfiles ambiguos. Validar en todos los pares, incluidos los vecinos de la clave solicitada, tipos, orden ASCII estricto de las claves, pertenencia al bucket, unicidad de destinos canónicos y límites de bytes y expansión acumulada. Omitir buckets vacíos. Devolver el destino o indicar ausencia solo tras validar el shard entero.

El escritor DEBE comparar los bytes realmente transferidos sin depender de la compresión HTTP. Para cada JSON dentro del límite descomprimido (literal o con alias) considerar la forma directa y el mismo JSON en zlib. Elegir la salida admisible más pequeña. En caso de empate preferir la forma directa y, dentro de la misma forma, el JSON literal. Si ninguna representación respeta los límites, la publicación falla y conserva la revisión válida.

Publicar el nuevo diseño en una ruta distinta de la del diseño con envoltura. Durante la [transición de cachés](rotas.md#derivación-y-escalado-de-shards) generar ambos desde la misma revisión, incluidos cambios y eliminaciones. Cada resolvedor consulta solo la ruta de su perfil con un GET de datos. Antes de retirar la proyección anterior o revertir el lector comprobar la política de caché y la equivalencia de los pares activos.

## Representación reversible de las URL de la base de datos

Al escribir, validar y canonicalizar, codificar la URL, serializar el shard en JSON compacto y aplicar la compresión de archivo del perfil en ese orden. La lectura invierte los pasos, comprueba la versión y vuelve a validar la URL reconstruida antes de navegar. Gestión, compilación, verificación y cliente DEBEN compartir la misma interpretación bidireccional. La versión de datos define la representación de cada modalidad. En las transiciones conservar lectores anteriores solo para formatos realmente publicados, sin adaptadores para experimentos. Cambiar la versión de canonicalización solo si cambia la equivalencia de destinos.

En el perfil de alias el primer carácter del valor codificado identifica un prefijo completo. Los selectores de referencia son `0` para `https://`, `1` para `http://`, `2` para `https://www.` y `3` para `http://www.`. Elegir el prefijo más largo que coincida literalmente. En el resto de la cadena un alias consta de `!` seguido de un identificador de un carácter ASCII de la tabla de la versión. Escribir siempre un `!` literal como `!!`. Copiar los demás caracteres literales sin cambios. En cada posición consumir el segmento coincidente más largo o un literal. Exigir identificadores y expansiones únicos, expansiones no vacías y reservar el identificador `!` para escape. Expandir una sola vez sin reinterpretar el texto generado. Rechazar versiones, selectores o identificadores desconocidos, escapes incompletos y representaciones no canónicas.

Por ejemplo, `2example!fa!!b?x=%2F#` reconstruye exactamente `https://www.example.org/a!b?x=%2F#`. La posición inicial distingue el selector de los dígitos ordinarios del destino. Proteger una secuencia literal como `!a` escribiéndola como `!!a` aunque `!a` sea un alias de esa versión. Las secuencias `%2F`, `%25` y `$2` siguen las reglas normales de URL. Los esquemas aceptados siguen siendo HTTP y HTTPS. Poder representar `ftps://` no lo autoriza como destino.

Cada versión de datos con alias identifica inequívocamente una tabla inmutable y la regla de escape. Cambiar el significado de un identificador exige una nueva versión con [compatibilidad entre diseños](rotas.md#derivación-y-escalado-de-shards) también para resolvedores en caché. La definición pertenece a la configuración versionada y su proyección necesaria se incorpora al resolvedor. Evaluar segmentos recurrentes de host, ruta y consulta por el ahorro neto en la muestra, incluidos los escapes y el coste de la tabla. La lista de la [medición exploratoria](../planejamento.md#medición-de-compresión-en-url-públicas) es una candidata evaluada. Adoptarla en un perfil publicado depende de su aceptación.

## Compresión independiente de HTTP

El perfil de la base DEBE ofrecer compresión y descompresión ejecutables en JavaScript en el navegador. La escritura y la compilación pueden aplicar la misma transformación antes de publicar. El artefacto DEBE estar preparado para reducir la transferencia aunque el servidor no aplique `Content-Encoding`. Comprimir después de descargar no ahorra bytes en esa consulta. El perfil de lanzamiento DEBE funcionar en navegadores sin API nativa de descompresión. Incluir el lector necesario en el paquete. Se midió gzip mediante las API web como referencia. Para el próximo ensayo el desarrollador recomienda DEFLATE sobre los bytes UTF-8 de la cadena JSON. Priorizar el bloque binario en shards densos y usar JSON directo como referencia en los dispersos. Comparar también la representación textual contando el coste de Base64 cuando se use, el decodificador local, el tiempo de CPU, la memoria y el ahorro en shards dispersos y densos. Especificar la envoltura en la versión del perfil. [RFC 1951](https://www.rfc-editor.org/rfc/rfc1951) El contenido lógico sigue siendo JSON compacto. El perfil conocido antes del GET define la codificación física, la ruta y los tipos de respuesta permitidos. El diccionario y el descompresor necesarios deben estar disponibles localmente. La lectura no puede buscar bibliotecas, tablas, manifiestos ni archivos alternativos. [Compression Streams](https://compression.spec.whatwg.org/)

Elegir la representación física por el ahorro efectivo incluso en shards poco ocupados. Un perfil puede servir JSON con alias directamente si empaquetar el archivo aumenta el coste. Distinguir las representaciones de forma determinista por el perfil o la envoltura inequívoca de la misma respuesta. La compresión HTTP opcional añade una capa de transporte. La aceptación exige funcionamiento con ella desactivada e idénticos resultados cuando la procesa el navegador. Rechazar expansiones excesivas antes de materializar todo el contenido. Limitar también la reconstrucción de destinos antes de navegar.

## Canonicalización de destinos

Usar la misma función versionada para registrar, modificar, eliminar por URL, consultar inversamente y validar. La versión inicial compara el destino efectivo de navegación producido por un analizador compatible con WHATWG URL con las precauciones siguientes. El entorno de ejecución DEBE validar el destino antes de navegar y rechazar entradas que difieran de la serialización esperada en la versión declarada. No consultar el destino para deducir equivalencia. [Estándar WHATWG URL](https://url.spec.whatwg.org/)

| Componente | Regla |
| --- | --- |
| Entrada | Exigir una URL absoluta textual con esquema `http://` o `https://` en cualquier combinación de mayúsculas, autoridad no vacía en la grafía original y host tras el análisis. Rechazar credenciales, incluso `@` vacío en la autoridad, espacios y controles ASCII literales, barras invertidas, escapes porcentuales incompletos y entradas rechazadas por el analizador. Codificar los espacios del recurso con escapes porcentuales. |
| Esquema, host y puerto | Aplicar la serialización del navegador al esquema y al host, incluidas mayúsculas e IDNA. Omitir el puerto predeterminado según la serialización. Conservar puertos no predeterminados y el punto final del host si se acepta. Tratar las grafías IPv4 admitidas según su serialización y validar el host normalizado. No cambiar HTTP por HTTPS, añadir o quitar `www` ni unificar hosts por DNS. |
| Ruta | Usar la ruta del analizador, que incluye `/` en una ruta vacía y resuelve segmentos de punto literales o codificados como el navegador. Conservar mayúsculas, barras repetidas, barra final y escapes de la serialización. En particular, no tratar `%2F` como barra. |
| Consulta y fragmento | Conservar la serialización del analizador byte por byte, incluidos `?` o `#` vacíos, orden, parámetros repetidos, separadores y mayúsculas de los escapes. No reconstruir con `URLSearchParams`, eliminar rastreadores, decodificar escapes ni cambiar la firma o el fragmento. |

Si la serialización es inestable en un caso aceptado por Node y los navegadores compatibles, la implementación DEBE rechazar esa forma ambigua o adoptar una transformación explícitamente versionada y probada antes de admitirla. La migración de versión DEBE recalcular toda la base, reconstruir el índice y presentar las colisiones para decisión humana antes de aplicar cambios. Conservar el esquema del destino y todos los componentes capaces de alterar el recurso, incluidos los elementos usados por URL firmadas.

## Destinos prohibidos y bucles

En la gestión y durante la ejecución rechazar destinos que correspondan al propio resolvedor, a una ruta corta o a archivos de datos de la misma publicación, incluidos alias configurados para Pages y la solicitud actual. Para detectar bucles comparar host canónico, base y ruta, incluidos alias de barra y mayúsculas del mismo código. Tratar como equivalentes la variante con punto DNS final y los esquemas que el servidor dirige a la misma publicación. La consulta y el fragmento no afectan a la detección de bucles. Las reservas internas pueden comprobarse sin red mediante la [clasificación local](rotas.md). La garantía de resolución termina al navegar al destino validado.
