# zotero-scripts
Colección de scripts JavaScript para automatizar tareas y facilitar la gestión de referencias bibliográficas en Zotero.

Estas herramientas han sido desarrolladas para mi propio flujo de trabajo y se comparten por si pueden resultar útiles a otros usuarios de Zotero.

## Catálogo de scripts disponibles

| Script | Descripción | Versión publicada |
| --- | --- | --- |
| [Comparar grupo con biblioteca personal](comparar-grupo-con-biblioteca-personal/README.md) | Comparar referencias de una biblioteca de grupo con las de la biblioteca personal. | 1.5 |
| [Extraer DOI de la vista actual](extraer-doi-vista-actual/README.md) | Extraer los DOI de las referencias de la vista actual de Zotero. | — |
| [Recuperar abstracts mediante DOI](recuperar-abstracts-mediante-doi/README.md) | Recuperar los resúmenes (abstracts) de referencias a partir de sus DOI. | — |

Cada script dispone de una carpeta propia con el código fuente (`script.js`) y su documentación específica (`README.md`), donde se describen su funcionamiento, requisitos, parámetros, instrucciones de uso y, en su caso, historial de cambios.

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
