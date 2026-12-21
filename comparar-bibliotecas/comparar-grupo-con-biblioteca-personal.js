"JS - Comparar grupo con biblioteca personal v1.5";

const aplicar = false;

const personalID = Zotero.Libraries.userLibraryID;
const grupoID = Zotero.getActiveZoteroPane().getSelectedLibraryID();
const grupo = Zotero.Libraries.get(grupoID);

if (!grupo || grupo.libraryType !== "group") return "Selecciona la biblioteca del grupo.";
if (aplicar && !grupo.editable) return "No tienes permisos de edición en el grupo.";

const ch = String.fromCharCode;
const salto = ch(10);
const barra = ch(92);
const espacios = new RegExp(barra + "s+", "g");
const letras = new RegExp(barra + "p{L}|" + barra + "p{N}", "gu");
const invisibles = new RegExp(barra + "p{Cf}", "gu");
const esAno = new RegExp("^" + barra + "d{4}$");
const limpiar = x => String(x || "").replace(invisibles, "").replace(espacios, " ").trim();
const normalizar = x => (limpiar(x).toLowerCase().normalize("NFD").match(letras) || Array()).join("");
const campo = (i, f) => limpiar(i.getField(f, false, true));
const tag = x => "!" + x.replace(espacios, ch(95));

const etiquetas = Array(
    "YA EN MI BIBLIOTECA",
    "IMPORTAR PDF MYLIBRARY A GRUPO",
    "IMPORTAR PDF GRUPO A MYLIBRARY",
    "REVISAR COINCIDENCIA",
    "IMPORTAR REFERENCIA GRUPO A MYLIBRARY"
).map(tag);

const tagInterno = tag("REVISAR DUPLICADO INTERNO GRUPO");

const antiguas = Array(
    "pdf solo en mylibrary",
    "pdf solo en grupo",
    "PENDIENTE DE IMPORTAR"
).map(tag);

const gestionadas = new Set(etiquetas.concat(tagInterno, antiguas));

const prefijos = Array("doi:");

for (const protocolo of Array("http:", "https:")) {
    const base = protocolo + "/".repeat(2);
    const host = "doi" + ".org/";
    prefijos.push(base + host, base + "dx." + host);
}

function doi(i) {
    let d = campo(i, "DOI").toLowerCase();
    const p = prefijos.find(x => d.startsWith(x));
    if (p) d = d.slice(p.length).trim();
    return d.startsWith("10.") && d.includes("/") ? d : "";
}

function titulo(i) {
    let t = campo(i, "title");

    if (t.includes(ch(60)) || t.includes("&")) {
        t = new DOMParser().parseFromString(t, "text/html").body.textContent;
    }

    return limpiar(t);
}

const autorID = Zotero.CreatorTypes.getID("author");

function datos(i) {
    const t = titulo(i);
    const y = campo(i, "year");
    const a = i.getCreators().filter(c => c.creatorTypeID === autorID);

    const nombres = a.map(c =>
        normalizar(c.lastName || c.name) + ":" +
        normalizar(c.firstName)
    );

    const autores = nombres.length &&
        a.every(c => normalizar(c.lastName || c.name))
        ? nombres.join("|") : "";

    const autor = limpiar(i.getField("firstCreator")) || "Sin autor";

    const pub = campo(i, "publicationTitle") ||
        campo(i, "bookTitle") ||
        campo(i, "publisher");

    return {
        i,
        t: normalizar(t),
        y: esAno.test(y) && y !== "0000" ? y : "",
        a: autores,
        nombres: a.map(c =>
            limpiar(c.lastName || c.name) +
            (c.firstName ? ", " + limpiar(c.firstName) : "")
        ).join(" | "),
        d: doi(i),
        tipo: Zotero.ItemTypes.getName(i.itemTypeID),
        ref: autor +
            " (" + (y && y !== "0000" ? y : "s.f.") + "). " +
            (t || "Sin título") +
            (pub ? ". " + pub : "") + "."
    };
}

function porMetadatos(a, b) {
    return Boolean(
        a.t && a.y && a.a &&
        a.t === b.t &&
        a.y === b.y &&
        a.a === b.a
    );
}

function equivalencia(a, b) {
    if (a.d && a.d === b.d) return "DOI idéntico";

    if (
        porMetadatos(a, b) &&
        (
            !a.d || !b.d ||
            (a.tipo === "book" && b.tipo === "book")
        )
    ) {
        return "Autor, año y título idénticos";
    }

    return "";
}

