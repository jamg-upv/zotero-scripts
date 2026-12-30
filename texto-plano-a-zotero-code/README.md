# Zotero-DOCX · Traducir un documento de Word y recuperar las citas de Zotero

**Versión actual** 2.1 · 30 de diciembre de 2026 · [Zotero-DOCX.html](./Zotero-DOCX.html)

`#zotero` `#word` `#docx` `#html` `#traduccion` `#automatizacion` `#howto`

## Objetivo y finalidad

Después de procesar un documento WORD con ditas incrustadas ZOTERO (sobre todo si se mejora o traduce con IAgen), la cita «(García, 2021)» puede seguir en su sitio aunque Zotero ya no permita editarla. Zotero-DOCX prepara el manuscrito **antes de traducirlo** y recupera después los campos de cita y bibliografía en Word. Todo el proceso se hace en DOCX, sin pasar por RTF ni copiar el texto a otra plantilla.

> **Guarda el DOCX original sin modificar.** Para recuperar los campos necesitas el original con las citas activas y la traducción de la copia preparada.

## Descripción del funcionamiento

La herramienta sustituye temporalmente cada campo de cita y cada párrafo de la bibliografía activa por una marca de texto plano dentro de una copia del DOCX. La copia mantiene las tablas, los títulos, los estilos y el resto del documento.

Por ejemplo, una cita puede aparecer como `{{ZC0001-AB12CD | (García, 2021)}}`. Tras la traducción, la herramienta localiza esa marca e inserta en su lugar el campo completo del original, con sus referencias, páginas, prefijos y sufijos. Una sola marca puede representar una cita con varias obras.

## Preparación y ámbito de aplicación

- En GitHub, sigue el enlace del encabezado y descarga el archivo con la extensión `.html`. Ábrelo desde tu ordenador en una versión reciente de Chrome, Edge o Firefox.
- El HTML funciona en el navegador sin instalación. No hace falta abrir la consola de JavaScript de Zotero.
- Parte de un `.docx` con al menos una cita activa de Zotero guardada como campo de Word. Comprueba que puedes editarla con el complemento de Zotero para Word.
- Elige un traductor que acepte y devuelva archivos DOCX y respete la estructura del documento. Zotero-DOCX se encarga exclusivamente de preparar y recuperar los campos.

## Modos de ejecución y configuración

La casilla **Usar solo identificadores cortos** del paso 1 controla el aspecto de las marcas en la copia para traducir.

| Opción | Ejemplo | Cuándo usarla |
| --- | --- | --- |
| Desmarcada, por defecto | `{{ZC0001-AB12CD \| (García, 2021)}}` | Para leer las citas y la bibliografía durante la traducción. |
| Marcada | `{{ZC0001-AB12CD}}` | Si el traductor altera los nombres, las fechas o la puntuación. |

Ambos modos recuperan los mismos campos. Los códigos `ZC` identifican citas y los códigos `ZB`, párrafos de bibliografía. Son marcas propias de este documento. Para recuperarlas, usa este HTML con el original correspondiente. ODF Scan utiliza otros códigos.

## Instrucciones de ejecución

1. **Preparar el original.** Pulsa **Elegir original** y selecciona, por ejemplo, `Articulo.docx`. Revisa el recuento de citas y pulsa **Descargar DOCX para traducir**.
2. **Traducir la copia.** Entrega al traductor `Articulo-para-traducir.docx`. Si admite instrucciones, usa **Copiar instrucción** en el HTML. Guarda el resultado, por ejemplo, como `Articulo-EN.docx`.
3. **Reescanear la traducción.** Si cerraste el HTML, ábrelo y vuelve a elegir `Articulo.docx` en el paso 1. No hace falta descargar otra copia. En el paso 2, pulsa **Elegir traducción** y selecciona `Articulo-EN.docx`.
4. **Recuperar los campos.** Cuando termine la comprobación, pulsa **Descargar DOCX con Zotero**. En este ejemplo obtendrás `Articulo-EN-con-Zotero.docx`.

### Instrucción para la IA

> Devuelve un archivo DOCX traducido. Conserva exactamente todo lo que esté entre {{ y }}, incluidas las llaves. Mantén cada marca junto a la misma afirmación y en el mismo párrafo. Respeta las tablas, las celdas, los títulos, los estilos y las notas. No dividas, fusiones ni reordenes párrafos. Mantén la bibliografía en su idioma original.

