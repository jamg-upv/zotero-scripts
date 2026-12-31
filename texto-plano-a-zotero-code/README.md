# Zotero-DOCX · Enlazar citas en Word y traducir documentos

**Versión 3.1** · 30 de diciembre de 2026 · [Zotero-DOCX.html](./Zotero-DOCX.html)

`#zotero` `#word` `#docx` `#html` `#automatizacion` `#traduccion` `#howto`

## Objetivo y finalidad

Después de procesar un documento de Word con citas de Zotero incrustadas, sobre todo al mejorarlo o traducirlo con IA generativa, la cita «(García, 2021)» puede seguir en su sitio aunque Zotero ya no permita editarla. Zotero-DOCX prepara el manuscrito **antes de traducirlo** o revisarlo y recupera después los campos de cita y bibliografía en Word. Todo el proceso se hace en DOCX, sin pasar por RTF ni copiar el texto a otra plantilla.

> **Guarda el DOCX original sin modificar.** Para recuperar los campos necesitas el original con las citas activas y la traducción de la copia preparada. Si pediste una corrección de estilo, usa la copia revisada en ese mismo paso.

También puedes **enlazar citas de autor y año escritas a mano** con fichas de Zotero. Desde la versión 3.1 puedes **eliminar una referencia innecesaria sin sustituirla por otra**, incluso cuando forma parte de una cita con varias obras.

| ¿Qué tienes? | Por dónde empezar |
| --- | --- |
| Un Word con citas activas que vas a traducir o corregir | **Traducir y reescanear**. Para empezar basta con el original. Envía solo la copia preparada a la IA. |
| Un Word con citas tecleadas, o una mezcla de citas activas y texto | **Enlazar citas en texto**. Revisa las coincidencias y elige qué enlazar, conservar en texto o eliminar. |
| Un Word ya traducido que perdió los campos y nunca tuvo marcas | **Enlazar citas en texto**. Puedes añadir el original como fuente de fichas si aún lo conservas. Revisa las propuestas porque se crean vínculos nuevos. |
| Un Word con citas manuales que después quieres traducir | Enlaza primero las citas, abre el resultado en Word y comprueba los vínculos. Guarda ese DOCX verificado como original para la traducción. |

## Descripción del funcionamiento

La herramienta es un único archivo HTML que se abre en el navegador. **Los documentos de entrada y salida son archivos DOCX.** El HTML procesa localmente los archivos que eliges y descarga una copia nueva.

- **Traducir y reescanear** sustituye temporalmente los campos de Zotero por marcas de texto dentro del Word. Después utiliza esas marcas para recuperar del original los campos completos, incluidos los identificadores, las páginas, los prefijos y los sufijos.
- **Enlazar citas en texto** busca menciones como «García y Ruiz (2021, p. 12)» y propone fichas a partir de las fuentes disponibles. Conserva los campos que ya estaban activos.

## Preparación y ámbito de aplicación

1. Abre [Zotero-DOCX.html](./Zotero-DOCX.html) en GitHub y descarga el archivo con **Download raw file**. Si has descargado el ZIP, descomprímelo primero.
2. Abre el HTML desde tu equipo con una versión reciente de Chrome, Edge o Firefox. No requiere instalación ni ejecutar código en la consola de Zotero.
3. Trabaja con un DOCX sin macros, cifrado ni firma digital. Para comprobar los vínculos al terminar, abre Zotero y Word de escritorio con el complemento de Zotero.

**Solo si necesitas buscar fichas en tu biblioteca**, haz clic derecho en la biblioteca o colección de Zotero, elige la opción de exportar y selecciona **CSL JSON**. Puedes reutilizar la exportación hasta que cambien las fichas.

| Fuente para enlazar citas | Qué aporta |
| --- | --- |
| El propio DOCX u otro Word con citas activas | Las fichas y los identificadores de las obras que ya están citadas. |
| Biblioteca o colección exportada en CSL JSON | Más fichas con sus identificadores completos de Zotero. |
| Referencias APA en el Word o en un TXT con una entrada por línea | Datos para contrastar autoría, año, título y DOI y preparar borradores de fichas. |

Una entrada bibliográfica puede identificar una publicación. Para enlazarla con **tu ficha concreta** hace falta además el identificador de Zotero, que incluye la biblioteca y la clave del ítem. Si falta, la cita queda pendiente.

