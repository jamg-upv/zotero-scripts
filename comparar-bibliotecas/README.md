# SCRIPT — Comparación de biblioteca de grupo con biblioteca personal

**Versión:** 1.5  
**Entorno:** Zotero — JavaScript  
**Finalidad:** Detección de duplicados entre bibliotecas e identificación de referencias y archivos PDF que deben incorporarse de una biblioteca a otra.

## OBJETIVO

Identificar qué referencias de una biblioteca de grupo de Zotero están ya presentes en mi biblioteca personal, evitando importar duplicados y tener que resolverlos posteriormente.

Identificar también las referencias duplicadas que tienen PDF adjunto en una biblioteca, pero no en la otra, indicando la dirección en la que debe transferirse el archivo.

El script compara ambas bibliotecas, clasifica las referencias del grupo, genera un informe de resultados y, opcionalmente, aplica etiquetas que permiten filtrar las referencias según la acción que debe realizarse.

Adicionalmente, detecta posibles duplicados internos de la biblioteca de grupo.

No importa, elimina ni fusiona referencias. Tampoco transfiere archivos PDF.

## CRITERIOS DE COMPARACIÓN

El script utiliza los siguientes elementos:

- Vínculos internos entre referencias mantenidos por Zotero.
- DOI normalizado.
- Título normalizado, eliminando formato HTML, diferencias de mayúsculas, acentos, espacios y signos de puntuación.
- Lista completa de autores normalizados, incluyendo nombres, apellidos y orden de autoría.
- Año de publicación.
- Tipo de referencia bibliográfica.
- Existencia de PDF adjuntos en ambas bibliotecas.

Se considera confirmada una coincidencia bibliográfica cuando se cumple alguna de las siguientes condiciones:

- Existe un vínculo interno de Zotero.
- Ambas referencias tienen el mismo DOI.
- Una o ambas referencias carecen de DOI válido y coinciden autor, año y título.
- Ambas referencias son libros y coinciden autor, año y título, incluso si presentan DOI diferentes.

Las coincidencias de título con discrepancias bibliográficas o información insuficiente se reservan para revisión manual.

## ETIQUETAS GENERADAS

**!YA_EN_MI_BIBLIOTECA**

Referencias cuya presencia en la biblioteca personal se ha confirmado y que presentan el mismo estado de disponibilidad de PDF. Ambas bibliotecas tienen PDF o ninguna de ellas lo tiene.

No requieren importar nuevamente la referencia ni transferir PDF entre bibliotecas.

**!IMPORTAR_PDF_MYLIBRARY_A_GRUPO**

Referencias duplicadas cuyo PDF está presente exclusivamente en la biblioteca personal.

La acción correspondiente consiste en incorporar el PDF desde Mi biblioteca al grupo.

**!IMPORTAR_PDF_GRUPO_A_MYLIBRARY**

Referencias duplicadas cuyo PDF está presente exclusivamente en la biblioteca del grupo.

La acción correspondiente consiste en incorporar el PDF desde el grupo a Mi biblioteca, evitando duplicar los metadatos bibliográficos.

**!REVISAR_COINCIDENCIA**

Referencias potencialmente duplicadas cuya equivalencia no puede confirmarse automáticamente.

Requieren revisión manual antes de decidir si deben importarse.

**!IMPORTAR_REFERENCIA_GRUPO_A_MYLIBRARY**

Referencias para las que no se ha detectado ninguna coincidencia con la biblioteca personal.

La acción correspondiente consiste en importar la referencia bibliográfica desde el grupo a Mi biblioteca, incluyendo el PDF si existe.

**!REVISAR_DUPLICADO_INTERNO_GRUPO**

Referencias que presentan coincidencias confirmadas o dudosas con otras referencias de la misma biblioteca de grupo.

Esta etiqueta complementaria permite identificar registros que deben revisarse antes de realizar importaciones o transferencias de PDF en bloque.

Las cinco primeras categorías son mutuamente excluyentes. La etiqueta de duplicados internos puede coexistir con cualquiera de ellas.

## MODOS DE EJECUCIÓN

El comportamiento se controla mediante la variable `aplicar`, situada al principio del código.

**SIMULACIÓN — `const aplicar = false;`**