## Resultado esperado y comprobación en Word

El archivo final conserva la traducción e incorpora los campos originales. Inicia Zotero y abre la copia en Word de escritorio.

1. Coloca el cursor en una cita y pulsa **Zotero → Añadir/editar cita**. Selecciona la referencia y comprueba que **Mostrar en la biblioteca** abre la ficha correcta.
2. Pulsa **Actualizar** en la pestaña Zotero. Revisa la bibliografía, una cita agrupada y alguna cita con número de página, si las hay.
3. Comprueba que cada cita sigue junto a la afirmación que respalda. Revisa también tablas, títulos, notas y saltos de página.

**Prueba rápida antes de traducir.** Carga directamente la copia del paso 1 en el paso 2 y haz las comprobaciones anteriores. En esta prueba es normal que la herramienta avise de que el contenido coincide con el original.

## Criterios y lógica de procesamiento

- Al preparar la copia, la herramienta ensaya la recuperación y comprueba que el contenido interno de las partes procesadas coincide con el original.
- Al reescanear, comprueba los identificadores, su orden y su ubicación por párrafo, celda y nota. También compara la estructura de las tablas, las secciones y los estilos de párrafo.
- Si el traductor altera el texto visible de una marca pero conserva su código y sus delimitadores, se recupera el contenido original del campo. La herramienta verifica los códigos recuperados antes de habilitar la descarga.

### Si se detiene el reescaneo

| Incidencia | Cómo resolverla |
| --- | --- |
| Falta una marca o está incompleta | Busca su código en la copia preparada. Copia la marca entera, incluidas las llaves, al lugar correcto del DOCX traducido y repite el paso 2. |
| Hay una marca duplicada o desplazada | Compara los párrafos con la copia preparada y corrige la posición o la duplicación en la traducción. |
| Han cambiado los párrafos, las tablas o los estilos | Repite la traducción desde la copia preparada con una opción que conserve la estructura del DOCX. |
| El segundo archivo aún contiene campos activos | Comprueba que elegiste la traducción de la copia con marcas. |

## Alcance y seguridad

El HTML procesa los archivos localmente, sin enviarlos a un servidor ni consultar o modificar tu biblioteca de Zotero. Genera copias nuevas y deja intactos los archivos de entrada.

El servicio de traducción recibirá el DOCX que le entregues. La copia puede contener comentarios, datos personales y metadatos. Revisa esa información antes de compartir un manuscrito confidencial, incluso si usas identificadores cortos.

## Limitaciones

- Solo se recuperan campos activos que ya existían en el original. Las citas escritas a mano y las bibliografías en texto plano siguen siendo texto. Los vínculos que ya estaban rotos requieren revisión en Zotero.
- La herramienta admite campos estándar en el cuerpo, tablas, notas al pie y finales, encabezados y pies de página. Los marcadores de Word, ciertos campos anidados y las revisiones pendientes dentro de citas pueden impedir el procesamiento.
- El archivo final parte del DOCX traducido. La herramienta no reconstruye una plantilla que el traductor haya eliminado. Los prefijos y sufijos escritos dentro de los campos vuelven en su idioma original.
- Se admiten archivos DOCX sin cifrado, firma digital ni macros, de hasta 160 MB por archivo y 36 MB por parte XML procesada.

## CHANGELOG

### 2.1 · 2026-12-30

- Se admite la marca de paginación automática que Word puede guardar junto al inicio o al final de un campo.
- Se recupera el cierre de la bibliografía situado en un párrafo vacío sin añadir una referencia ficticia.
- Se muestra el número de referencias distintas cuando los datos de las citas permiten calcularlo.

### 2.0 · 2026-12-30

- Se incorporaron la preparación y el reescaneo del DOCX completo, las marcas legibles y cortas y las comprobaciones de estructura y campos.

### 1.0 · 2026-12-29

- Primera versión experimental con extracción de texto para traducirlo por separado y reincorporarlo a Word.

## ROADMAP

Las siguientes mejoras son propuestas para futuras versiones.

- Documentar pruebas con distintos traductores de DOCX, versiones de Word y estilos bibliográficos.
- Permitir descargar un informe de las citas recuperadas y de las incidencias detectadas.

