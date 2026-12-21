Versión 1.2
Fecha: 20/12/2026
Entorno: Zotero 10 - Run JavaScript

## OBJETIVO

Completar automáticamente el campo Abstract de
artículos de revista que carecen de resumen,
utilizando su DOI para recuperar metadatos
bibliográficos de fuentes externas.

Evita tener que reimportar referencias completas
y resolver posteriormente los duplicados.

## ÁMBITO DE ACTUACIÓN

El script actúa sobre el elemento seleccionado
en el panel izquierdo de Zotero:

- Biblioteca personal completa.
- Biblioteca de grupo completa.
- Colección o carpeta.
- Búsqueda guardada.

Las carpetas incluyen sus referencias directas,
sin recorrer automáticamente las subcarpetas.

Las bibliotecas completas incluyen todas sus
colecciones.

Opcionalmente permite limitar el procesamiento
a los resultados filtrados de la vista central.

No requiere seleccionar individualmente los artículos.

## CRITERIOS DE INCLUSIÓN

Solo procesa referencias que cumplen simultáneamente:

- Tipo de documento Journal Article.
- Campo Abstract vacío.
- Campo DOI informado.
- DOI con formato válido.
- Referencia activa y no eliminada.

Los artículos que ya tienen abstract se excluyen.

## FUENTES DE RECUPERACIÓN

El script utiliza tres métodos consecutivos.

1. TRADUCTORES NATIVOS DE ZOTERO

Utiliza el sistema de búsqueda por identificador,
equivalente a la recuperación de metadatos mediante
la varita mágica de Zotero.

No crea referencias nuevas ni descarga adjuntos.

2. OPENALEX

Si Zotero no recupera el abstract, consulta la API
de OpenAlex mediante el DOI.

Reconstruye automáticamente el texto del resumen
a partir de su índice invertido de palabras.

Comprueba que el DOI devuelto coincide con el
DOI de la referencia original.

Si OpenAlex devuelve errores HTTP 401, 403 o 429,
suspende las consultas a este servicio durante
esa ejecución.

3. WEB DE LA EDITORIAL

Este método es opcional.

Si las dos fuentes anteriores fallan, sigue
el enlace DOI hasta la página del artículo y
utiliza los traductores web de Zotero.

Es aplicable a diferentes revistas y editoriales
sin necesidad de configurar reglas específicas.

## CONTROL DE VERIFICACIONES ANTIBOTS

Detecta determinadas páginas y mensajes de
verificación automática, incluyendo Cloudflare.

Reconoce señales como:

- Just a moment.
- Checking your browser.
- Verify you are human.
- Security verification.
- CAPTCHA.
- Cabecera HTTP cf-mitigated: challenge.
- Formularios de verificación reconocibles.

Cuando detecta una verificación:

- Descarta el contenido de la página.
- Evita guardarlo como abstract.
- Registra la incidencia en el informe.
- Continúa procesando los siguientes artículos.

También establece límites de tiempo para evitar
esperas indefinidas.

No resuelve automáticamente los CAPTCHA.

## CONFIGURACIÓN

const EJECUTAR = false;

false = SIMULACIÓN

- Consulta las fuentes bibliográficas.
- Recupera los abstracts disponibles.
- Muestra una vista previa con los textos completos.
- Identifica la fuente de cada abstract.
- Informa de los errores y referencias omitidas.
- No modifica ninguna referencia de Zotero.

true = EJECUCIÓN

- Recupera, cuando es posible, los resultados
  conservados de la simulación anterior.
- Permite seleccionar abstracts individualmente.
- Permite marcar todos los resultados disponibles.
- Requiere confirmación antes del guardado.
- Actualiza exclusivamente el campo Abstract.

## INSTRUCCIONES DE USO

FASE 1. SIMULACIÓN

1. Seleccionar la carpeta, búsqueda guardada
   o biblioteca que se desea procesar.
2. Abrir Tools > Developer > Run JavaScript.
3. Pegar el script completo.
4. Activar Run as async function.
5. Comprobar que EJECUTAR = false.
6. Pulsar Run.
7. Revisar el ámbito de actuación.
8. Elegir si se desea consultar también
   la página web de la editorial.
9. Pulsar Buscar y previsualizar.
10. Leer los abstracts recuperados.
11. Revisar las incidencias.
12. Pulsar Cerrar y ver informe.

FASE 2. EJECUCIÓN

1. Mantener el mismo origen de referencias.
2. Cambiar EJECUTAR = true.
3. Pulsar Run nuevamente.
4. Seleccionar los abstracts que se desean guardar.
5. Pulsar Revisar selección.
6. Confirmar el guardado.