## Modos e instrucciones de ejecución

### A. Traducir y reescanear

1. En **Preparar el original**, pulsa **Elegir original** y selecciona el DOCX con las citas activas. La herramienta ensaya la recuperación antes de habilitar la descarga.
2. Pulsa **Descargar DOCX para traducir**. Si partes de `Articulo.docx`, obtendrás `Articulo-para-traducir.docx`. Dentro de la copia verás marcas como `{{ZC0001-AB12CD | (García, 2021)}}`. Las marcas `ZC` identifican citas y las `ZB` corresponden a párrafos de la bibliografía activa.
3. Pide a la IA la traducción o la revisión **de esa copia** y especifica el idioma o la tarea. Pulsa **Copiar instrucción** para añadir las indicaciones que protegen las marcas, tablas, títulos, estilos y notas. La herramienta de IA debe devolverte un DOCX.
4. En **Reescanear la traducción**, elige el DOCX que te ha devuelto la IA. Si cerraste el HTML, vuelve a elegir primero el mismo original del paso 1.
5. Pulsa **Descargar DOCX con Zotero** y verifica el resultado en Word. El nombre del archivo termina en `-con-Zotero.docx`.

**Prueba rápida antes de enviar el manuscrito.** Usa en el paso 2 de la pantalla la copia preparada, todavía sin traducir. La aplicación debería recuperar las citas y la bibliografía originales. Así puedes comprobar el recorrido completo con la plantilla de tu revista.

**Si falta una marca o aparece dañada**, busca su código en la copia preparada. Copia la marca entera, con las dos parejas de llaves, al lugar correspondiente del documento traducido. Guarda la corrección y repite el reescaneo. Si la IA ha alterado las tablas o ha unido párrafos, parte de nuevo de la copia preparada.

### B. Enlazar citas en texto

1. Pulsa **Elegir Word** y carga el manuscrito. La herramienta analiza las citas en texto, las fichas activas y las referencias bibliográficas que reconoce.
2. Usa **Añadir archivos** si necesitas incorporar una exportación CSL JSON, otro DOCX o una lista APA en TXT. Al añadir o quitar fuentes, se repite el análisis. Si ya hay decisiones manuales, la herramienta avisa antes de reiniciar la revisión. Pulsa **Cancelar** si quieres conservarlas.
3. En **Por resolver**, pulsa **Revisar** para buscar una obra por autor, título, año, DOI o clave. Usa **Cambiar** para corregir una propuesta. Comprueba el contexto y la ficha elegida, sobre todo si hay varias obras del mismo autor y año.
4. Revisa **Seleccionadas**, **Omitidas** y **Con eliminaciones**. Puedes descargar un **Informe CSV** con una fila por obra y mención, incluida la decisión tomada. El símbolo ¶ indica el párrafo interno del Word.
5. Descarga el DOCX con los cambios. Si partes de `Articulo.docx`, obtendrás `Articulo-enlazado.docx`. La descarga también funciona cuando solo has pedido eliminaciones.

#### Qué ocurre al desmarcar, eliminar o deshacer

| Acción | Resultado en la copia del Word |
| --- | --- |
| Desmarcar la casilla de una cita | La cita queda en texto. Se mantienen las eliminaciones que hayas pedido expresamente. |
| **Eliminar** junto a una obra | Se quita únicamente esa mención, con su año y sus páginas. Las otras menciones de la misma obra se conservan. |
| **Eliminar esta referencia del texto** dentro del selector | Tiene el mismo efecto que **Eliminar**, incluso cuando no hay ninguna ficha candidata. |
| **Deshacer** en el filtro **Con eliminaciones** | Se recupera la mención antes de descargar. Si ya descargaste una copia, vuelve a descargarla para incorporar la corrección. |

- En `(García, 2021; Ruiz, 2022; Chen, 2023)`, al eliminar a Ruiz queda `(García, 2021; Chen, 2023)`.
- En `García (2018, 2021, p. 12) sostiene…`, al eliminar 2018 queda `García (2021, p. 12) sostiene…`. Al eliminar ambas obras queda `García sostiene…`. Revisa siempre el sentido de la frase.
- Si todas las obras que quedan están identificadas y la cita está seleccionada, se enlazan en un solo campo. Si queda alguna pendiente, el grupo se conserva en texto con las supresiones solicitadas.