- Compara ambas bibliotecas.
- Clasifica todas las referencias del grupo.
- Comprueba la existencia de PDF.
- Identifica la dirección de las posibles transferencias.
- Detecta duplicados internos del grupo.
- Genera un informe completo.
- No modifica ninguna referencia ni etiqueta.

**COMMIT — `const aplicar = true;`**

- Repite la comparación entre bibliotecas.
- Aplica las etiquetas correspondientes.
- Actualiza las clasificaciones anteriores, eliminando las etiquetas de clasificación obsoletas.
- Migra las etiquetas sustituidas de la versión 1.4.
- Conserva las etiquetas ajenas al script, incluidas las que comienzan por !.
- Evita guardar referencias cuya clasificación no ha cambiado.
- Genera el informe de resultados.

## INSTRUCCIONES DE EJECUCIÓN

1. Abrir la aplicación de escritorio de Zotero.
2. Sincronizar Zotero.
3. Localizar la nota JS correspondiente en la colección AdminZot → _HowTo.
4. Recuperar el código completo mediante el procedimiento de limpieza de notas de código, cuando sea necesario.
5. Seleccionar la biblioteca del grupo que se desea comparar.
6. Acceder a Herramientas → Desarrollador → Ejecutar JavaScript (Tools → Developer → Run JavaScript).
7. Pegar el código completo del script.
8. Activar la ejecución como función asíncrona (Run as async function).
9. Comprobar que la variable `aplicar` está configurada como `false`.
10. Ejecutar el script.
11. Revisar visualmente el informe generado.
12. Si la clasificación es satisfactoria, cambiar la variable `aplicar` a `true`.
13. Ejecutar nuevamente el script para aplicar las etiquetas.
14. Filtrar las referencias del grupo mediante las etiquetas generadas.

Se recomienda devolver la variable `aplicar` a `false` después de cada ejecución en modo COMMIT.

## FORMATO DEL INFORME

El informe incluye:

- Nombre de la biblioteca de grupo.
- Fecha, versión y modo de ejecución.
- Número total de referencias de ambas bibliotecas.
- Disponibilidad de PDF en la totalidad de la biblioteca del grupo.
- Número total de duplicados confirmados.
- Distribución de duplicados según el criterio de identificación: vínculo interno, DOI o coincidencia de autor, año y título.
- Distribución de duplicados según la disponibilidad de PDF: en ambas bibliotecas, en ninguna, solo en la personal o solo en el grupo.
- Dirección de las transferencias necesarias.
- Número de referencias pendientes de incorporar, distinguiendo las que tienen PDF de las que carecen de él.
- Recuento y listado de referencias por categoría.
- Listado de duplicados internos del grupo.
- Número de referencias modificadas.
- Número de referencias cuyas etiquetas anteriores han sido migradas.

Las referencias se presentan ordenadas por autor, año y título, en formato bibliográfico compacto de una línea:

\* Autor (Año). Título del artículo. Revista.

En la categoría !REVISAR_COINCIDENCIA se añaden las referencias potencialmente equivalentes localizadas en la biblioteca personal y una justificación (rationale) de la coincidencia y de los motivos por los que no puede resolverse automáticamente.

El apartado de duplicados internos presenta las parejas de referencias coincidentes, indicando el motivo de la coincidencia, sus claves Zotero y la existencia de PDF en cada registro.

Los recuentos de duplicados internos son recuentos de parejas y referencias implicadas. Una misma referencia puede participar en varias parejas.

## ALCANCE Y SEGURIDAD

- La comparación abarca la totalidad de la biblioteca personal y del grupo seleccionado, no únicamente la colección activa.
- La biblioteca personal se utiliza exclusivamente para lectura.
- Las modificaciones se realizan únicamente sobre las etiquetas gestionadas por el script en las referencias del grupo.
- Las etiquetas gestionadas se identifican por coincidencia exacta de nombre. Todas las demás etiquetas se conservan.
- No se modifican metadatos bibliográficos, archivos adjuntos ni notas.
- No se realizan importaciones, transferencias de PDF ni fusiones de duplicados.
- No se generan etiquetas específicas para indicar la simple ausencia de PDF.
- Se requieren permisos de edición en el grupo para ejecutar el modo COMMIT.
- El prefijo ! facilita la identificación de las etiquetas generadas por el script.
- Las etiquetas del grupo serán visibles para los demás miembros tras la sincronización.

