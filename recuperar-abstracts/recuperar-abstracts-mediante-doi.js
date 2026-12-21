const EJECUTAR = false; // false = solo consultar | true = permitir guardar los elegidos

// Zotero 10 · Recuperar resúmenes por DOI · v1.2
// Selecciona en la izquierda una colección, búsqueda guardada o biblioteca.
// Pega todo en Tools > Developer > Run JavaScript y activa Run as async function.
// Una vista previa no modifica la biblioteca. Solo se puede guardar abstractNote.
// Cierra la vista previa, cambia false a true y pulsa Run con el mismo origen.
// Si las referencias coinciden, se reutilizan los textos de la última prueba.

if (typeof EJECUTAR !== "boolean") return "Escribe false o true sin comillas.";

const panelZ = Zotero.getActiveZoteroPane();

const filasArbol = () => panelZ.getCollectionTreeRows?.() || panelZ.itemsView?.collectionTreeRows || [];
const origenes = filasArbol();
const avisoOrigen = "Selecciona una sola carpeta, búsqueda guardada o biblioteca de grupo o personal en el panel izquierdo.";

if (origenes.length !== 1) return avisoOrigen;

const origen = origenes[0];
const ref = origen.ref;
const tipoOrigen = origen.type;

const nombres = {
    collection: "Carpeta",
    search: "Búsqueda",
    group: "Grupo",
    library: "Biblioteca"
};

if (!Object.hasOwn(nombres, tipoOrigen) || !ref) return avisoOrigen;

const bibliotecaID = ref.libraryID || panelZ.getSelectedLibraryIDs?.()[0];
const biblioteca = bibliotecaID && Zotero.Libraries.get(bibliotecaID);

if (!biblioteca || !["group", "user"].includes(biblioteca.libraryType)) return avisoOrigen;

const nombreOrigen = nombres[tipoOrigen] + " · " + (ref.name || biblioteca.name);

const origenActual = () => {
    const rows = filasArbol();
    return rows.length === 1 && rows[0].type === tipoOrigen && rows[0].id === origen.id &&
        (rows[0].ref.libraryID || panelZ.getSelectedLibraryIDs?.()[0]) === bibliotecaID;
};

// ===================================================
// OBTENER REFERENCIAS DEL ORIGEN SELECCIONADO
// ===================================================

async function obtenerOrigen() {

    let lista;

    if (tipoOrigen === "collection") {

        lista = ref.getChildItems();

    } else if (tipoOrigen === "search") {

        const ids = await ref.search();
        lista = ids.length ? await Zotero.Items.getAsync(ids) : [];

    } else {

        lista = await Zotero.Items.getAll(bibliotecaID, true, false);
    }

    const mapa = new Map();

    for (const i of lista) {

        if (i && i.libraryID === bibliotecaID && !i.deleted && i.isRegularItem()) {
            mapa.set(i.id, i);
        }
    }

    return mapa;
}

const tipo = Zotero.ItemTypes.getID("journalArticle");
const texto = x => String(x || "").trim();
const campo = (item, nombre) => texto(item.getField(nombre));

const articulo = item =>
    item && !item.deleted && item.isRegularItem() && item.itemTypeID === tipo;

const doiNormalizado = v => texto(v)
    .replace(/^doi\s*:\s*/i, "")
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")
    .trim().toLowerCase();

