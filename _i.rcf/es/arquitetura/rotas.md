# Rutas y particionamiento

[Português (Brasil)](../../arquitetura/rotas.md) · [English (US)](../../en-US/arquitetura/rotas.md) · **Español**

## Base pública y ruta corta

Cada compilación DEBE incorporar desde la [configuración centralizada](../operacao/publicacao.md#configuración-centralizada) la base pública absoluta del pathname, los alias de publicación y la proyección de perfiles y rutas públicos. En la publicación de Caminus los códigos empiezan en `/` del dominio. Un montaje en una subruta como `/to.jcem/` permite ensayar la configuración pero no cumple la correspondencia pública decidida para el producto. Nunca deducir el segmento del repositorio, el origen de datos o la modalidad por sondeo ni por búsqueda relativa a la página de error.

1. Leer solo `location.pathname` y comparar la base completa con límite de segmento. Excluir del resolvedor la raíz de la base, puntos de entrada del servidor, rutas fuera de la base y recursos internos. La consulta y el fragmento de entrada no identifican códigos ni se añaden al destino.
2. Separar por barras literales y conservar la información de una única barra final hasta clasificar la modalidad. La barra final identifica inequívocamente un directorio manual. Quitarla solo para obtener el código canónico de la carpeta. Rechazar segmentos internos vacíos, barras finales repetidas, cualquier `%` en la ruta corta y caracteres ajenos a la gramática. Así los escapes de punto, barra o barra invertida nunca se reinterpretan como partes del código.
3. Seleccionar modalidad y versión por regla local antes de normalizar segmentos y componer la ruta de datos. Para la carpeta manual `guia`, `/guia` y `/guia/` identifican el mismo registro, destino y archivo. Con barra explícita se prohíbe intentar la base de datos aunque falte el archivo de la carpeta. En el perfil de referencia `/~BA` pertenece a la base de datos y `/~BA/` incumple la gramática manual antes del GET. Generador, resolvedor y administrador usan el mismo validador y las mismas equivalencias. La validación del navegador empieza por la ruta expuesta, que puede haber perdido segmentos de punto. Nunca registrar esas grafías ni prometer que el script recuperará los bytes originales de la solicitud.

Los caracteres `.` y `\` están prohibidos en cualquier segmento del código. El literal `/` separa exclusivamente segmentos manuales. Un registro de la base distribuida tiene un solo segmento. El perfil activo DEBE definir explícitamente tratamiento de mayúsculas, alias, prefijos, límites de longitud y profundidad y alfabeto de cada modalidad.

## Modalidades y árbol público

| Modalidad | Ruta de datos |
| --- | --- |
| Manual | Cada segmento canónico del código, incluso el último, corresponde a un directorio real en la misma posición desde la raíz pública. Una carpeta puede tener subcarpetas y, como único archivo propio de registro, el JSON de nombre configurado globalmente. La carpeta reserva su ruta aunque solo contenga subcarpetas. El registro exige el JSON esperado con un registro válido para esa carpeta. Un archivo inválido es un error de integridad. |
| Base de datos distribuida | Raíz, identificador de diseño y modelo de ruta configurados. Cada shard puede reunir varios códigos. Un código se resuelve directamente a un shard incluso si todavía no existe. |

Con el nombre global `data.json`, la URI corta `/guia` lleva al archivo `/guia/data.json` y `/guia/inicio` lleva a `/guia/inicio/data.json`. El nombre del archivo nunca forma parte del código. Las carpetas manuales publicadas solo admiten el archivo de datos y las subcarpetas permitidas. Se prohíbe instalar en ellas `index.html` o un equivalente que entregue contenido automáticamente al abrir la carpeta. El índice institucional en la raíz del sitio es una entrada distinta.

El perfil de referencia usa gramáticas disjuntas incluso para un segmento. `guia` identifica una carpeta manual y `~BA` la base de datos. La barra interna distingue solo rutas manuales anidadas. La publicación reserva la **primera** posición para espacios de nombres internos de la base y de la documentación y protege la URI de cada código contra ocupaciones incompatibles. Se exige la carpeta real correspondiente al propio código manual. El servidor debe entregar la 404 del proyecto para la ruta manual admitida. Validar las grafías con y sin barra final en el servidor de publicación.

Aplicar las reservas configuradas antes de clasificar el código considerando equivalencias de mayúsculas y codificación del servidor. La configuración de referencia reserva los primeros segmentos que empiezan por el prefijo literal `_i.` para rutas internas como `_i.s` y `_i.docs`. El resolvedor no consulta datos para rutas reservadas.

El punto literal del prefijo garantiza la separación aunque el alfabeto incluya el guion bajo. El código distribuido `~D_` y la carpeta manual `meu_guia/parte_2` conservan su grafía. Rechazar alfabetos que admitan punto y raíces internas sin la reserva. La forma visible `_i.s` permite incluir los shards en el artefacto de Pages con el filtrado predeterminado de archivos ocultos.

El checkout mantiene las fuentes del producto bajo `_i.caminus/` y las normas bajo `_i.rcf/`. Las entradas de herramientas y los archivos individuales permitidos en la raíz figuran en `_i.caminus/config/estrutura.json`. La compilación y la integración continua verifican la raíz física. En el montaje público cada archivo manual debe corresponder a la ruta exacta registrada y cada shard a la ruta calculada para un código de la base. Recorrer todas las carpetas y rechazar archivos, subcarpetas, enlaces o grafías inesperados incluso en raíces reservadas. Reservar un nombre nunca autoriza publicar una copia del checkout.

Todas las carpetas reales de la raíz pública, incluso las que solo contienen subcarpetas, excluyen de la emisión automática candidatos homónimos. En archivos de la raíz la **colisión directa de nombre** exige que el nombre completo no contenga punto y equivalga a un código válido. `guia.html` no reserva el código `guia` por su nombre base. Un archivo sin punto como `~BA` impide emitir `~BA`. Un archivo con punto puede interferir por otra causa, como la entrega automática de `guia/index.html` por el servidor. Validar ese comportamiento por separado.

Una carpeta manual completamente vacía no tiene valor persistente para el proyecto. Mientras exista físicamente en el árbol examinado comprobar su nombre para evitar colisiones. Si desaparece en el checkout no crear marcadores, reservas administrativas ni directorios artificiales para restaurarla. Una carpeta intermedia con subcarpetas conservadas sigue presente y reservada. En la zona de la base crear el directorio con el primer archivo de datos necesario. Omitir estructuras vacías.

El emisor DEBE saltar el valor ocupado, registrar el valor y el motivo del hueco y continuar hasta el siguiente candidato admisible o el agotamiento. Revalidar las reservas en la revisión de integración y contrastar también el árbol final generado antes del despliegue. Si después aparece una carpeta o archivo que ocupa la URI de un código ya emitido, bloquear la revisión conflictiva, indicar la ruta responsable y conservar la última publicación válida. La falta de cobertura de la raíz impide la emisión dependiente.

La compilación DEBE contrastar la gramática y sus equivalencias con todo el árbol público, incluidas raíces, páginas `index`, alias, rutas normalizadas, mayúsculas, codificación y combinaciones de archivo y directorio. También DEBE verificar la portabilidad del árbol fuente y del publicado. Rechazar nombres de dispositivo reservados en Windows, puntos o espacios finales, componentes que colisionen al ignorar mayúsculas y enlaces simbólicos en entradas publicables. Un alfabeto sensible a mayúsculas requiere una representación física que conserve la distinción incluso en sistemas que las ignoran. El perfil DEBE reservar margen para nombres y rutas del checkout en Windows. [Reglas de nombres en Windows](https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file)

## Alfabeto y codificación

La gramática de cada modalidad DEBE derivarse de los límites y conjuntos del perfil activo. En conversión posicional el índice en el alfabeto ordenado define el dígito y el tamaño del alfabeto define la base. Comprobar que los dígitos sean únicos tras la normalización configurada. La forma canónica DEBE distinguir cero de entrada vacía, prohibir representaciones alternativas del mismo número (como ceros iniciales) y conservar enteros grandes sin pérdida de precisión. El asignador DEBE validar cada emisión contra registros existentes y reservas.

| Candidato para la base | Capacidad con seis símbolos sin contar el prefijo | Consecuencia |
| --- | ---: | --- |
| Base 32 ASCII sin distinción de mayúsculas, excluyendo símbolos visualmente ambiguos | 1.073.741.824 combinaciones | Más fácil de dictar. Exige documentar símbolos omitidos y tratamiento de grafías parecidas. |
| Base 36 alfanumérica sin distinción de mayúsculas | 2.176.782.336 combinaciones | Usa todas las letras ASCII y dígitos con riesgo de confusión visual entre algunos pares. |
| Base 62 alfanumérica sensible a mayúsculas | 56.800.235.584 combinaciones | Mayor capacidad por símbolo. Cambiar mayúsculas cambia el código. |
| Base 64 sensible a mayúsculas con `-` y `_` adicionales | 68.719.476.736 combinaciones | Usa dos signos seguros en URL. El guion bajo sigue disponible en el código. El punto de `_i.` separa las raíces internas de todas las secuencias de este alfabeto. |

Son combinaciones teóricas de seis posiciones libres. En codificación posicional de anchura variable hay `(N-1) × N^5` formas canónicas de seis dígitos antes de restar reservas. Al ignorar mayúsculas las 52 letras se reducen a 26 símbolos. Incluso añadiendo todos los caracteres no reservados de URL permitidos por este RCF (`-`, `_` y `~`), solo hay 39 símbolos antes de las reservas. Bases mayores exigirían validar caracteres adicionales de extremo a extremo. [Sintaxis genérica de URI](https://www.rfc-editor.org/rfc/rfc3986#section-2.3)

### Perfil inicial de códigos

Estos valores describen la configuración inicial de referencia. El perfil cargado determina la validación y la asignación.

- **Manual.** De uno a cuatro segmentos de 1 a 32 caracteres. Cada segmento DEBE coincidir con `[A-Za-z0-9][A-Za-z0-9_-]*`. Convertir solo `A–Z` a minúsculas antes de comparar, almacenar y derivar la ruta. Aplicar las reservas de nombres del árbol incluso en segmentos anidados. `fulodetal` y `Amendoa/Plus` son ejemplos válidos, con `amendoa/plus` como forma canónica del segundo.
- **Base de datos.** Un solo segmento formado por `~` seguido de un identificador posicional en base 64. Usar `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_` como arreglo de dígitos en ese orden. La marca `~` distingue la modalidad y queda fuera del alfabeto numérico. Todo segmento inicial que empiece por `~` y no cumpla una gramática publicada es inválido. El formato reserva `~~` para futura identificación explícita de versión. Usar el orden de símbolos de base64url con interpretación de entero posicional, sin relleno ni conversión de bytes. [Alfabeto base64url](https://www.rfc-editor.org/rfc/rfc4648#section-5)
- **Asignación.** El contador inicial emite valores crecientes desde cero con un entero sin signo de 64 bits y aritmética exacta. En este alfabeto `~A` representa cero y `~P__________` es el valor máximo. Con 11 dígitos el primero está entre `B` y `P`. Calcular el límite de representación a partir de la base y el intervalo numérico configurados. Conservar la identidad de los códigos emitidos y el contador monotónico para evitar reasignaciones. La emisión y el avance del contador pertenecen a la misma transacción de registro.

## Derivación y escalado de shards

El perfil DEBE fijar entradas, algoritmo, parámetros, representación de componentes de ruta, extensión de archivo y vectores de prueba. Compilación, resolvedor y registro DEBEN usar el mismo cálculo. La derivación debe depender solo del código canónico y del perfil incorporado. Se prohíbe calcular la profundidad por intentos de acceso, cargar manifiestos durante la ejecución o deducir el formato por el éxito de un GET.

En el particionamiento por resto calcular el módulo `M` en base `N` aplicando `resto = (resto × N + dígito) mod M` a cada dígito desde cero con aritmética exacta. Usar solo un sufijo de `k` dígitos si `N^k` es múltiplo de `M`. La base y los índices de los dígitos proceden del alfabeto activo. El modelo de ruta y la representación de los buckets proceden del diseño activo.

| Particionamiento | Beneficio | Coste y condiciones de uso |
| --- | --- | --- |
| Prefijo literal en bloques de uno o dos símbolos | Fácil de localizar a mano. Los bloques de dos generan hasta 1.296 ramificaciones en base 36 y 4.096 en base 64. | Prefijos comunes e ID secuenciales pueden concentrar registros. Usar solo tras verificar distribución y nomenclatura física. |
| Resto del identificador secuencial por una cantidad fija de buckets | Distribución previsible para asignación secuencial y cálculo directo. | Depende de ID numéricos. Los elegidos por personas pueden concentrar registros si el perfil los permite. |
| Prefijo de hash estable del código en directorios de baja ramificación | Independiente de la grafía elegida y dispersa códigos similares. Los nombres físicos pueden estar en minúsculas incluso para códigos sensibles a mayúsculas. | Rutas menos legibles. Las colisiones de bucket son previsibles y se resuelven por el código completo en el JSON. Medir coste del hash y concentración real. |

Ejemplo de estimación con 100.000 registros, distribución uniforme y promedio de 120 bytes por registro JSON sin contar envoltura, compresión ni cabeceras.

| Buckets posibles | Promedio de registros por bucket | Tamaño medio del JSON por bucket |
| ---: | ---: | ---: |
| 64 | 1.562,50 | 183,1 KiB |
| 256 | 390,63 | 45,8 KiB |
| 1.024 | 97,66 | 11,4 KiB |
| 4.096 | 24,41 | 2,9 KiB |

El promedio no limita el mayor shard. Comparar con una muestra real o simulada indicando longitud de las URL, distribución de códigos, mayor shard, P50/P95 de bytes por **consulta**, cantidad de archivos y ramificación. Medir compresión en el servidor y costes de Git, compilación, despliegue y mantenimiento. Como referencia externa, GitHub recomienda hasta 3.000 entradas por directorio del repositorio. Pages documenta un límite de 1 GB publicado, un plazo de despliegue de 10 minutos y un límite flexible de 100 GB de ancho de banda mensual. Volver a comprobar estas cifras al implementar y operar. [Límites del repositorio](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) · [Límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

El perfil elegido DEBE definir un límite de cuerpo para el cliente, un límite operativo de shard para la compilación y cómo ampliar la capacidad. Ambos límites deben admitir los registros válidos existentes. Los cambios de prefijo, alfabeto, normalización o ruta DEBEN preservar la clasificación de códigos emitidos y el destino asociado. Rechazar combinaciones ambiguas durante la compilación. Para cambios de gramática la configuración puede conservar perfiles anteriores en paralelo y reservar un prefijo disjunto para nuevas emisiones. Para cambios solo de diseño la compilación puede reempaquetar toda la base con el resolvedor en un único artefacto si conserva las rutas de paquetes anteriores durante la transición de cachés. Ninguna migración autoriza descubrir la versión con otra consulta.

### Perfil inicial de shards

Para la fase de hasta 10.000 registros el diseño de referencia `p1` usa 256 buckets. Como `64²` es múltiplo de 256 bastan los índices de los dos últimos dígitos, con cero si falta el penúltimo. Calcular `bucket = (penultimo × 64 + ultimo) mod 256`. La raíz es `_i.s` y el resultado usa dos dígitos hexadecimales en minúscula conservando el cero inicial. El primero indica el directorio y el segundo el nombre base del JSON. El árbol tiene hasta 16 directorios de hasta 16 archivos cada uno.

| Código | Bucket | Archivo relativo a la base |
| --- | --- | --- |
| `~A` | `00` | `_i.s/p1/0/0.json` |
| `~BA` | `40` | `_i.s/p1/4/0.json` |
| `~Qa` | `1a` | `_i.s/p1/1/a.json` |
| `~qa` | `9a` | `_i.s/p1/9/a.json` |
| `~D_` | `ff` | `_i.s/p1/f/f.json` |
| `~EA` | `00` | `_i.s/p1/0/0.json` |

El diseño `p1` conserva la envoltura. El diseño `p1l1` usa la [lista de pares](dados.md#formato-mínimo-de-los-shards), canonicalización 1 y la tabla fija de `a1` sin la etiqueta manual. En los seis vectores anteriores sustituir solo el segmento `p1` por `p1l1`. Cada lector DEBE aceptar únicamente el cuerpo de su diseño. En la transición generar ambas proyecciones de una misma revisión y comprobar la igualdad de pares activos antes de publicar. Una respuesta ausente o fallida nunca autoriza consultar la otra ruta.

Con 10.000 asignaciones consecutivas hay 39 o 40 registros por bucket, unos 4,6 KiB por shard suponiendo 120 bytes por registro. Usar inicialmente 16 KiB de JSON UTF-8 decodificado como límite de compilación para archivos de datos, incluidos los manuales, y 32 KiB como límite de lectura del cliente. Ambos abarcan todo el JSON incluida la envoltura cuando exista y deben figurar en la configuración central. Vigilar el mayor shard e iniciar la evaluación de ampliación al alcanzar el 75% del límite de compilación. Si los datos exceden el límite antes de ampliar, conservar la publicación válida y mantener pendiente con diagnóstico la operación causante del exceso.

Para superar los 100.000 registros probar como primera ampliación `p2` con `mod 4096` sobre el mismo par de dígitos, usando tres dígitos hexadecimales con relleno y ruta `_i.s/p2/<primeiro>/<segundo>/<terceiro>.json`. Son unos 24 registros por bucket en 100.000 asignaciones bajo la misma hipótesis, sin alterar los códigos públicos. Antes de activar `p2` medir límites y validar la coexistencia de resolvedores antiguos y nuevos. Generar ambos diseños desde la misma instantánea durante el periodo de compatibilidad y actualizar ambos en cada publicación de ese periodo. Cada paquete sigue consultando solo el diseño incorporado. Terminar la compatibilidad únicamente tras verificar la política de caché del servidor y el plazo establecido para paquetes antiguos. Si la ampliación excede el presupuesto de compatibilidad, programar antes la transición o publicar una versión de ruta separada para nuevas emisiones.