## REEJECUCIÓN Y MANTENIMIENTO

El script puede ejecutarse tantas veces como sea necesario.

Si se incorporan nuevas referencias o PDF a cualquiera de las bibliotecas, una nueva ejecución en modo COMMIT actualizará automáticamente las etiquetas del grupo en función de su situación actual.

Por ejemplo:

- Una referencia etiquetada como !IMPORTAR_REFERENCIA_GRUPO_A_MYLIBRARY dejará de estar pendiente cuando se incorpore a la biblioteca personal y se confirme su equivalencia.
- Una referencia etiquetada como !IMPORTAR_PDF_GRUPO_A_MYLIBRARY pasará a !YA_EN_MI_BIBLIOTECA cuando se incorpore su PDF a la biblioteca personal, si ambas conservan el adjunto.
- Una referencia etiquetada como !IMPORTAR_PDF_MYLIBRARY_A_GRUPO pasará a !YA_EN_MI_BIBLIOTECA cuando se incorpore el PDF al grupo.
- Una referencia dudosa podrá pasar a una categoría de duplicados confirmados tras corregir sus metadatos.
- La etiqueta !REVISAR_DUPLICADO_INTERNO_GRUPO desaparecerá cuando se resuelvan todas las coincidencias internas detectadas para esa referencia.

### Migración de etiquetas de la v1.4

Las siguientes etiquetas han sido sustituidas:

| Etiqueta anterior | Nueva etiqueta |
|---|---|
| !pdf_solo_en_mylibrary | !IMPORTAR_PDF_MYLIBRARY_A_GRUPO |
| !pdf_solo_en_grupo | !IMPORTAR_PDF_GRUPO_A_MYLIBRARY |
| !PENDIENTE_DE_IMPORTAR | !IMPORTAR_REFERENCIA_GRUPO_A_MYLIBRARY |

El script elimina las tres etiquetas antiguas durante el COMMIT y asigna la clasificación que corresponda a la situación actual.

El script es idempotente: si no se producen cambios en las bibliotecas ni en las etiquetas gestionadas, las ejecuciones sucesivas no realizan modificaciones adicionales.

La clasificación refleja el estado de ambas bibliotecas en el momento de la última ejecución en modo COMMIT.

## LIMITACIONES

- No incorpora comparación difusa de títulos.
- No utiliza ISBN, PMID, PMCID u otros identificadores adicionales.
- No busca DOI registrados en el campo Extra.
- Las diferencias entre nombres completos e iniciales, el orden de los autores o la ausencia de información pueden impedir confirmar coincidencias por metadatos.
- Los libros con idénticos autores, año y título se consideran equivalentes. El script no distingue posibles ediciones diferentes que compartan estos metadatos.
- Los errores en los metadatos pueden producir falsos positivos o negativos.
- La comprobación de PDF detecta archivos registrados como adjuntos en Zotero, tanto almacenados como vinculados, independientemente de que estén descargados físicamente.
- Si existen varias referencias personales confirmadas como equivalentes, basta con que una de ellas tenga PDF para considerarlo presente en la biblioteca personal.
- No comprueba la identidad, contenido, integridad, versión ni anotaciones de los PDF.
- Los duplicados internos del grupo quedan señalados para revisión. El script no selecciona automáticamente un registro definitivo ni elimina las referencias redundantes de las categorías de importación.
- El modo COMMIT recalcula las coincidencias y no recupera una simulación anterior.
- Las correcciones manuales del informe no se trasladan automáticamente al COMMIT.
- Los guardados se realizan individualmente por referencia.
- Las etiquetas de las primeras versiones sin el prefijo ! no se eliminan automáticamente.

## RECOMENDACIONES

Sincronizar Zotero y ejecutar siempre una simulación antes de aplicar etiquetas.

Revisar especialmente las referencias clasificadas como !REVISAR_COINCIDENCIA y !REVISAR_DUPLICADO_INTERNO_GRUPO.

Resolver los duplicados internos antes de importar referencias o transferir PDF en bloque.

Utilizar las etiquetas de importación de PDF para transferir los archivos a las referencias bibliográficas existentes.

Volver a ejecutar el script después de importar referencias, incorporar PDF o resolver duplicados para actualizar las etiquetas.

Realizar una copia de seguridad de Zotero antes del primer COMMIT.

