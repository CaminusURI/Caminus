# RCF de Caminus

[Português (Brasil)](../pt-BR/RCF.md) · [English (US)](../../RCF.md) · **Español**

Caminus es un acortador de URL sin servidor de aplicaciones. GitHub Pages sirve archivos estáticos y el navegador resuelve el código y abre el destino. El desarrollador eligió el nombre oficial el 8 de diciembre de 2026 por su asociación creativa con los caminos que llevan a un destino. La [evaluación del nombre](planejamento.md#evaluación-de-caminus) registra los usos homónimos encontrados. La [norma de datos](arquitetura/dados.md) define el registro manual de un destino y la compatibilidad con las envolturas ya publicadas.

Los registros manuales corresponden a directorios reales a partir de la raíz del dominio. Por defecto, el JSON de la carpeta guarda la URL canónica completa. El [formato de texto comprimido](arquitetura/dados.md#registro-manual-opcional-con-cadena-comprimida) es opcional y requiere activación explícita. Un directorio con subdirectorios pero sin ese archivo reserva la ruta sin autorizar la redirección. Una carpeta completamente vacía no genera una reserva persistente. La base de datos distribuida agrupa los registros en shards con compresión propia. El perfil de referencia distingue las modalidades localmente y realiza un solo GET de datos por intento de ruta válida. La entrega de `404.html` y la navegación al destino son operaciones distintas de ese GET. La [norma del resolvedor](arquitetura/resolvedor.md#excepción-condicional-para-rutas-ambiguas) establece las condiciones para evaluar un perfil excepcional.

El repositorio [CaminusURI/Caminus](https://github.com/CaminusURI/Caminus) mantiene el producto y las fuentes canónicas de las guías y de este RCF. Cada nueva versión DEBE distribuir el ZIP de instalación y el ZIP de documentación de la misma revisión. El portal, la demostración con su colección de datos y el conjunto de pruebas son consumidores con repositorios y publicaciones propios. Consulta los [límites de distribución](operacao/publicacao.md#estructura-del-proyecto).

## Cómo leer esta especificación

**DEBE**, **NO DEBE** y **PUEDE** indican obligación, prohibición y permiso. Los ejemplos, estimaciones y recomendaciones identificados en el texto son informativos. Una opción pendiente solo entra en vigor cuando se incorpora la decisión a la norma correspondiente. Un perfil que dependa de esa opción puede probarse de forma aislada, con los parámetros publicados como provisionales.

El RCF fija el alcance y distribuye la autoridad normativa entre las áreas que se indican a continuación. La norma de cada área es la definición canónica de su contrato. Configuraciones, código, pruebas, guías y ejemplos deben aplicarlo. Si hay contradicción entre las normas, corrige la especificación antes de implementar la regla en disputa. Los prototipos sirven para documentar la intención y como punto de partida para las pruebas de regresión.

| Norma | Contrato canónico |
| --- | --- |
| [Rutas y particionamiento](arquitetura/rotas.md) | URI corta, modalidades, espacios de nombres, perfil de códigos y derivación del archivo. |
| [Datos y canonicalización](arquitetura/dados.md) | Formato JSON, equivalencia de destinos, integridad y consulta inversa. |
| [Resolvedor](arquitetura/resolvedor.md) | Consulta HTTP, validación de la respuesta, navegación e interfaz de `404.html`. |
| [Gestión de registros](operacao/cadastros.md) | Identidad y autorización mediante GitHub, edición manual, procesamiento de Issues y transacciones. |
| [Núcleo e integraciones opcionales](operacao/integracoes.md) | Identidad institucional, autorización delegada, sincronización editorial y equivalencia entre lenguajes. |
| [Compilación, publicación y documentación](operacao/publicacao.md) | [Configuración centralizada](operacao/publicacao.md#configuración-centralizada), estructura del proyecto, entrega mediante Actions e independencia del producto. |
| [Verificación y aceptación](verificacao.md) | Criterios de aceptación automatizados y operativos. |

## Base examinada

El [plan consolidado](planejamento.md#decisiones-pendientes) reúne las preguntas abiertas y remite a las normas correspondientes. La descripción que sigue corresponde al inventario inicial.

La revisión inicial contenía las tres propuestas HTML que figuran a continuación, un README inicial y la licencia MPL 2.0. Las nuevas [vistas previas de la interfaz y su contrato](arquitetura/resolvedor.md#idiomas-y-vistas-previas) se destinan exclusivamente a la evaluación.

| Artefacto | Aportación a la especificación |
| --- | --- |
| [404.prop1.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop1.html) | Prueba la conversión posicional y la distribución en directorios. El flujo lee configuración, código y hash en tres solicitudes secuenciales. La condición `true \|\| …` fuerza XHR y la lectura de `location.href` mezcla la ruta con los demás componentes de la URL. El nuevo contrato exige configuración incorporada, identificación de la ruta por el camino y destino completo en la primera respuesta. |
| [404.prop2.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop2.html) | Prueba el GET asíncrono y el registro mediante JSON. La expresión que elimina el último segmento consulta `/data.json` para `/fulodetal` y `/amendoa/data.json` para `/amendoa/plus`. El atajo `/radio` inicia la navegación sin terminar la resolución. El arreglo de una sola URL no identifica el registro y la comprobación con `new URL` no limita el esquema. El `noscript` combina contenido incorporado y navegación externa. |
| [NOSCRIPT.prop.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/NOSCRIPT.prop.html) | Ofrece una fuente editable con vista previa y mensajes en cuatro idiomas. La compilación deberá extraer el contenido del fragmento y mantener separada la envoltura de la vista previa. |