const doiValido = d => /^10\.\d{4,9}(?:\.\d+)*\/[^\s"]+$/i.test(d);

const nombreBiblioteca = id =>
    Zotero.Libraries.get(id)?.name || "Biblioteca " + id;

const editable = item => !!Zotero.Libraries.get(item.libraryID)?.editable &&
    (typeof item.isEditable !== "function" || item.isEditable());

const motivoError = e =>
    texto(e?.message || e).replace(/\s+/g, " ").slice(0, 180);

const pausa = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

const cantidad = (n, singular, plural) =>
    n + " " + (n === 1 ? singular : plural);

const unicos = await obtenerOrigen();

if (!origenActual()) return "Ha cambiado la selección. Ejecuta de nuevo el script.";

if (!unicos.size) {
    return nombreOrigen + "\nNo hay referencias bibliográficas en este origen.";
}

// ===================================================
// DETECTAR FILTROS DE LA VISTA CENTRAL
// ===================================================

let visibles = null;

try {

    const mostrados = await panelZ.itemsView?.getSortedItems?.();

    if (Array.isArray(mostrados)) {

        const ids = new Set(
            mostrados.map(i => typeof i === "object" ? i?.id : i)
        );

        visibles = ids;
    }

} catch (_) {}

let soloVista = false;
let pendientes = [];

const omitidos = [];

// ===================================================
// IDENTIFICAR ARTÍCULOS SIN ABSTRACT
// ===================================================

for (const item of unicos.values()) {

    const titulo = campo(item, "title") || "Sin título";
    let motivo = "";

    const doi = articulo(item)
        ? doiNormalizado(campo(item, "DOI"))
        : "";

    if (!articulo(item)) motivo = "No es un artículo de revista activo";
    else if (campo(item, "abstractNote")) motivo = "Ya tiene resumen";
    else if (!doi) motivo = "Sin DOI";
    else if (!doiValido(doi)) motivo = "Revisa el formato del DOI";

    if (motivo) {

        omitidos.push(motivo + " · " + titulo);
        continue;
    }

    pendientes.push({
        id: item.id,
        key: item.key,
        biblioteca: item.libraryID,
        titulo,
        doi,
        autor: campo(item, "firstCreator"),
        anio: campo(item, "year"),
        puedeGuardar: editable(item)
    });
}

if (!pendientes.length) {

    return [
        nombreOrigen,
        "Ningún artículo de este origen tiene a la vez un DOI válido y el campo Abstract vacío.",
        "Cambios realizados: 0",
        "",
        ...omitidos
    ].join("\n");
}

// ===================================================
// CONVERTIR LOS ABSTRACTS A TEXTO PLANO
// ===================================================

function plano(valor) {

    let s = texto(valor);
    if (!s) return "";

    s = s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
        .replace(/<(?:jats:)?(?:title|h[1-6])\b[^>]*>/gi, "\n\n")
        .replace(/<\/(?:jats:)?(?:title|h[1-6])\s*>/gi, "\n")
        .replace(/<(?:jats:)?br\b[^>]*>|<\/(?:jats:)?(?:p|sec|div|li|abstract)\s*>/gi, "\n\n")
        .replace(/<\/?[a-zA-Z][\w:.-]*(?:\s+[^<>]*?)?\/?>/g, "");

    if (/&(?:#\d+|#x[\da-f]+|[a-z]+);/i.test(s)) {

        s = s.replace(
            /&(?:#\d+|#x[\da-f]+|[a-z]+);/gi,
            ent => {
                try {
                    return Zotero.Utilities.unescapeHTML(ent);
                } catch (_) {
                    return ent;
                }
            }
        );
    }

    return s.replace(/\r\n?/g, "\n")
        .replace(/[ \t\u00a0]+/g, " ")
        .replace(/ *\n */g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function propuesta(d, resumen, titulo, fuente) {

    const contenido = plano(resumen);

    if (!contenido ||
        /^(?:(?:no (?:abstract|summary)(?: is)?(?: available| provided)?)|n\/?a|none|null|sin resumen|resumen no disponible|[-–—]+)\.?$/i.test(contenido)) {

        return null;
    }

    return {
        doi: d,
        resumen: contenido,
        tituloFuente: plano(titulo),
        fuente
    };
}

// ===================================================
// TRADUCTORES DE ZOTERO
// ===================================================

async function traducir(tr, d, web) {

    const traductores = await tr.getTranslators();

    if (!traductores?.length) throw new Error("Sin traductor compatible");

    if (web) {

        const elegido = traductores.find(t => t.itemType !== "multiple");

        if (!elegido) throw new Error("La página contiene varias referencias");

        tr.setHandler(
            "select",
            (obj, opciones, contestar) => contestar(false)
        );

        tr.setTranslator(elegido);

    } else {

        tr.setTranslator(traductores);
    }

    const filas = await tr.translate({
        libraryID: false,
        saveAttachments: false
    });

    if (!filas?.length) throw new Error("Sin resultado");

    let coincide = false;

    for (const f of filas) {

        if (doiNormalizado(f.DOI || f.doi) !== d) continue;

        coincide = true;

        const fuente = texto(f.libraryCatalog);

        const p = propuesta(
            d,
            f.abstractNote,
            f.title,
            (web ? "Web del DOI" : "Zotero por DOI") +
            (fuente ? " · " + fuente : "")
        );

        if (p) return p;
    }

    throw new Error(
        coincide
            ? "El registro no incluye resumen"
            : "DOI devuelto distinto o ausente"
    );
}

// ===================================================
// DETECCIÓN DE VERIFICACIONES ANTIBOTS
// ===================================================

let pausaOpenAlex = false;

const rutaDOI = d =>
    d.split("/").map(encodeURIComponent).join("/");

const esVerificacion = s =>
    /^(just a moment|checking your browser|verifying (?:you|your)|verify (?:that )?you are human|are you a robot|security (?:check|verification)|please verify you are a human|un momento|verifica que eres humano|verificando (?:que eres|su navegador)|captcha)\b/i.test(texto(s));

// ===================================================
// CONSULTAR OPENALEX
// ===================================================

async function consultarOpenAlex(d) {

    if (pausaOpenAlex) {

        throw new Error("Servicio en pausa por límite de acceso");
    }

    const url = "https://api.openalex.org/works/https://doi.org/" +
        rutaDOI(d) + "?select=doi,title,abstract_inverted_index";

    const r = await Zotero.HTTP.request("GET", url, {
        responseType: "json",
        timeout: 12000,
        successCodes: false,
        errorDelayMax: 0
    });

    if ([401, 403, 429].includes(r.status)) pausaOpenAlex = true;

    if (r.status !== 200) throw new Error("HTTP " + r.status);

    const obra = r.response;

    if (doiNormalizado(obra?.doi) !== d) {

        throw new Error("DOI distinto o ausente");
    }

    const palabras = [];
    let total = 0;

    // Reconstruir el abstract a partir del índice invertido.

    for (const [palabra, posiciones] of Object.entries(
        obra.abstract_inverted_index || {}
    )) {

        if (!Array.isArray(posiciones)) {

            throw new Error("Índice inválido");
        }

        for (const i of posiciones) {

            if (!Number.isInteger(i) ||
                i < 0 ||
                i > 50000 ||
                i in palabras) {

                throw new Error("Posiciones inválidas en el resumen");
            }

            palabras[i] = palabra;
            total++;
        }
    }

    if (!total) throw new Error("Sin resumen");

    if (total !== palabras.length) throw new Error("Resumen incompleto");

    const p = propuesta(
        d,
        palabras.join(" "),
        obra.title,
        "OpenAlex"
    );

    if (!p || esVerificacion(p.resumen)) {

        throw new Error("Resumen no válido");
    }

    return p;
}

// ===================================================
// PRIMER INTENTO: ZOTERO
// SEGUNDO INTENTO: OPENALEX
// ===================================================

async function consultarZotero(d) {

    let reloj;

    try {

        const tr = new Zotero.Translate.Search();

        tr.setIdentifier({ DOI: d });

        const p = await Promise.race([

            traducir(tr, d, false),

            new Promise((_, fallo) => {

                reloj = setTimeout(
                    () => fallo(new Error("Tiempo agotado")),
                    25000
                );
            })
        ]);

        if (esVerificacion(p.resumen)) {

            throw new Error("Verificación pendiente");
        }

        return p;

    } catch (e) {

        if (cerrado || detener) throw e;

        try {

            return await consultarOpenAlex(d);

        } catch (err) {

            throw new Error(
                motivoError(e).slice(0, 80) +
                " / OpenAlex · " +
                motivoError(err)
            );
        }

    } finally {

        clearTimeout(reloj);
    }
}

// ===================================================
// TERCER INTENTO: WEB DE LA EDITORIAL
// ===================================================

async function consultarWeb(d) {

    const url = "https://doi.org/" + rutaDOI(d);

    const r = await Zotero.HTTP.request("GET", url, {
        responseType: "document",
        timeout: 15000,
        successCodes: false,
        errorDelayMax: 0
    });

    const pagina = r.response;
    const aviso = pagina?.querySelector?.("h1")?.textContent;

    // Detectar páginas de verificación antibots.

    if (
        r.getResponseHeader?.("cf-mitigated") === "challenge" ||
        esVerificacion(pagina?.title) ||
        esVerificacion(aviso) ||
        pagina?.querySelector?.(
            "#challenge-form, #challenge-running, #cf-challenge-running"
        )
    ) {

        throw new Error("Verificación manual pendiente · " + url);
    }

    if (r.status === 429) {

        throw new Error("Límite de consultas · " + url);
    }

    if (r.status !== 200) {

        throw new Error("HTTP " + r.status + " · " + url);
    }

    if (!pagina || !/^https?:\/\//i.test(r.responseURL || "")) {

        throw new Error("No se obtuvo una página de artículo");
    }

    const tr = new Zotero.Translate.Web();

    tr.setDocument(
        Zotero.HTTP.wrapDocument(pagina, r.responseURL)
    );

    const p = await traducir(tr, d, true);

    if (esVerificacion(p.resumen)) {

        throw new Error("Verificación manual pendiente · " + url);
    }

    return p;
}

// ===================================================
// GUARDADO INDIVIDUAL
// BLOQUEADO CUANDO EJECUTAR ES FALSE
// ===================================================

async function guardarUna(fila) {

    if (EJECUTAR !== true) {

        return "Vista previa. Escritura desactivada.";
    }

    let item;
    let anterior;
    let iniciado = false;

    try {

        item = await Zotero.Items.getAsync(fila.id);

        if (!articulo(item) ||
            item.libraryID !== fila.biblioteca ||
            item.key !== fila.key) {

            return "La referencia ya no está disponible";
        }

        if (!editable(item)) {

            return "Sin permiso de edición";
        }

        if (campo(item, "abstractNote")) {

            return "El resumen ya se completó";
        }

        if (doiNormalizado(campo(item, "DOI")) !== fila.doi ||
            fila.datos.doi !== fila.doi ||
            (campo(item, "title") || "Sin título") !== fila.titulo) {

            return "Cambió el DOI o el título";
        }

        if (typeof item.hasChanged === "function" &&
            item.hasChanged()) {

            return "Hay cambios pendientes en la ficha";
        }

        anterior = item.getField("abstractNote") || "";
        iniciado = true;

        item.setField(
            "abstractNote",
            fila.datos.resumen
        );

        const ok = await item.saveTx({
            undoAction: "undo-action-edit-metadata",
            undoActionArgs: { count: 1 }
        });

        if (ok === false) {

            throw new Error("Zotero no confirmó el guardado");
        }

        return "";

    } catch (e) {

        try {

            if (iniciado &&
                item.getField("abstractNote") === fila.datos.resumen) {

                item.setField("abstractNote", anterior);
            }

        } catch (_) {}

        return "Error al guardar · " + motivoError(e);
    }
}

// ===================================================
// INTERFAZ GRÁFICA
// ===================================================

const principal = Zotero.getMainWindow();

let ventana = principal;

try {

    const ejecutor =
        Services.wm.getMostRecentWindow("zotero:run-js");

    if (ejecutor && !ejecutor.closed && ejecutor.document.body) {

        ventana = ejecutor;
    }

} catch (_) {}

const doc = ventana.document;

const idDialogo = "zotero-recuperar-abstracts-v1";

if (doc.getElementById(idDialogo)) {

    ventana.focus();

    return "Ya hay una revisión abierta. Termínala antes de iniciar otra.";
}

function crear(padre, tipoElemento, clase, valor) {

    const el = doc.createElementNS(
        "http://www.w3.org/1999/xhtml",
        tipoElemento
    );

    if (clase) el.className = clase;
    if (valor !== undefined) el.textContent = valor;
    if (padre) padre.appendChild(el);

    return el;
}

const dialogo = crear(null, "dialog");

dialogo.id = idDialogo;

dialogo.setAttribute("aria-label", "Recuperar resúmenes");

dialogo.style.cssText =
    "position:fixed;inset:0;margin:auto;padding:0;border:0;border-radius:12px;" +
    "width:min(920px,96vw);height:min(820px,94vh);max-width:96vw;max-height:94vh;" +
    "overflow:hidden;z-index:2147483647;box-shadow:0 12px 65px #0005;color-scheme:light dark;";

const caja = crear(dialogo, "div");

caja.style.cssText =
    "display:block;height:100%;width:100%;";

const raiz = caja.attachShadow({ mode: "open" });

crear(raiz, "style", "", [
    "* {box-sizing:border-box}",
    ".app{--bg:#f4f6f7;--card:#fff;--fg:#1f303e;--sub:#4c6372;--line:#d5dfe3;",
    "--accent:#07685e;--active:#e9f6f3;--warn:#923e1b;--btn:#09685e;",
    "height:100%;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);",
    "font:14px/1.48 system-ui,sans-serif;letter-spacing:normal;text-align:left;overflow-wrap:anywhere;}",
    "@media(prefers-color-scheme:dark){.app{--bg:#181e23;--card:#222b32;--fg:#f0f3f5;",
    "--sub:#b1c3cf;--line:#40515c;--accent:#77e1c9;--active:#173c39;--warn:#ffbf91;--btn:#116e64;}}",
    "header,footer,.barra{padding:14px 20px;background:var(--card);flex:none;}",
    "header,.barra{border-bottom:1px solid var(--line)}",
    "footer,.barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}",
    "footer{border-top:1px solid var(--line)}.barra{padding-block:8px;font-size:13px}",
    ".fase{color:var(--accent);font-weight:700;font-size:11px;letter-spacing:1.3px;text-transform:uppercase}",
    "h1{font-size:21px;line-height:1.2;margin:5px 0}main{overflow:auto;padding:16px 20px;flex:1;min-height:0}",
    "article,details{padding:15px 16px;margin:0 0 12px;border:1px solid var(--line);border-radius:8px;background:var(--card)}",
    "article.elegido{border-color:var(--accent);background:var(--active)}",
    "strong{font-size:15px;font-weight:650}p{margin:8px 0 0}label{display:flex;gap:10px;align-items:flex-start}",
    "button,summary,label,input{cursor:pointer}summary{font-weight:600}input{accent-color:var(--btn);width:17px;height:17px;flex:none;margin:2px 0 0}",
    "button{font:600 13px system-ui,sans-serif;border:1px solid var(--line);border-radius:6px;",
    "background:var(--card);color:var(--fg);padding:9px 14px;min-height:36px}",
    "button:hover{filter:brightness(.93)}button.accion{background:var(--btn);color:white;border-color:transparent}",
    "button:disabled,input:disabled{opacity:.52;cursor:default}button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}",
    ".dato{font-size:13px;color:var(--sub)}.aviso{color:var(--warn);font-weight:550;font-size:13px}",
    ".fuente{color:var(--accent);font-size:13px;font-weight:600}.resumen{white-space:pre-wrap;line-height:1.57;margin-top:12px}",
    ".registro{border-top:1px solid var(--line);padding-top:8px;font-size:13px}",
    "progress{width:100%;accent-color:var(--btn);height:12px;margin:16px 0 4px}",
    "@media(max-width:540px){main,header,footer,.barra{padding:9px 12px}article{padding:12px}h1{font-size:18px}button{padding:7px 10px}}"
].join(""));

const app = crear(raiz, "div", "app");
const cabecera = crear(app, "header");
const fase = crear(cabecera, "div", "fase");
const tituloPanel = crear(cabecera, "h1");
const estado = crear(cabecera, "div", "dato");

estado.setAttribute("aria-live", "polite");

const barra = crear(app, "div", "barra");
const cuerpo = crear(app, "main");
const pie = crear(app, "footer");

const encontrados = [];
const sinResultado = [];

const filtradas = visibles
    ? pendientes.filter(f => visibles.has(f.id))
    : pendientes;

let detener = false;
let guardando = false;
let cerrado = false;
let guardados = 0;

const incidencias = [];

let resolver;

const finalizado = new Promise(resolve => {
    resolver = resolve;
});

// ===================================================
// CONSERVAR RESULTADOS DE LA SIMULACIÓN
// ===================================================

const memoria = Symbol.for(
    "zotero.recuperarAbstracts.v1.2.ultimaPrueba"
);

let avisoPrueba = "";
let recuperada = false;

function firma(filas) {

    const grupo = filas
        .map(f => [f.id, f.key, f.doi, f.titulo])
        .sort((a,b) => a[0] - b[0]);

    return JSON.stringify([
        bibliotecaID,
        tipoOrigen,
        origen.id ?? ref.id,
        grupo
    ]);
}

function olvidar() {

    try {
        delete principal[memoria];
    } catch (_) {}
}

function recordar() {

    if (EJECUTAR !== false || !encontrados.length) return;

    try {

        const datos = JSON.stringify({
            firma: firma(pendientes),
            soloVista,
            resultados: encontrados.map(f => [f.id, f.datos]),
            sinResultado,
            incidencias
        });

        principal[memoria] = datos;

        if (principal[memoria] !== datos) throw new Error();

    } catch (_) {

        incidencias.push(
            "No se pudo conservar la prueba en memoria. Al ejecutar se pedirá una nueva consulta."
        );
    }
}

function recuperar() {

    if (EJECUTAR !== true) {

        olvidar();
        return false;
    }

    try {

        const guardada = principal[memoria];

        if (!guardada) return false;

        const prueba = JSON.parse(guardada);

        const lote = prueba.soloVista
            ? filtradas
            : pendientes;

        if ((prueba.soloVista && !visibles) ||
            prueba.firma !== firma(lote)) {

            avisoPrueba =
                "La selección o las referencias han cambiado. Revisa una nueva consulta antes de guardar.";

            return false;
        }

        const porID = new Map(
            lote.map(f => [f.id, f])
        );

        const propuestas = prueba.resultados.map(([id, datos]) => {

            const f = porID.get(id);

            if (!f ||
                f.doi !== datos.doi ||
                !texto(datos.resumen)) {

                throw new Error();
            }

            return {
                ...f,
                datos,
                marcado: false
            };
        });

        if (!propuestas.length) return false;

        soloVista = prueba.soloVista;
        pendientes = lote;

        for (const f of propuestas) encontrados.push(f);

        for (const s of prueba.sinResultado) sinResultado.push(s);

        for (const s of prueba.incidencias) incidencias.push(s);

        return true;

    } catch (_) {

        avisoPrueba =
            "No se pudo recuperar la última prueba. Vuelve a buscar y revisa los textos.";

        olvidar();

        return false;
    }
}

// ===================================================
// FUNCIONES DE LA INTERFAZ
// ===================================================

function pagina(paso, titulo, mensaje) {

    fase.textContent = paso;
    tituloPanel.textContent = titulo;
    estado.textContent = mensaje;

    barra.replaceChildren();
    barra.style.display = "none";

    cuerpo.replaceChildren();
    cuerpo.scrollTop = 0;

    pie.replaceChildren();
}

function boton(nombre, accion, destacado = false) {

    const b = crear(
        pie,
        "button",
        destacado ? "accion" : "",
        nombre
    );

    b.type = "button";

    b.addEventListener("click", () => {

        if (cerrado || b.disabled || !b.isConnected) return;

        Promise.resolve()
            .then(accion)
            .catch(errorFatal);
    });

    return b;
}

function casilla(padre, leyenda) {

    const etiqueta = crear(padre, "label");

    const c = crear(etiqueta, "input");

    c.type = "checkbox";

    crear(etiqueta, "strong", "", leyenda);

    return c;
}

function lista(titulo, textos, abierta = false) {

    if (!textos.length) return;

    const d = crear(cuerpo, "details");

    d.open = abierta;

    crear(
        d,
        "summary",
        "",
        titulo + " (" + textos.length + ")"
    );

    let cargada = false;

    function cargar() {

        if (!d.open || cargada) return;

        cargada = true;

        for (const t of textos) {
            crear(d, "p", "registro", t);
        }
    }

    d.addEventListener("toggle", cargar);

    cargar();
}

// ===================================================
// INFORME FINAL
// ===================================================

function cerrar(razon) {

    if (cerrado) return;

    cerrado = true;

    ventana.removeEventListener("pagehide", alSalir);

    dialogo.remove();

    const partes = [

        EJECUTAR
            ? "EJECUTAR = true"
            : "VISTA PREVIA · EJECUTAR = false · Sin cambios",

        nombreOrigen + (soloVista ? " · Vista filtrada" : ""),

        razon,

        "Referencias en el origen: " + unicos.size,

        "Propuestas: " + encontrados.length,

        "Resúmenes guardados: " + guardados
    ];

    for (const incidencia of incidencias) {

        partes.push(incidencia);
    }

    for (const f of encontrados) {

        partes.push(
            "",
            (f.resultado || "Sin guardar") + " · " + f.titulo,
            f.doi + " · " + f.datos.fuente,
            f.datos.resumen
        );
    }

    if (sinResultado.length) {

        partes.push(
            "",
            "SIN PROPUESTA",
            sinResultado.join("\n")
        );
    }

    if (omitidos.length) {

        partes.push(
            "",
            "OMITIDAS",
            omitidos.join("\n")
        );
    }

    resolver(partes.join("\n"));
}

function alSalir() {

    cerrar("Ventana cerrada.");
}

function cancelar() {

    if (!guardando) cerrar("Vista previa cerrada sin guardar.");
}

function errorFatal(e) {

    cerrar("Proceso interrumpido. " + motivoError(e));
}

// ===================================================
// PANTALLA INICIAL
// ===================================================

function inicio() {

    pagina(
        EJECUTAR
            ? "EJECUTAR = true · Guardado con confirmación"
            : "EJECUTAR = false · Solo lectura",

        nombreOrigen,

        cantidad(unicos.size, "referencia", "referencias") +
        " · " + pendientes.length + " para consultar"
    );

    const tarjeta = crear(cuerpo, "article");

    crear(
        tarjeta,
        "strong",
        "",
        EJECUTAR
            ? "Revisa antes de guardar"
            : "Vista previa sin escritura"
    );

    if (avisoPrueba) {

        crear(tarjeta, "p", "aviso", avisoPrueba);
    }

    crear(
        tarjeta,
        "p",
        "",
        "Se buscarán los artículos de revista con DOI y el campo Abstract vacío. " +
        (EJECUTAR
            ? "Solo se guardarán los textos que marques y confirmes."
            : "Podrás leer cada resumen completo. El guardado está desactivado.")
    );

    crear(
        tarjeta,
        "p",
        "dato",
        "Primero se consulta el DOI en Zotero. Si falta el resumen, se envía el DOI a OpenAlex. Las consultas no crean fichas ni guardan adjuntos."
    );

    const detalle = tipoOrigen === "collection"
        ? "Solo esta carpeta, sin subcarpetas."
        : tipoOrigen === "search"
            ? "Todos los resultados de la búsqueda guardada."
            : "Biblioteca completa, incluidas todas las carpetas.";

    crear(
        tarjeta,
        "p",
        "dato",
        nombreBiblioteca(bibliotecaID) + " · " + detalle +
        " Por defecto se usa el origen completo, aunque haya filtros en la lista central."
    );

    let limitar;

    if (filtradas.length < pendientes.length) {

        const opcionVista = crear(cuerpo, "article");

        limitar = casilla(
            opcionVista,
            "Limitar a los resultados de la vista actual (" +
            filtradas.length + " para consultar)"
        );

        crear(
            opcionVista,
            "p",
            "dato",
            "Respeta los filtros temporales de búsqueda y etiquetas que estaban activos al iniciar el script."
        );
    }

    const opcion = crear(cuerpo, "article");

    const apoyo = casilla(
        opcion,
        "Si falta el resumen, consultar la página a la que lleva el DOI"
    );

    crear(
        opcion,
        "p",
        "dato",
        "Opcional. Solo se consulta la editorial si fallan Zotero y OpenAlex. Si pide verificación, el DOI queda en el informe y la búsqueda continúa."
    );

    if (pendientes.some(f => !f.puedeGuardar)) {

        crear(
            cuerpo,
            "p",
            "aviso",
            "Las fichas sin permiso de edición solo se podrán consultar."
        );
    }

    lista(
        "Artículos con DOI y sin resumen en el origen",
        pendientes.map(f => f.titulo + " · " + f.doi)
    );

    lista("Omitidas en el origen", omitidos);

    boton("Cancelar", cancelar);

    const iniciar = boton(
        "Buscar y previsualizar",
        () => {

            olvidar();

            if (soloVista) pendientes = filtradas;

            return buscar(apoyo.checked);
        },
        true
    );

    if (limitar) limitar.addEventListener("change", () => {

        soloVista = limitar.checked;

        const n = soloVista
            ? filtradas.length
            : pendientes.length;

        estado.textContent =
            n + " para consultar · " +
            (soloVista ? "Vista filtrada" : "Origen completo");

        iniciar.disabled = n === 0;
    });
}

// ===================================================
// LÍMITE DEL TIEMPO DE CONSULTA
// ===================================================

async function conLimite(tarea) {

    let reloj;

    try {

        return await Promise.race([

            tarea,

            new Promise((_, rechazar) => {

                reloj = setTimeout(
                    () => rechazar(new Error("Tiempo de espera agotado")),
                    45000
                );
            })
        ]);

    } finally {

        clearTimeout(reloj);
    }
}

// ===================================================
// BÚSQUEDA DE ABSTRACTS
// ===================================================

async function buscar(conWeb) {

    if (!origenActual()) {

        return cerrar("Ha cambiado el origen. Ejecuta el script otra vez.");
    }

    pagina(
        "Consulta · Solo lectura",
        nombreOrigen,
        "Iniciando las consultas…"
    );

    const tarjeta = crear(cuerpo, "article");
    const nombre = crear(tarjeta, "strong");
    const progreso = crear(tarjeta, "progress");
    const linea = crear(tarjeta, "div", "dato");

    const porDOI = new Map();

    // Consultar una vez cada DOI aunque esté repetido.

    for (const f of pendientes) {

        if (!porDOI.has(f.doi)) {

            porDOI.set(f.doi, []);
        }

        porDOI.get(f.doi).push(f);
    }

    progreso.max = porDOI.size;
    progreso.value = 0;

    boton("Cancelar", cancelar);

    const parar = boton(
        "Detener y revisar",
        () => {

            detener = true;
            parar.disabled = true;

            parar.textContent = "Terminando la consulta…";
        }
    );

    let consultadas = 0;

    for (const [d, grupo] of porDOI) {

        if (cerrado || detener) break;

        nombre.textContent = grupo[0].titulo;

        estado.textContent =
            "DOI " + (progreso.value + 1) +
            " de " + porDOI.size +
            " · " + cantidad(encontrados.length, "propuesta", "propuestas");

        linea.textContent = "Zotero y OpenAlex · " + d;

        const fallos = [];

        let datos;

        try {

            datos = await conLimite(consultarZotero(d));

        } catch (e) {

            fallos.push("Zotero · " + motivoError(e));
        }

        if (cerrado) return;

        if (!datos && conWeb && !detener) {

            linea.textContent = "Página del DOI · " + d;

            try {

                datos = await conLimite(consultarWeb(d));

            } catch (e) {

                fallos.push("Web · " + motivoError(e));
            }
        }

        if (cerrado) return;

        for (const fila of grupo) {

            if (datos) {

                encontrados.push({
                    ...fila,
                    datos,
                    marcado: false
                });

            } else {

                sinResultado.push(
                    fila.titulo + " · " + d +
                    " — " + fallos.join(" / ")
                );
            }

            consultadas++;
        }

        progreso.value++;

        if (progreso.value < progreso.max && !detener) {

            await pausa(450);
        }
    }

    if (cerrado) return;

    if (consultadas < pendientes.length) {

        incidencias.push(
            "Consulta detenida. Quedaron " +
            (pendientes.length - consultadas) +
            " artículos sin consultar."
        );
    }

    recordar();

    revisar();
}

// ===================================================
// MOSTRAR LOS ABSTRACTS
// ===================================================

function mostrarDatos(tarjeta, f) {

    crear(
        tarjeta,
        "p",
        "dato",
        [f.autor, f.anio, f.doi].filter(Boolean).join(" · ")
    );

    crear(
        tarjeta,
        "p",
        "fuente",
        f.datos.fuente
    );

    if (!f.puedeGuardar) {

        crear(
            tarjeta,
            "p",
            "aviso",
            "Solo lectura. Falta permiso de edición."
        );
    }

    if (f.datos.tituloFuente &&
        f.datos.tituloFuente.toLowerCase() !== f.titulo.toLowerCase()) {

        crear(
            tarjeta,
            "p",
            "aviso",
            "Título de la fuente · " + f.datos.tituloFuente
        );
    }

    crear(
        tarjeta,
        "div",
        "resumen",
        f.datos.resumen
    );
}

// ===================================================
// VISTA PREVIA Y SELECCIÓN DE ABSTRACTS
// ===================================================

function revisar(posicion = 0) {

    pagina(
        EJECUTAR
            ? "EJECUTAR = true · Elige qué guardar"
            : "EJECUTAR = false · Solo lectura",

        nombreOrigen + (soloVista ? " · Vista filtrada" : ""),

        cantidad(encontrados.length, "propuesta", "propuestas") +
        " · " + sinResultado.length + " sin resumen verificable · " +
        cantidad(omitidos.length, "omitida", "omitidas") +
        " en el origen"
    );

    // MODO SIMULACIÓN

    if (EJECUTAR !== true) {

        boton(
            "Cerrar y ver informe",
            () => cerrar("Prueba terminada. No se ha modificado ninguna ficha."),
            true
        );

        if (encontrados.length) {

            crear(
                cuerpo,
                "p",
                "fuente",
                "Para aplicar los resultados, cierra este panel, cambia la primera línea a const EJECUTAR = true; y pulsa Run de nuevo."
            );
        }

    } else {

        boton("Cerrar sin guardar", cancelar);

        if (recuperada) {

            crear(
                cuerpo,
                "p",
                "fuente",
                "Se muestran los textos de tu última prueba. No se han vuelto a consultar los DOI."
            );
        }
    }

    if (incidencias.length) {

        crear(
            cuerpo,
            "p",
            "aviso",
            incidencias.join(" ")
        );
    }

    if (!encontrados.length) {

        crear(
            cuerpo,
            "p",
            "",
            "Ninguna consulta devolvió un resumen con el mismo DOI."
        );

    } else if (EJECUTAR !== true) {

        // Mostrar resultados sin permitir guardar.

        for (const f of encontrados) {

            const tarjeta = crear(cuerpo, "article");

            crear(tarjeta, "strong", "", f.titulo);

            mostrarDatos(tarjeta, f);
        }

    } else {

        // MODO EJECUCIÓN

        const opciones = [];

        const elegibles = encontrados.filter(f => f.puedeGuardar);

        barra.style.display = "flex";

        const todas = casilla(barra, "Marcar todas");

        const cuenta = crear(barra, "span", "dato");

        const seguir = boton(
            "Revisar selección",
            () => confirmar(cuerpo.scrollTop),
            true
        );

        function actualizar() {

            const n = elegibles.filter(f => f.marcado).length;

            todas.checked = n > 0 && n === elegibles.length;

            todas.indeterminate = n > 0 && n < elegibles.length;

            todas.disabled = !elegibles.length;

            cuenta.textContent =
                "Marcadas · " + n + " de " + elegibles.length;

            seguir.disabled = !n;
        }

        for (const f of encontrados) {

            const tarjeta = crear(cuerpo, "article");

            const marca = casilla(tarjeta, f.titulo);

            const pintar = () => {

                marca.checked = f.marcado;

                tarjeta.classList.toggle(
                    "elegido",
                    f.marcado
                );
            };

            marca.disabled = !f.puedeGuardar;

            pintar();

            marca.addEventListener("change", () => {

                f.marcado = f.puedeGuardar && marca.checked;

                pintar();

                actualizar();
            });

            opciones.push({ f, pintar });

            mostrarDatos(tarjeta, f);
        }

        todas.addEventListener("change", () => {

            for (const { f, pintar } of opciones) {

                f.marcado = f.puedeGuardar && todas.checked;

                pintar();
            }

            actualizar();
        });

        actualizar();
    }

    lista(
        "Sin propuesta y motivo",
        sinResultado,
        !encontrados.length
    );

    lista("Referencias omitidas", omitidos);

    cuerpo.scrollTop = posicion;
}

// ===================================================
// CONFIRMACIÓN ANTES DE GUARDAR
// ===================================================

function confirmar(posicion) {

    if (EJECUTAR !== true) return;

    const elegidos = encontrados.filter(
        f => f.puedeGuardar && f.marcado
    );

    if (!elegidos.length) return revisar(posicion);

    pagina(
        "Confirmación",
        "Guardar resúmenes",
        nombreOrigen + (soloVista ? " · Vista filtrada" : "")
    );

    const t = crear(cuerpo, "article");

    crear(
        t,
        "strong",
        "",
        "Fichas aprobadas · " + elegidos.length
    );

    crear(
        t,
        "p",
        "",
        "Se guardará el texto revisado únicamente en el campo Abstract. Se omitirán las fichas que ya tengan resumen, hayan cambiado de título o DOI o hayan salido del origen."
    );

    if (biblioteca.libraryType === "group") {

        crear(
            t,
            "p",
            "aviso",
            "Esta biblioteca es de grupo. Los cambios se compartirán al sincronizar."
        );
    }

    lista(
        "Referencias que se van a actualizar",
        elegidos.map(f => f.titulo + " · " + f.doi),
        true
    );

    boton("Volver", () => revisar(posicion));

    boton("Cancelar", cancelar);

    boton(
        "Guardar (" + elegidos.length + ")",
        () => guardar(elegidos),
        true
    );
}

// ===================================================
// GUARDADO DEFINITIVO
// ===================================================

async function guardar(elegidos) {

    if (EJECUTAR !== true || guardando || cerrado) return;

    if (!origenActual()) {

        return cerrar(
            "Cambió la carpeta, búsqueda o biblioteca. No se ha guardado nada."
        );
    }

    guardando = true;

    olvidar();

    pagina(
        "Guardando",
        nombreOrigen,
        "Comprobando de nuevo las referencias…"
    );

    const progreso = crear(cuerpo, "progress");

    progreso.max = elegidos.length;
    progreso.value = 0;

    const actuales = await obtenerOrigen();

    const errores = [];

    for (const f of elegidos) {

        if (cerrado) return;

        const problema = actuales.has(f.id)
            ? await guardarUna(f)
            : "Ya no pertenece al origen";

        if (problema) {

            f.resultado = "No guardado · " + problema;

            errores.push(problema + " · " + f.titulo);

        } else {

            f.resultado = "Guardado";

            guardados++;
        }

        progreso.value++;

        estado.textContent =
            progreso.value + " de " +
            elegidos.length + " comprobadas";
    }

    guardando = false;

    pagina(
        "Proceso terminado",
        cantidad(
            guardados,
            "resumen guardado",
            "resúmenes guardados"
        ),
        nombreOrigen
    );

    crear(
        cuerpo,
        "p",
        "",
        "Aprobados: " + elegidos.length +
        " · Sin guardar tras la comprobación: " + errores.length
    );

    lista("No se guardaron", errores, true);

    lista(
        "Guardados",
        elegidos
            .filter(f => f.resultado === "Guardado")
            .map(f => f.titulo),
        !errores.length
    );

    lista("Sin propuesta", sinResultado);

    lista("Omitidas al inicio", omitidos);

    boton(
        "Cerrar y ver informe",
        () => cerrar("Revisión terminada."),
        true
    );
}

// ===================================================
// INICIAR EL SCRIPT
// ===================================================

dialogo.addEventListener("cancel", e => {

    e.preventDefault();

    if (!guardando) {

        cerrar(
            guardados
                ? "Revisión terminada."
                : "Sin cambios."
        );
    }
});

ventana.addEventListener("pagehide", alSalir);

try {

    (doc.body || doc.documentElement)
        .appendChild(dialogo);

    recuperada = recuperar();

    if (recuperada) revisar();
    else inicio();

    ventana.focus();

    try {

        dialogo.showModal();

    } catch (_) {

        dialogo.setAttribute("open", "");
    }

} catch (e) {

    errorFatal(e);
}

return await finalizado;