**Eliminar solo afecta a la nueva copia del Word.** La biblioteca, las citas ya activas y la bibliografía escrita a mano permanecen intactas. Si quieres modificar una cita que ya es un campo de Zotero, utiliza **Añadir/editar cita** en Word.

#### Si faltan fichas en Zotero

Comprueba primero si las obras ya existen en tu biblioteca. En **Obras sin ficha** puedes seleccionar y descargar borradores CSL JSON a partir de referencias completas reconocidas. Revisa la autoría, el título, la edición, el tipo de publicación y el DOI antes de importarlos en Zotero. Exporta después las fichas guardadas en CSL JSON y añádelas en el paso 2 para utilizar sus identificadores reales.

## Parámetros de configuración

| Opción | Efecto |
| --- | --- |
| **Usar solo identificadores cortos** | Oculta el texto de las citas y de la bibliografía activa en la copia intermedia. Se conserva el código, por ejemplo `{{ZC0001-AB12CD}}`. |
| **Enlazar citas en tablas** | Permite incluir o excluir las citas de las celdas. Las eliminaciones expresas se aplican igualmente. |
| **Exigir título o DOI para la selección automática** | Deja sin seleccionar las propuestas basadas únicamente en autoría y año. Es útil cuando hay muchos homónimos. |
| **Estilo inicial** | Permite elegir APA en español o en inglés cuando el documento carece de preferencias de Zotero. Las preferencias existentes se conservan. |
| **Repetir la elección de ficha** | Aplica la asignación a menciones con la misma forma de autoría y fecha. Respeta las casillas desmarcadas y las eliminaciones individuales. |

## Resultado esperado y precauciones

En la copia nueva, las citas conservan inicialmente su aspecto original salvo las supresiones solicitadas. Una cita visible por sí sola no demuestra que esté enlazada.

1. Abre Zotero y el DOCX resultante en Word de escritorio. Coloca el cursor en una cita y pulsa **Zotero → Añadir/editar cita**. En una narrativa como «García (2021)», sitúa el cursor en el año. Selecciona la referencia y comprueba que **Mostrar en la biblioteca** abre la ficha correcta.
2. Pulsa **Actualizar** en la pestaña Zotero. Revisa una cita con páginas, una cita agrupada y la bibliografía. El estilo bibliográfico puede cambiar la presentación y la paginación.
3. Si la lista final era manual, seguirá siendo texto. Usa **Añadir/editar bibliografía** para generar una bibliografía activa y compárala con la anterior antes de retirar la lista manual.

## Criterios y lógica de procesamiento

- **Recuperación de campos.** El documento traducido aporta el texto y la maquetación. El original aporta los campos. Se comprueban la identidad y el orden de las marcas, su párrafo, celda o nota, la estructura del documento y los estilos de párrafo y tabla. Si se detectan marcas ausentes, duplicadas o desplazadas a otro párrafo, se bloquea la descarga.
- **Emparejamiento.** Se contrastan apellidos, coautores y fecha con las fichas cargadas. Cuando se reconoce una referencia APA compatible, se contrasta el DOI o el título. Solo se acepta una coincidencia por título cuando se reconoce el título completo, con las variantes de edición o traducción admitidas. Una coincidencia única depende de las fuentes disponibles. Revisa los casos con letras de año, traducciones o distintas ediciones.
- **Citas narrativas y parentéticas.** En «García y Ruiz (2021, p. 12)», la autoría queda en el texto y el campo ocupa el paréntesis con **Omitir autor**. En «(García & Ruiz, 2021)» se enlaza todo el paréntesis.
- **Comprobación de la copia.** Al enlazar, se verifica que los campos anteriores se conservan, que los nuevos contienen los datos previstos y que el texto visible solo cambia por las supresiones solicitadas y el ajuste de separadores y espacios.

## Alcance y seguridad

El HTML funciona sin conexión, procesa los archivos en tu equipo y no modifica tu biblioteca. La traducción o revisión se realiza por separado. Antes de enviar un manuscrito a un servicio de IA, comprueba qué datos contiene y si puedes compartirlo. Las marcas cortas no anonimizan el documento.

Para compartir la herramienta en GitHub basta con el HTML y este README. Mantén en privado los documentos, las exportaciones de Zotero y los informes CSV.

## Limitaciones

