# zotero-scripts
Colección de scripts JavaScript y herramientas HTML para automatizar tareas y facilitar la gestión de referencias bibliográficas en Zotero y documentos Word con citas.
Estas herramientas han sido desarrolladas para mi propio flujo de trabajo y se comparten por si pueden resultar útiles a otros usuarios de Zotero.

## Catálogo de scripts disponibles

| Script | Descripción | Versión | Código fuente |
| --- | --- | --- | --- |
| [Comparar grupo con biblioteca personal](comparar-bibliotecas/) | Comparar referencias de una biblioteca de grupo con la biblioteca personal. | 1.5 | [JavaScript](comparar-bibliotecas/comparar-grupo-con-biblioteca-personal.js) |
| [Extraer DOI de la vista actual](extraer-doi/) | Extraer los DOI de las referencias de la vista actual de Zotero. | — | [JavaScript](extraer-doi/extraer-doi-de-la-vista-actual.js) |
| [Recuperar abstracts mediante DOI](recuperar-abstracts/) | Recuperar los resúmenes de referencias a partir de sus DOI. | — | [JavaScript](recuperar-abstracts/recuperar-abstracts-mediante-doi.js) |
| [Zotero-DOCX](./texto-plano-a-zotero-code) | Enlazar citas en texto plano con Zotero y traducir documentos Word conservando las citas activas y el formato. | 3.1 | [HTML](./texto-plano-a-zotero-code/Zotero-DOCX.html) |

Cada script dispone de una carpeta propia que contiene su código fuente (`.js`) y su documentación específica (`README.md`).

## Cómo utilizar los scripts

No es necesario instalar los scripts como complementos de Zotero.

1. Abrir la carpeta del script y leer su documentación.
2. Abrir el archivo `script.js` y copiar el código fuente completo.
3. En Zotero de escritorio, preparar las referencias o la colección de destino según las instrucciones del script.
4. Abrir **Herramientas → Desarrollador → Ejecutar JavaScript** (*Tools → Developer → Run JavaScript*).
5. Pegar el código y ejecutarlo siguiendo las indicaciones del README correspondiente.
6. Comprobar el resultado.

Para más información sobre la ejecución de JavaScript en Zotero, consultar la [documentación oficial de la API JavaScript](https://www.zotero.org/support/dev/client_coding/javascript_api).

## Precauciones

Algunos scripts pueden modificar los datos de la biblioteca. Revisar siempre la documentación y el ámbito de actuación antes de ejecutarlos. Se recomienda probarlos primero con un conjunto reducido de referencias y disponer de una copia de seguridad antes de realizar modificaciones masivas.

La compatibilidad con distintas versiones de Zotero dependerá de cada script.

## Versiones y mantenimiento

El repositorio contiene las versiones que considero listas para compartir después de probarlas en mi entorno de trabajo. Las actualizaciones, cuando las haya, se documentarán en la carpeta del script correspondiente. Las versiones anteriores podrán consultarse en el historial del repositorio.

No es un proyecto de desarrollo colaborativo ni existe un compromiso de mantenimiento, actualización o soporte técnico. Los scripts se proporcionan tal cual.

## Autor

J. A. Marin-García

2026