function rationale(a, b) {
    const m = Array("Mismo título normalizado");

    if (!a.a || !b.a) {
        m.push("faltan autores");
    } else if (a.a !== b.a) {
        m.push("autores diferentes (" + a.nombres + " / " + b.nombres + ")");
    }

    if (!a.y || !b.y) {
        m.push("falta el año");
    } else if (a.y !== b.y) {
        m.push("años diferentes (" + a.y + " / " + b.y + ")");
    }

    if (a.d && b.d && a.d !== b.d) {
        m.push("DOI diferentes (" + a.d + " / " + b.d + ")");
    } else if (!a.d || !b.d) {
        m.push("falta DOI común");
    }

    return m.join(", ") + ". Revisar manualmente.";
}

async function obtener(id) {
    const items = await Zotero.Items.getAll(id, true);
    return items.filter(i => i.isRegularItem() && !i.deleted).map(datos);
}

function indexar(lista) {
    const doi = new Map(), titulo = new Map(), id = new Map();

    function agregar(m, k, r) {
        if (!k) return;
        if (!m.has(k)) m.set(k, Array());
        m.get(k).push(r);
    }

    for (const r of lista) {
        agregar(doi, r.d, r);
        agregar(titulo, r.t, r);
        id.set(r.i.id, r);
    }

    return {doi, titulo, id};
}

function candidatos(r, idx) {
    const encontrados = new Set(idx.doi.get(r.d) || Array());

    for (const c of idx.titulo.get(r.t) || Array()) {
        encontrados.add(c);
    }

    return encontrados;
}

const cachePDF = new Map();

async function tienePDF(r) {
    const i = r.i;

    if (cachePDF.has(i.id)) return cachePDF.get(i.id);

    for (const id of i.getAttachments(false)) {
        const a = await Zotero.Items.getAsync(id);

        if (a && !a.deleted && a.isPDFAttachment() && a.isFileAttachment()) {
            cachePDF.set(i.id, true);
            return true;
        }
    }

    cachePDF.set(i.id, false);
    return false;
}

const personales = await obtener(personalID);
const compartidos = await obtener(grupoID);

const idxPersonal = indexar(personales);
const idxGrupo = indexar(compartidos);

const listas = etiquetas.map(() => Array());
const marcasInternas = new Set();
const paresInternos = Array();

let grupoConPDF = 0, ambas = 0, ninguna = 0;
let pendientesConPDF = 0, revisarConPDF = 0;
let porDOI = 0, porVinculo = 0, porAutorAnoTitulo = 0;

for (const r of compartidos) {
    r.pdf = await tienePDF(r);
    if (r.pdf) grupoConPDF += 1;
}

for (const r of compartidos) {

    const posibles = candidatos(r, idxPersonal);

    const v = await r.i.getLinkedItem(personalID, true);
    const vinculada = v ? idxPersonal.id.get(v.id) : null;

    if (vinculada) posibles.add(vinculada);

    const confirmadas = Array();
    const dudas = Array();

    for (const p of posibles) {
        const e = p === vinculada
            ? "Vínculo interno"
            : equivalencia(r, p);

        if (e) confirmadas.push({p, e});
        else dudas.push(p);
    }

    r.confirmadas = confirmadas;
    r.dudas = dudas;

    let c = 4;

    if (confirmadas.length) {

        if (vinculada) {
            porVinculo += 1;
        } else if (confirmadas.some(x => x.e === "DOI idéntico")) {
            porDOI += 1;
        } else {
            porAutorAnoTitulo += 1;
        }

        let personalPDF = false;

        for (const x of confirmadas) {
            if (await tienePDF(x.p)) {
                personalPDF = true;
                break;
            }
        }

        if (personalPDF && !r.pdf) {

            c = 1;

        } else if (!personalPDF && r.pdf) {

            c = 2;

        } else {

            c = 0;

            if (r.pdf) ambas += 1;
            else ninguna += 1;
        }

    } else if (dudas.length || !r.t) {

        c = 3;

        if (r.pdf) revisarConPDF += 1;

    } else if (r.pdf) {

        pendientesConPDF += 1;
    }

    r.c = c;
    listas.at(c).push(r);
}

for (const r of compartidos) {

    for (const p of candidatos(r, idxGrupo)) {

        if (r.i.id >= p.i.id) continue;

        const motivo = equivalencia(r, p);

        marcasInternas.add(r.i.id);
        marcasInternas.add(p.i.id);

        paresInternos.push({r, p, motivo});
    }
}

const n = c => listas.at(c).length;
const total = n(0) + n(1) + n(2);
const raya = "=".repeat(65);
const punto = ch(42) + " ";