- Se reconocen patrones habituales de autor y año. Las citas numéricas, los nombres sin año y algunos formatos especiales pueden pasar inadvertidos. Comprueba las listas donde un número de cuatro cifras pueda ser una página o un año.
- En el modo de enlace se respetan los hipervínculos, los campos ya activos y las revisiones pendientes. Para reescanear se necesitan campos de Word compatibles. Las citas guardadas como marcadores de Word y ciertos campos anidados requieren una copia adaptada.
- La herramienta no traduce el texto ni reconstruye una plantilla que la IA haya modificado. Una marca puede conservar su párrafo y haber cambiado de frase. Revisa el sentido de las citas, el formato en línea y los saltos de página.
- El reescaneo conserva los vínculos tal como estaban en el original, incluso si ya estaban rotos. Las marcas de Zotero-DOCX requieren su original y son específicas de esta herramienta.
- Se admiten hasta 160 MB por DOCX, 36 MB por parte XML procesada y 300 MB por archivo CSL JSON o TXT en UTF-8.

## Pruebas y estado de validación

El flujo de enlace de la **3.0** se ha probado con una biblioteca real de Zotero. En la **3.1** se han comparado las propuestas con las de la 3.0 sobre el mismo DOCX, se han probado 64 combinaciones de eliminación en una cita agrupada y se ha ensayado la búsqueda con 16.000 registros simulados.

Las pruebas de la 3.1 incluyen la recuperación de campos, la conservación de estilos, tablas, notas e hipervínculos, la detección de marcas dañadas y la descarga de una copia con eliminaciones sin enlaces nuevos. Se ha comparado la maquetación en LibreOffice y se han probado los controles con una interfaz simulada. Queda por comprobar esta revisión en un navegador de escritorio y con **Actualizar** en Word y Zotero.

**Prueba de la 3.1 en Word.** En una copia con dos obras agrupadas, elimina una, pulsa **Deshacer** y comprueba la vista previa. Elimínala de nuevo y descarga el DOCX con la obra restante seleccionada para enlazar. En Word, comprueba con **Añadir/editar cita** y **Actualizar** que permanece la obra correcta con sus páginas. Si la obra eliminada se cita en otro lugar, debe seguir figurando en la bibliografía activa.

## Documentación de Zotero

- [Uso del complemento de Word](https://www.zotero.org/support/word_processor_plugin_usage)
- [Exportación de bibliotecas y colecciones](https://www.zotero.org/support/kb/exporting)
- [Formatos de intercambio bibliográfico](https://www.zotero.org/support/dev/data_formats)

## CHANGELOG

### 3.1 · 2026-12-30

- Permite eliminar una obra desde la lista o el selector, deshacer la acción y descargar un DOCX aunque solo haya supresiones.
- Muestra una vista previa del grupo restante y añade el filtro **Con eliminaciones**. La lista y el informe CSV identifican cada mención por autoría, año y páginas cuando las hay.
- Ajusta los espacios al quitar citas consecutivas o situadas junto a signos de puntuación e hipervínculos.
- Corrige la interpretación de listas de páginas de cuatro cifras. Refuerza la comprobación de títulos, coautores y ediciones para evitar emparejamientos incorrectos.
- Respeta las citas desmarcadas al repetir una asignación y avisa antes de reiniciar una revisión con decisiones manuales.
- Refuerza la detección de marcas dañadas o mezcladas con objetos de Word. La instrucción para la IA contempla la traducción y la revisión del texto.

### 3.0 · 2026-12-30

- Detección de citas en texto y creación de campos de Zotero con las fichas del propio documento, otros DOCX y exportaciones CSL JSON.
- Uso de referencias APA, revisión manual, localizadores, citas agrupadas, filtros, informe CSV y borradores de fichas.
- Conservación del flujo completo de traducción y reescaneo.

### 2.1 · 2026-12-30

- Compatibilidad con marcas de paginación automática en los límites de los campos y cierres de bibliografía en párrafos vacíos.

### 2.0 · 2026-12-30

- Preparación y reescaneo del DOCX completo con marcas legibles o cortas.

### 1.0 · 2026-12-29

- Primera versión experimental con traducción del texto por separado.

## ROADMAP

Posibles mejoras para futuras versiones.

- Incorporar citas numéricas asociadas a una lista de referencias numerada.
- Facilitar la selección de citas con formatos poco habituales.
- Ampliar las pruebas de actualización en distintas versiones de Word y Zotero.