El script utiliza la API JavaScript interna de Zotero. La ejecución de la versión 1.5 ha sido validada satisfactoriamente en la instalación del usuario.

---

# CHANGELOG — Comparación de bibliotecas Zotero

Historial de versiones y modificaciones del script de comparación de bibliotecas de grupo con la biblioteca personal de Zotero.

## v1.5 — 20/12/2026 — Versión actual

**Algoritmo de comparación**

- Confirmación automática mediante autor, año y título cuando falta el DOI en una o ambas referencias.
- Aplicación del mismo criterio a la comparación de libros.
- Comparación de la lista completa de autores y su orden.
- Eliminación de formato HTML de los títulos.
- Normalización de caracteres invisibles en los metadatos.

**Etiquetado**

- Redefinición de las etiquetas para indicar explícitamente la acción y dirección de transferencia.
- Incorporación de !IMPORTAR_PDF_MYLIBRARY_A_GRUPO.
- Incorporación de !IMPORTAR_PDF_GRUPO_A_MYLIBRARY.
- Incorporación de !IMPORTAR_REFERENCIA_GRUPO_A_MYLIBRARY.
- Migración automática de las tres etiquetas sustituidas de la v1.4.
- Incorporación de !REVISAR_DUPLICADO_INTERNO_GRUPO como etiqueta complementaria.
- Preservación de etiquetas ajenas al script.

**Duplicados internos**

- Detección de coincidencias dentro de la biblioteca del grupo mediante DOI y metadatos.
- Identificación de coincidencias confirmadas y dudosas.
- Visualización de las claves Zotero y disponibilidad de PDF de los registros implicados.

**Informe**

- Separación entre la disponibilidad de PDF de todo el grupo y la comparación de PDF de los duplicados confirmados.
- Recuento de duplicados por criterio de identificación.
- Desglose de referencias pendientes con y sin PDF.
- Identificación explícita de la dirección de las transferencias.
- Incorporación de un apartado de duplicados internos del grupo.
- Incorporación del recuento de referencias con etiquetas migradas.
- Preservación del formato bibliográfico compacto.

**Compatibilidad y validación**

- Conservación de las adaptaciones para almacenamiento del código en notas de Zotero.
- Pruebas de clasificación, migración, reclasificación, idempotencia y protección de etiquetas mediante datos simulados.
- Validación satisfactoria de la ejecución en la instalación de Zotero del usuario.

## v1.4.1 — Adaptación para notas de Zotero

**Compatibilidad con el editor de notas**

- Eliminación de comentarios dependientes de saltos de línea.
- Sustitución de cadenas con comillas invertidas por concatenaciones.
- Generación dinámica de caracteres susceptibles de ser interpretados como Markdown.
- Adaptación de expresiones regulares y normalización de DOI.
- Reducción de la dependencia del formato y los saltos de línea.
- Conservación de la funcionalidad de comparación de la versión 1.4.

## v1.4 — 11/12/2026

**Comparación de PDF**

- Incorporación de la detección de PDF adjuntos en duplicados bibliográficos confirmados.
- Diferenciación entre duplicidad bibliográfica y disponibilidad de texto completo.
- Identificación de PDF almacenados o vinculados.
- Exclusión de enlaces web, snapshots y adjuntos eliminados.
- Comprobación de todas las referencias personales confirmadas como equivalentes.

**Etiquetado**

- Incorporación de !pdf_solo_en_mylibrary y !pdf_solo_en_grupo.
- Redefinición de !YA_EN_MI_BIBLIOTECA para duplicados con el mismo estado de disponibilidad de PDF.
- Ampliación de tres a cinco categorías mutuamente excluyentes.
- Reclasificación de referencias cuando cambia la disponibilidad de PDF.

**Informe**

- Incorporación del número total de duplicados confirmados.
- Desglose de duplicados según la disponibilidad de PDF en ambas bibliotecas.
- Incorporación de dos nuevos listados de referencias.
- Preservación del formato bibliográfico compacto de la versión 1.3.

**Optimización**

- Incorporación de una caché para evitar comprobaciones repetidas de adjuntos PDF.

**Documentación**

- Actualización del README.
- Aclaración del comportamiento en ejecuciones sucesivas y de la idempotencia del script.
- Documentación de la preservación de etiquetas ajenas al script.

## v1.3 — 11/12/2026