## REUTILIZACIÓN DE RESULTADOS

Los abstracts recuperados durante la simulación
se conservan temporalmente en memoria.

Si el origen y el conjunto de referencias siguen
siendo los mismos, la ejecución puede reutilizar
los textos ya revisados.

Esto evita repetir todas las consultas externas.

Si se cierra Zotero, cambia el conjunto de referencias
o no se puede recuperar la prueba anterior, será
necesario repetir la consulta y revisar los resultados.

## CONTROLES ANTES DEL GUARDADO

Antes de actualizar cada referencia comprueba:

- Que la referencia sigue existiendo.
- Que pertenece a la biblioteca original.
- Que conserva su identificador de Zotero.
- Que sigue siendo un artículo de revista.
- Que el DOI no ha cambiado.
- Que el título no ha cambiado.
- Que el campo Abstract continúa vacío.
- Que existen permisos de edición.
- Que no hay cambios pendientes en la ficha.
- Que la referencia sigue perteneciendo al origen.

Si alguna comprobación falla, omite la referencia
y registra el motivo.

## INFORMACIÓN DE LA VISTA PREVIA

Para cada abstract recuperado muestra:

- Título de la referencia.
- Autor.
- Año.
- DOI.
- Fuente de recuperación.
- Texto completo del abstract.
- Advertencias sobre diferencias de título.
- Disponibilidad de permisos de edición.

## INFORME FINAL

Incluye:

- Nombre de la carpeta, búsqueda o biblioteca.
- Número de referencias del origen.
- Número de abstracts recuperados.
- Número de abstracts guardados.
- Referencias sin abstract recuperable.
- Errores de acceso o conexión.
- Verificaciones antibots detectadas.
- Referencias omitidas y sus motivos.

## SEGURIDAD

Con EJECUTAR = false no realiza escrituras
en las referencias de Zotero.

Con EJECUTAR = true solo modifica el campo Abstract
de las referencias aprobadas expresamente.

No modifica:

- Títulos.
- Autores.
- DOI.
- Fechas.
- Revistas.
- Etiquetas.
- Colecciones.
- Notas.
- Archivos adjuntos.

No sobrescribe abstracts existentes.

No crea referencias duplicadas.

Los cambios realizados en bibliotecas de grupo
se compartirán al sincronizar Zotero.

## LIMITACIONES

- Requiere conexión a Internet.
- Depende de la disponibilidad de metadatos
  en Zotero, OpenAlex y las editoriales.
- OpenAlex puede aplicar límites de acceso.
- Algunas editoriales bloquean las consultas
  automatizadas o requieren verificación manual.
- La detección de verificaciones antibots
  no cubre necesariamente todos los sistemas.
- Un DOI válido no garantiza que exista un abstract
  disponible en las fuentes consultadas.
- El resumen de OpenAlex puede presentar diferencias
  de formato respecto al original de la editorial.
- La consulta de grandes bibliotecas puede ser lenta.

## FLUJO DE TRABAJO RECOMENDADO

1. Crear una búsqueda guardada de artículos
   de revista con el campo Abstract vacío.
2. Ejecutar este script con EJECUTAR = false.
3. Dejar inicialmente desmarcada la consulta
   directa de las editoriales.
4. Revisar los resultados de Zotero y OpenAlex.
5. Cambiar EJECUTAR = true y guardar.
6. Realizar una segunda pasada activando
   la consulta de las editoriales.
7. Utilizar Zotero-Copiar-DOI.js sobre los
   artículos que todavía carezcan de abstract.
8. Reimportar esos DOI mediante la varita mágica,
   si procede, y resolver los duplicados.

## HISTORIAL DE VERSIONES

v1.0
- Recuperación de abstracts mediante los
  traductores de Zotero.
- Consulta opcional de la web de destino del DOI.
- Interfaz de previsualización y guardado selectivo.

v1.1
- Incorporación de EJECUTAR = true/false.
- Separación entre simulación y ejecución.
- Conservación temporal de los resultados.
- Reutilización de los abstracts de la simulación.

v1.2
- Incorporación de OpenAlex como segunda fuente.
- Reconstrucción de abstracts mediante índice invertido.
- Detección de páginas de verificación antibots.
- Gestión de errores HTTP y límites de acceso.
- Límites de tiempo de las consultas.
- Continuación del procesamiento tras incidencias.

## VALIDACIÓN

La versión 1.2 ha superado 38 escenarios de prueba
simulados, incluidos cambios concurrentes de fichas,
verificaciones antibots, errores HTTP, simulación
sin escrituras y guardado selectivo.

La recuperación real depende de los servicios
bibliográficos y de la instalación de Zotero.
