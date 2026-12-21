const EJECUTAR = false; // false = vista previa | true = copiar los DOI

// Zotero · Copiar los DOI de toda la lista central filtrada · v1.1
// Tools > Developer > Run JavaScript > Run as async function

if (typeof EJECUTAR !== "boolean") return "Escribe false o true sin comillas.";

const vista = Zotero.getActiveZoteroPane()?.itemsView;

if (!vista?.getSortedItems) return "Abre la lista de referencias de Zotero.";

const filas = await vista.getSortedItems();
const unicos = new Map();
const prefijo = /^https?:\/\/(?:dx\.)?doi\.org\//i;

let fichas = 0, conDOI = 0;

for (const item of filas) {

    if (!item?.isRegularItem?.() || item.deleted) continue;

    fichas++;

    let d = String(item.getField("DOI") || "").trim();

    if (!d) {
        const extra = String(item.getField("extra") || "");
        d = extra.match(/^\s*DOI\s*:\s*(\S+)\s*$/im)?.[1] || "";
    }

    if (!d) {
        const url = String(item.getField("url") || "").trim();
        if (prefijo.test(url)) d = url;
    }

    d = d.replace(/^doi\s*:\s*/i, "");

    if (prefijo.test(d)) {
        d = d.replace(prefijo, "").split(/[?#]/)[0];
        try { d = decodeURIComponent(d); } catch (_) {}
    }

    if (!/^10\.\d{4,9}(?:\.\d+)*\/[^\s"]+$/.test(d)) continue;

    conDOI++;

    const clave = d.toLowerCase();

    if (!unicos.has(clave)) unicos.set(clave, d);
}

if (!unicos.size) {
    return "Sin DOI válidos en " + fichas + " fichas. El portapapeles sigue igual.";
}

const lista = [...unicos.values()].join("\n");

const detalle = " · Repetidos: " + (conDOI - unicos.size) +
    " · Sin DOI válido: " + (fichas - conDOI) + "\n\n" + lista;

if (EJECUTAR !== true) {

    return "VISTA PREVIA · Portapapeles intacto.\n" +
        "Para copiar, cambia EJECUTAR a true y pulsa Run con la misma vista.\n\n" +
        "DOI únicos: " + unicos.size + detalle;
}

try {

    await Zotero.Utilities.Internal.copyTextToClipboard(lista);

} catch (_) {

    return "Copia manualmente las líneas siguientes.\n\n" + lista;
}

return "DOI copiados: " + unicos.size + detalle;
