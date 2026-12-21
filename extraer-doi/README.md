Versión 1.1
Fecha: 19/12/2026
Entorno: Zotero 10 - Run JavaScript

## OBJETIVO

Extraer los DOI de todas las referencias mostradas en
la lista central de Zotero para facilitar su importación
masiva mediante la varita mágica.

## ÁMBITO DE ACTUACIÓN

Funciona sobre:

- Biblioteca personal.
- Biblioteca de grupo.
- Colección o carpeta.
- Búsqueda guardada.
- Resultados filtrados mediante búsquedas o etiquetas.

Incluye todas las referencias de la lista actual, incluso
las que quedan fuera de la pantalla.

No requiere seleccionar individualmente las referencias.

## FUNCIONALIDADES

- Recupera el DOI del campo DOI.
- Busca también en Extra si el campo DOI está vacío.
- Comprueba el campo URL si apunta a doi.org.
- Elimina los prefijos DOI: y https://doi.org/.
- Comprueba el formato del DOI.
- Elimina DOI repetidos.
- Conserva el orden de las referencias.
- Omite notas, adjuntos y referencias eliminadas.
- Genera una lista con un DOI por línea.
- Permite copiar automáticamente al portapapeles.

## CONFIGURACIÓN

const EJECUTAR = false;

false = SIMULACIÓN
Muestra los DOI encontrados y las estadísticas.
No modifica el portapapeles.

true = EJECUCIÓN
Copia los DOI encontrados al portapapeles y
muestra el informe de resultados.

## INSTRUCCIONES DE USO

1. Seleccionar la carpeta, búsqueda o biblioteca.
2. Aplicar los filtros deseados.
3. Abrir Tools > Developer > Run JavaScript.
4. Pegar el script completo.
5. Activar Run as async function.
6. Ejecutar con EJECUTAR = false.
7. Revisar los resultados.
8. Cambiar EJECUTAR a true.
9. Ejecutar nuevamente.

## IMPORTACIÓN MEDIANTE LA VARITA MÁGICA

1. Seleccionar la biblioteca donde se desea importar.
2. Pulsar Add Item by Identifier.
3. Pegar los DOI mediante Ctrl+V.
4. Pulsar Enter.
5. Esperar a que termine la importación.
6. Revisar Duplicate Items y fusionar los duplicados.

## INFORME DE RESULTADOS

- Número de DOI únicos.
- Número de DOI repetidos.
- Número de referencias sin DOI válido.
- Lista completa de DOI recuperados.

## SEGURIDAD

El script no modifica referencias, campos, etiquetas,
colecciones, notas ni archivos adjuntos.

No realiza consultas a Internet.

Si no encuentra DOI, conserva el contenido anterior
del portapapeles.

## LIMITACIONES

- Comprueba el formato del DOI, pero no verifica
  que esté registrado o que pueda resolverse.
- Extrae DOI de cualquier tipo de referencia
  bibliográfica presente en la vista.
- No filtra automáticamente los artículos sin abstract.
- La reimportación puede generar duplicados.
- Los duplicados deben resolverse dentro de
  la misma biblioteca.

## CASOS DE USO

- Reimportar artículos sin abstract.
- Completar metadatos mediante la varita mágica.
- Exportar listas de DOI.
- Comparar conjuntos de referencias.
- Preparar consultas bibliográficas externas.

## HISTORIAL DE VERSIONES

v1.0
- Extracción de DOI de la vista actual.
- Eliminación de DOI repetidos.
- Copia automática al portapapeles.

v1.1
- Incorporación de EJECUTAR = true/false.
- Modo simulación sin modificar el portapapeles.