**Mejoras de legibilidad**

- Incorporación de un asterisco (*) al principio de cada referencia del informe.
- Mejora de la identificación del inicio de cada referencia cuando el texto ocupa varias líneas.
- Preservación de la indentación de las justificaciones y referencias coincidentes en los casos dudosos.

**Documentación**

- Creación del README con instrucciones de ejecución, criterios de clasificación, alcance, seguridad y limitaciones.
- Creación del CHANGELOG para el control de versiones.

## v1.2 — 11/12/2026

**Rediseño del informe**

- Sustitución del listado detallado por un formato bibliográfico compacto de una línea por referencia: Autor (Año). Título. Revista.
- Eliminación de información redundante en las categorías de coincidencias confirmadas y referencias pendientes.
- Información detallada exclusivamente para las coincidencias que requieren revisión manual.
- Incorporación de una justificación (rationale) de las coincidencias y discrepancias bibliográficas.
- Ordenación alfabética por autor, año y título.

**Etiquetado**

- Incorporación del prefijo ! a las etiquetas:
  - !YA_EN_MI_BIBLIOTECA.
  - !REVISAR_COINCIDENCIA.
  - !PENDIENTE_DE_IMPORTAR.

## v1.1 — 11/12/2026

**Ampliación del informe de simulación**

- Incorporación de listados completos de referencias por categoría.
- Visualización de título, autor, año, DOI y clave interna de Zotero.
- Identificación de las referencias coincidentes en la biblioteca personal.
- Visualización del motivo de clasificación.
- Ordenación alfabética por título.
- Incorporación de fecha, nombre del grupo y número de referencias modificadas.

**Optimización**

- Sustitución de conjuntos (Set) por mapas (Map) para recuperar las referencias coincidentes.
- Separación de las fases de clasificación, escritura de etiquetas y generación del informe.
- Eliminación de guardados innecesarios cuando la clasificación no ha cambiado.

## v1.0 — 11/12/2026 — Versión inicial

**Funcionalidad básica**

- Comparación entre la biblioteca personal y la biblioteca de grupo seleccionada.
- Detección de coincidencias mediante vínculos internos de Zotero, DOI y títulos normalizados.
- Clasificación de referencias en tres categorías: coincidencias confirmadas, revisión manual y pendientes de importar.
- Incorporación de dos modos de ejecución: SIMULACIÓN y COMMIT.
- Generación de un informe cuantitativo por categorías.
- Etiquetado automático y actualización de clasificaciones previas.
- Comprobación de permisos de edición.
- Exclusión de notas, archivos adjuntos y referencias eliminadas.
- Preservación de las etiquetas ajenas al script.

---

## ROADMAP — Posibles mejoras futuras

Funcionalidades propuestas, todavía no implementadas:

- [ ] Detección de coincidencias mediante similitud difusa de títulos (fuzzy matching).
- [ ] Incorporación de PMID, PMCID, ISBN y otros identificadores bibliográficos.
- [ ] Detección de DOI registrados en el campo Extra.
- [ ] Comparación de nombres completos e iniciales de autores.
- [ ] Diferenciación de ediciones de libros.
- [ ] Comparación limitada a una colección o selección de referencias.
- [ ] Exportación del informe a TXT o CSV.
- [ ] Confirmación interactiva antes del COMMIT.
- [ ] Posibilidad de resolver manualmente coincidencias antes del COMMIT.
- [ ] Selección asistida de la mejor referencia entre duplicados internos.
- [ ] Aplicación de etiquetas mediante una única transacción global.
- [ ] Integración con Actions & Tags para ejecución directa desde el menú de Zotero.
- [ ] Eliminación opcional de etiquetas obsoletas de las primeras versiones sin prefijo !.
- [ ] Validación sistemática con diferentes tipos de referencias bibliográficas.
- [ ] Comparación de la identidad de los PDF mediante hash.
- [ ] Detección de diferencias en las anotaciones de los PDF.
- [ ] Transferencia asistida de PDF entre referencias equivalentes sin duplicar metadatos.

## CONVENCIÓN DE VERSIONADO

- **v1.x:** incorporación de funcionalidades o mejoras relevantes.
- **v1.x.y:** correcciones menores de errores, formato o documentación.
- **v2.0:** cambios sustanciales en el algoritmo de comparación o en la arquitectura del script.