const informe = Array(
    raya,
    "ZOTERO - COMPARACION DE BIBLIOTECAS v1.5",
    aplicar ? "COMMIT" : "SIMULACION",
    "Grupo: " + grupo.name,
    "Fecha: " + new Date().toLocaleString("es-ES"),
    raya,
    "",
    "Biblioteca personal: " + personales.length,
    "Biblioteca del grupo: " + compartidos.length,
    "",
    "PDF EN TODO EL GRUPO",
    "Con PDF: " + grupoConPDF,
    "Sin PDF: " + (compartidos.length - grupoConPDF),
    "",
    "DUPLICADOS BIBLIOGRAFICOS CONFIRMADOS: " + total,
    "Por vínculo interno: " + porVinculo,
    "Por DOI: " + porDOI,
    "Por autor, año y título: " + porAutorAnoTitulo,
    "",
    "PDF SOLO ENTRE DUPLICADOS CONFIRMADOS",
    "En ambas bibliotecas: " + ambas,
    "En ninguna biblioteca: " + ninguna,
    "Solo en Mi biblioteca - copiar PDF al grupo: " + n(1),
    "Solo en el grupo - copiar PDF a Mi biblioteca: " + n(2),
    "",
    "COINCIDENCIAS DUDOSAS: " + n(3),
    "Con PDF en grupo: " + revisarConPDF,
    "Sin PDF en grupo: " + (n(3) - revisarConPDF),
    "",
    "REFERENCIAS NUEVAS CANDIDATAS GRUPO A MYLIBRARY: " + n(4),
    "Con PDF en grupo: " + pendientesConPDF,
    "Sin PDF en grupo: " + (n(4) - pendientesConPDF),
    "",
    "RESUMEN DE ACCIONES Y ETIQUETAS"
);

for (const c of listas.keys()) {
    informe.push(etiquetas.at(c) + ": " + n(c));
}

informe.push(
    tagInterno + ": " +
    marcasInternas.size +
    " referencias (etiqueta adicional)"
);

informe.push(
    "Pendientes con posible duplicado interno: " +
    listas.at(4).filter(r => marcasInternas.has(r.i.id)).length
);

informe.push(
    "Revisar los duplicados internos antes de importar o copiar en bloque."
);

for (const c of listas.keys()) {

    const lista = listas.at(c);

    lista.sort((a, b) =>
        a.ref.localeCompare(b.ref, "es", {sensitivity: "base"})
    );

    informe.push(
        "",
        raya,
        etiquetas.at(c) + " (" + n(c) + ")",
        raya
    );

    if (!lista.length) informe.push("Sin referencias.");

    for (const r of lista) {

        informe.push(punto + r.ref);

        if (c === 3) {

            if (!r.t) {
                informe.push(
                    "    Motivo: título ausente. No se puede comparar automáticamente."
                );
            }

            for (const p of r.dudas) {

                informe.push(
                    "    Coincide con: " + p.ref
                );

                informe.push(
                    "    Motivo: " + rationale(r, p)
                );
            }

            informe.push("");
        }
    }
}

informe.push(
    "",
    raya,
    "DUPLICADOS INTERNOS DEL GRUPO",
    raya
);

informe.push(
    "Confirmados: " +
    paresInternos.filter(x => x.motivo).length +
    " pares."
);

informe.push(
    "Dudosos: " +
    paresInternos.filter(x => !x.motivo).length +
    " pares."
);

informe.push(
    "Referencias implicadas: " + marcasInternas.size
);

informe.push(
    "Revisa estas parejas y elige una sola referencia para importar cuando sean equivalentes."
);

function identificar(r) {
    return r.ref +
        " (clave " + r.i.key + ", " +
        (r.pdf ? "con PDF" : "sin PDF") + ")";
}

paresInternos.sort((a, b) =>
    a.r.ref.localeCompare(b.r.ref, "es")
);

for (const x of paresInternos) {

    informe.push("", punto + identificar(x.r));

    informe.push(
        "    Coincide con: " + identificar(x.p)
    );

    informe.push(
        "    " + (
            x.motivo
                ? "Confirmado: " + x.motivo
                : "Revisar: " + rationale(x.r, x.p)
        )
    );
}

let modificados = 0, migradas = 0;

if (aplicar) {

    for (const r of compartidos) {

        const deseadas = new Set(
            Array(etiquetas.at(r.c))
        );

        if (marcasInternas.has(r.i.id)) {
            deseadas.add(tagInterno);
        }

        const actuales = new Set(
            r.i.getTags()
                .map(t => t.tag)
                .filter(t => gestionadas.has(t))
        );

        if (
            actuales.size === deseadas.size &&
            Array.from(deseadas).every(t => actuales.has(t))
        ) continue;

        if (antiguas.some(t => actuales.has(t))) {
            migradas += 1;
        }

        for (const t of actuales) {
            if (!deseadas.has(t)) r.i.removeTag(t);
        }

        for (const t of deseadas) {
            if (!actuales.has(t)) r.i.addTag(t);
        }

        await r.i.saveTx();
        modificados += 1;
    }
}

informe.push(
    "",
    raya,
    aplicar ? "COMMIT FINALIZADO" : "SIMULACION FINALIZADA"
);

informe.push("Referencias modificadas: " + modificados);
informe.push("Referencias con etiquetas v1.4 migradas: " + migradas, raya);

return informe.join(salto);
