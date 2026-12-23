// pruebas.mjs — El banco del paseo. Sin npm, sin red, sin navegador:
//   node pruebas.mjs
// Prueba la forma del álbum (album.js), que todo el JavaScript parsee COMO
// MÓDULO (también el que vive adentro de un .html), las reglas, y que ninguna
// página importe el SDK por su cuenta.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as A from "./album.js";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const leer = (f) => fs.readFileSync(path.join(raiz, f), "utf8");
let pasadas = 0, fallidas = 0;
const prueba = (n, f) => { try { f(); pasadas++; console.log("  ✓ " + n); } catch (e) { fallidas++; console.log("  ✗ " + n + "\n      " + e.message); } };

const URL_F = "https://res.cloudinary.com/cwbnaivv/image/upload/v1/paseo/a.jpg";
const URL_V = "https://res.cloudinary.com/cwbnaivv/video/upload/v1/paseo/b.mp4";

/* La forma vieja, tal como estaba en la base el 31-oct (sin datos reales). */
const VIEJA = {
  titulo: "Paseo Primero de Mayo", subtitulo: "Complejo", descripcion: "texto",
  portadaUrl: "https://res.cloudinary.com/cwbnaivv/image/upload/v1/portada.jpg",
  secciones: [
    { nombre: "Planta Baja (Showroom)", orden: 1, visible: true, medios: [
      { titulo: "video", tipo: "video", url: URL_V, urlThumbnail: "x.jpg", creadoEn: "2026-10-30", detalle: "" },
      { titulo: "ajena", tipo: "image", url: "https://otro.com/x.jpg" }] },
    { nombre: "Depósito", visible: false, medios: [{ titulo: "f", tipo: "image", url: URL_F, detalle: "pie" }] }
  ]
};

prueba("la forma vieja (lista) se lee entera y avisa que es vieja", () => {
  const a = A.normalizar(VIEJA);
  assert.equal(a.vieja, true);
  const secs = A.secciones(a);
  assert.deepEqual(secs.map((s) => s.nombre), ["Portada", "Planta Baja (Showroom)", "Depósito"]);
  assert.equal(secs.find((s) => s.nombre === "Depósito").visible, false);
  assert.equal(A.mediosDe(a, "s1").length, 1, "la de otra cuenta no entra");
  assert.equal(A.mediosDe(a, "s1")[0].tipo, "video");
  assert.equal(A.mediosDe(a, "s2")[0].tipo, "foto", "«image» pasa a «foto»");
  assert.equal(A.mediosDe(a, "s2")[0].detalle, "pie");
  assert.ok(!("urlThumbnail" in A.mediosDe(a, "s1")[0]), "la miniatura no se guarda: se deriva");
});
prueba("la portada vieja (una URL suelta) no se pierde: va a una parte oculta", () => {
  const a = A.normalizar(VIEJA);
  assert.equal(a.portada, "portada1");
  assert.equal(a.secciones.portada.visible, false);
  assert.equal(A.portadaDelAlbum(a).url, VIEJA.portadaUrl);
});
prueba("si la portada vieja ya era uno de los medios, se apunta a ése y no se duplica", () => {
  const a = A.normalizar({ ...VIEJA, portadaUrl: URL_F });
  assert.equal(a.medios[a.portada].url, URL_F);
  assert.ok(!a.secciones.portada);
});
prueba("lo que se guarda al pasar no lleva la marca «vieja»", () => {
  const g = A.paraGuardar(A.normalizar(VIEJA));
  assert.ok(!("vieja" in g)); assert.ok(!Array.isArray(g.secciones));
  assert.equal(A.normalizar(g).vieja, false, "leída de nuevo es la forma nueva");
  assert.deepEqual(A.normalizar(g).medios, A.normalizar(VIEJA).medios, "ida y vuelta, los mismos medios");
});
prueba("la forma nueva: un medio de una parte que no existe no se muestra", () => {
  const a = A.normalizar({ secciones: { s1: { nombre: "A", orden: 10 } },
    medios: { m1: { seccion: "s1", orden: 10, tipo: "foto", url: URL_F }, m2: { seccion: "sX", url: URL_F } } });
  assert.deepEqual(Object.keys(a.medios), ["m1"]);
});
prueba("una parte sin nombre no existe; un estado inventado queda vacío", () => {
  const a = A.normalizar({ secciones: { s1: { nombre: "" }, s2: { nombre: "B", estado: "regalado" } } });
  assert.deepEqual(Object.keys(a.secciones), ["s2"]);
  assert.equal(a.secciones.s2.estado, "");
});
prueba("sólo se dibuja lo de NUESTRA cuenta de Cloudinary", () => {
  assert.ok(A.esMedioNuestro(URL_F)); assert.ok(A.esMedioNuestro(URL_V));
  assert.ok(!A.esMedioNuestro("https://res.cloudinary.com/otra/image/upload/a.jpg"));
  assert.ok(!A.esMedioNuestro("javascript:alert(1)"));
  assert.ok(!A.esMedioNuestro(undefined));
});
prueba("las partes y los medios salen en orden; el oculto se filtra para el público", () => {
  const a = A.normalizar({ secciones: { b: { nombre: "B", orden: 20 }, a: { nombre: "A", orden: 10 }, c: { nombre: "C", orden: 5, visible: false } },
    medios: { y: { seccion: "a", orden: 20, url: URL_F }, x: { seccion: "a", orden: 10, url: URL_F } } });
  assert.deepEqual(A.secciones(a).map((s) => s.id), ["c", "a", "b"]);
  assert.deepEqual(A.secciones(a, { soloVisibles: true }).map((s) => s.id), ["a", "b"]);
  assert.deepEqual(A.mediosDe(a, "a").map((m) => m.id), ["x", "y"]);
});
prueba("intercambiar cambia sólo dos órdenes, y separa dos que eran iguales", () => {
  const l = [{ id: "a", orden: 10 }, { id: "b", orden: 20 }, { id: "c", orden: 30 }];
  assert.deepEqual(A.intercambiar(l, "b", -1), { b: 10, a: 20 });
  assert.equal(A.intercambiar(l, "a", -1), null);
  assert.equal(A.intercambiar(l, "c", 1), null);
  const r = A.intercambiar([{ id: "a", orden: 10 }, { id: "b", orden: 10 }], "b", -1);
  assert.ok(r.b < r.a, "con orden repetido el ▲ igual sube");
});
prueba("ordenAlFinal y la portada de una parte (la elegida, si no la primera foto)", () => {
  assert.equal(A.ordenAlFinal([]), 10);
  assert.equal(A.ordenAlFinal([{ orden: 10 }, { orden: 40 }]), 50);
  const a = A.normalizar({ secciones: { s: { nombre: "S", portada: "m2" } },
    medios: { m1: { seccion: "s", orden: 1, tipo: "video", url: URL_V }, m2: { seccion: "s", orden: 2, tipo: "foto", url: URL_F }, m3: { seccion: "s", orden: 3, tipo: "foto", url: URL_F } } });
  a.secciones.s.portada = "m3";
  assert.equal(A.portadaDe(a, "s").id, "m3", "la elegida");
  a.secciones.s.portada = "";
  assert.equal(A.portadaDe(a, "s").id, "m2", "sin elegir: la primera FOTO, aunque haya un video antes");
});
prueba("las miniaturas salen de la URL (Cloudinary las hace al vuelo)", () => {
  assert.match(A.mini({ tipo: "foto", url: URL_F }), /\/image\/upload\/w_480,h_360,c_fill,q_auto,f_auto\//);
  const v = A.mini({ tipo: "video", url: URL_V });
  assert.match(v, /\/video\/upload\/so_1,/); assert.match(v, /\.jpg$/);
  assert.equal(A.mini({ tipo: "foto", url: "https://otro/x.jpg" }), "");
});
prueba("un archivo se rechaza ANTES de subir, con la razón", () => {
  assert.equal(A.problemaDelArchivo({ name: "a.jpg", type: "image/jpeg", size: 9e6 }), "");
  assert.match(A.problemaDelArchivo({ name: "a.pdf", type: "application/pdf", size: 1 }), /no es una foto ni un video/);
  assert.match(A.problemaDelArchivo({ name: "v.mp4", type: "video/mp4", size: 150 * 1048576 }), /100 MB/);
  assert.equal(A.problemaDelArchivo({ name: "v.mp4", type: "video/mp4", size: 90 * 1048576 }), "");
});
prueba("el documento de la API REST se desenvuelve entero", () => {
  const j = { fields: { titulo: { stringValue: "T" }, secciones: { mapValue: { fields: { s1: { mapValue: { fields: {
    nombre: { stringValue: "A" }, orden: { integerValue: "10" }, visible: { booleanValue: true }, superficie: { doubleValue: 42.5 } } } } } } } } };
  const d = A.documentoDeFirestore(j);
  assert.deepEqual(d, { titulo: "T", secciones: { s1: { nombre: "A", orden: 10, visible: true, superficie: 42.5 } } });
  assert.equal(A.superficieTexto(A.normalizar(d).secciones.s1), "42,5 m²");
});

/* ── El código ── */
const JS = ["album.js", "nucleo.js", "firebase-init.js", "espacio.js", "pruebas.mjs"];
const HTML = ["index.html", "admin.html", "diagnostico.html"];
const PAGINAS = ["alquiler-showroom.html", "alquiler-oficinas.html", "alquiler-deposito.html", "alquiler-salones.html"];   // una por tipo de espacio; su módulo es espacio.js
const parsea = (codigo, nombre) => {
  try { execFileSync(process.execPath, ["--input-type=module", "--check"], { input: codigo, stdio: ["pipe", "pipe", "pipe"] }); }
  catch (e) { throw new Error(`${nombre} no parsea como módulo:\n${String(e.stderr).split("\n").slice(0, 4).join("\n")}`); }
};
prueba("todo el JavaScript parsea COMO MÓDULO, también el de adentro de los .html", () => {
  for (const f of JS) parsea(leer(f), f);
  for (const f of HTML) {
    const bloques = [...leer(f).matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    assert.ok(bloques.length, `${f} sin módulo`);
    bloques.forEach((b, i) => parsea(b, `${f} (módulo ${i + 1})`));
  }
});
prueba("sólo firebase-init.js toca gstatic, y diferido (import(), nunca estático)", () => {
  for (const f of [...JS, ...HTML, ...PAGINAS].filter((x) => x !== "firebase-init.js")) {
    assert.doesNotMatch(leer(f), /gstatic\.com\/firebasejs/, `${f} importa el SDK por su cuenta`);
  }
  const fi = leer("firebase-init.js");
  assert.doesNotMatch(fi, /^import\s.*gstatic/m); assert.match(fi, /import\(SDK \+ "firebase-app\.js"\)/);
});
prueba("la portada no carga el SDK ni la sesión: lee por REST", () => {
  const s = leer("index.html");
  assert.doesNotMatch(s, /cargarFirebase|nucleo\.js/);
  assert.match(s, /firestore\.googleapis\.com\/v1\/projects/);
});
prueba("ojos.js y errores.js del panel se piden diferidos, con catch", () => {
  const n = leer("nucleo.js");
  assert.match(n, /import\(DATOS \+ "errores\.js"\)\.then\([^\n]*\.catch\(/);
  assert.match(n, /import\(DATOS \+ "ojos\.js"\)\.catch\(/);
  assert.match(n, /if \(_errores\) return _errores\.explicar\(/, "sin respaldo para cuando no bajó");
});
prueba("album-2: cada parte lee su línea de arriba y si es área común (y una de antes, sin esos campos, también)", () => {
  const a = A.normalizar({ secciones: { s1: { nombre: "Showroom", orden: 10, ubicacion: "  Planta baja · Frente  ", comun: true }, s2: { nombre: "Depósito", orden: 20 } }, medios: {} });
  assert.equal(a.secciones.s1.ubicacion, "Planta baja · Frente");
  assert.equal(a.secciones.s1.comun, true);
  assert.equal(a.secciones.s2.ubicacion, "");
  assert.equal(a.secciones.s2.comun, false, "sin el campo, no es área común");
  assert.equal(A.normalizar({ secciones: { s: { nombre: "x", comun: "sí" } } }).secciones.s.comun, false, "sólo true cuenta");
});
prueba("partesDe: el primer video es el recorrido, las fotos aparte, los demás videos son los ambientes (en orden)", () => {
  const a = A.normalizar({ secciones: { p: { nombre: "Primer piso" } }, medios: {
    f1: { seccion: "p", orden: 100, tipo: "foto", url: URL_F }, v2: { seccion: "p", orden: 310, tipo: "video", url: URL_V, titulo: "Baño" },
    v0: { seccion: "p", orden: 10, tipo: "video", url: URL_V, titulo: "Recorrido completo" }, v1: { seccion: "p", orden: 300, tipo: "video", url: URL_V, titulo: "Hall" } } });
  const p = A.partesDe(a, "p");
  assert.equal(p.recorrido.titulo, "Recorrido completo");
  assert.deepEqual(p.fotos.map((m) => m.id), ["f1"]);
  assert.deepEqual(p.ambientes.map((m) => m.titulo), ["Hall", "Baño"]);
  assert.equal(A.partesDe(a, "nada").recorrido, null);
});
prueba("whatsapp: un celular uruguayo como se marca acá pasa a 598; si no hay número, nada", () => {
  assert.equal(A.whatsapp("Mauro · WhatsApp 099 696 333"), "59899696333");
  assert.equal(A.whatsapp("+598 99 696 333"), "59899696333");
  assert.equal(A.whatsapp("escribinos"), "");
  assert.equal(A.whatsapp(""), "");
});
prueba("tapa y alta: sólo de nuestra cuenta, verticales y del tipo que corresponde", () => {
  assert.match(A.tapa({ tipo: "video", url: URL_V }, 540), /\/video\/upload\/so_50p,w_540,h_960,c_fill,q_auto\/v1\/paseo\/b\.jpg$/);
  assert.equal(A.tapa({ tipo: "foto", url: URL_F }), "");
  assert.equal(A.tapa({ tipo: "video", url: "https://otro.com/x.mp4" }), "");
  assert.match(A.alta({ tipo: "foto", url: URL_F }, 540), /w_540,h_960,c_fill/);
});
prueba("la portada saca los espacios del álbum y no inventa contacto ni medios ajenos", () => {
  const s = leer("index.html");
  assert.match(s, /espacioHTML\(a, s,/); assert.match(leer("vistas.js"), /A\.partesDe\(a, s\.id\)/); assert.match(s, /A\.whatsapp\(a\.contacto\)/);
  assert.doesNotMatch(s, /wa\.me\/\d/, "el número no se escribe en la página: sale del álbum");
  assert.doesNotMatch(s, /res\.cloudinary\.com\/[a-z0-9]+\/(image|video)\/upload\/v\d/, "ningún medio fijo en la página");
});
prueba("buscadores: título, descripción, canonical y vista previa apuntan al dominio de CNAME", () => {
  const s = leer("index.html"), dom = "https://" + leer("CNAME").trim() + "/";
  const cab = s.slice(0, s.indexOf("</head>"));
  assert.match(cab, /<title>[^<]*(oficinas|coworking)[^<]*<\/title>/i, "el título dice lo que se busca");
  const desc = (cab.match(/<meta name="description" content="([^"]+)"/) || [])[1] || "";
  assert.ok(desc.length >= 120 && desc.length <= 300, "descripción de " + desc.length + " letras");
  assert.match(desc, /Montevideo/);
  assert.ok(cab.includes(`<link rel="canonical" href="${dom}">`), "canonical al dominio");
  assert.ok(cab.includes(`<meta property="og:url" content="${dom}">`));
  const og = (cab.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || "";
  assert.ok(A.esMedioNuestro(og), "la vista previa es de NUESTRA cuenta de Cloudinary");
  assert.doesNotMatch(s.slice(s.indexOf("</head>")), /res\.cloudinary\.com\/[a-z0-9]+\/(image|video)\/upload\//, "en la página, los medios salen del álbum");
  assert.ok(fs.existsSync(path.join(raiz, "favicon.svg")));
});
prueba("buscadores: los datos estructurados son JSON válido, del dominio y con la ciudad", () => {
  const s = leer("index.html");
  const bloques = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(bloques.length, 1);
  const negocio = bloques[0]["@graph"].find((x) => x["@type"] === "LocalBusiness");
  assert.ok(negocio, "sin LocalBusiness");
  assert.equal(negocio.url, "https://" + leer("CNAME").trim() + "/");
  assert.equal(negocio.address.addressLocality, "Montevideo"); assert.equal(negocio.address.addressCountry, "UY");
  assert.equal(A.whatsapp(negocio.telephone), "59899696333", "el teléfono es el WhatsApp que autorizó Mauro");
  assert.ok(A.esMedioNuestro(negocio.image));
});
prueba("buscadores: «Qué se puede alquilar» es texto fijo y genérico (sin m² ni estados que se desfasen del álbum)", () => {
  const s = leer("index.html");
  const sec = (s.match(/<section id="alquilar"[\s\S]*?<\/section>/) || [""])[0];
  assert.ok(sec, "falta la sección fija");
  for (const p of ["Oficinas", "Coworking", "Local comercial", "Depósito", "Salones"]) assert.ok(sec.includes(p), p);
  assert.doesNotMatch(sec, /m²|\bdisponible\b|\balquilado\b|\$|USD|UYU/i);
  assert.match(leer("vistas.js"), /alt="\$\{esc\(altDe\(/, "las fotos llevan texto alternativo aunque no tengan título");
});
prueba("buscadores: robots.txt deja leer todo y nombra el sitemap; el editor y el diagnóstico piden noindex", () => {
  const dom = "https://" + leer("CNAME").trim() + "/";
  const r = leer("robots.txt");
  assert.match(r, /User-agent: \*/); assert.doesNotMatch(r, /^Disallow: \/\s*$/m, "no se tapa el sitio entero");
  assert.doesNotMatch(r, /^Disallow:.*(admin|diagnostico)/m, "si se tapan, el buscador no ve el noindex");
  assert.ok(r.includes(`Sitemap: ${dom}sitemap.xml`));
  const m = leer("sitemap.xml");
  assert.ok(m.includes(`<loc>${dom}</loc>`)); assert.match(m, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.doesNotMatch(m, /admin|diagnostico/);
  for (const f of ["admin.html", "diagnostico.html"]) assert.match(leer(f), /<meta name="robots" content="noindex,nofollow">/, f);
});
prueba("el visor y la tarjeta de un espacio viven en vistas.js y en ningún otro lado", () => {
  for (const f of ["index.html", "espacio.js"]) {
    assert.match(leer(f), /from "\.\/vistas\.js"/, f);
    assert.doesNotMatch(leer(f), /touchstart|class="espacio"/, f + " tiene una copia");
  }
  assert.doesNotMatch(leer("vistas.js"), /nucleo\.js|firebase-init|wa\.me\/\d/);
  assert.match(leer("vistas.js"), /A\.portadaDe\(a, s\.id\)/, "la ☆ del editor es la tapa del espacio");
});
prueba("se puede consultar aunque la base no conteste: el WhatsApp de respaldo sale de los datos estructurados", () => {
  for (const f of ["index.html", "espacio.js"]) assert.match(leer(f), /waDeLaPagina\(\)/, f);
  for (const f of ["index.html", ...PAGINAS]) {
    const ld = JSON.parse((leer(f).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1]);
    assert.equal(A.whatsapp(ld["@graph"].find((x) => x["@type"] === "LocalBusiness").telephone), "59899696333", f);
  }
  for (const f of ["index.html", "paginas.css"]) assert.match(leer(f), /\[hidden\] \{ display:none !important; \}/, f + ": sin esa regla un display le gana a hidden");
});
prueba("en el celular hay menú, en la portada y en las cuatro páginas", () => {
  for (const f of ["index.html", ...PAGINAS]) assert.match(leer(f), /<details>\s*<summary aria-label="Menú">/, f);
});
prueba("cada archivo con lógica lleva su sello", () => {
  for (const f of ["album.js", "nucleo.js", "firebase-init.js", "vistas.js", "espacio.js", ...HTML]) assert.match(leer(f), /Sello:\s*[a-z]+-\d+/, f);
});
prueba("el editor no decide por rol ni guarda el álbum entero en cada cambio", () => {
  const s = leer("admin.html");
  assert.doesNotMatch(s, /\.set\(currentAlbumData/);
  assert.match(s, /F\.updateDoc\(ref\(\)/);
  assert.doesNotMatch(s, /rol\s*[!=]==/);
});
prueba("elegir son DOS inputs, cámara y archivos", () => {
  const s = leer("admin.html");
  assert.match(s, /id="uCamara"[^>]*capture=/); assert.match(s, /id="uArchivos"[^>]*multiple/);
});

/* ── Las reglas ── */
prueba("las reglas: deny por defecto, sin comodín; get para todos, list sólo para quien escribe", () => {
  const r = leer("firestore.rules");
  assert.doesNotMatch(r, /match \/\{document=\*\*\}/, "un comodín abre lo que no tiene regla");
  assert.match(r, /match \/albumes\/\{id\} \{[\s\S]*?allow get: if true;[\s\S]*?allow list: if escribe\(\);/);
  assert.equal((r.match(/if true/g) || []).length, 1, "un solo «if true»: el get del álbum");
  assert.match(r, /match \/_historial\/\{id\} \{[\s\S]*?allow update, delete: if false;/);
});
prueba("las reglas llevan la sonda, con su versión y sin abrir nada más", () => {
  const r = leer("firestore.rules");
  const s = /match \/_reglas\/\{v\} \{ allow get: if v == "v[\w.]+-[0-9a-f]{8}" \|\| \(v == "agente" && request\.auth != null && request\.auth\.uid == "UID-DEL-AGENTE"\); \}/;
  assert.match(r, s);
});
prueba("en las reglas los UID son marcadores: ninguno real entra al repositorio", () => {
  const r = leer("firestore.rules");
  assert.match(r, /"TU-UID-ACA"/); assert.match(r, /"UID-DEL-AGENTE"/);
  assert.doesNotMatch(r, /"[A-Za-z0-9]{28}"/);
});
prueba("ningún archivo trae algo con forma de secreto (api_secret, service account)", () => {
  for (const f of [...JS, ...HTML, "firestore.rules"].filter((x) => x !== "pruebas.mjs")) assert.doesNotMatch(leer(f), /api_secret\s*[:=]|private_key|BEGIN PRIVATE/, f);
});
prueba("cargar.html ya no está (pedía la cuenta de Cloudinary a mano)", () => {
  assert.ok(!fs.existsSync(path.join(raiz, "cargar.html")));
});

/* ── Las páginas por espacio (alquiler-*.html) ── */
const IDS_ALBUM = ["s2", "s3", "s4", "s5", "entrepiso"];   // las partes del álbum que se alquilan (la portada, «portada», y la galería, «galería», no)
prueba("páginas por espacio: cada una tiene su título, descripción, h1, canonical y vista previa propios, apuntando al dominio de CNAME", () => {
  const dom = "https://" + leer("CNAME").trim() + "/", titulos = new Set(), descs = new Set();
  for (const f of PAGINAS) {
    const s = leer(f), cab = s.slice(0, s.indexOf("</head>")), url = dom + f;
    const t = (cab.match(/<title>([^<]+)<\/title>/) || [])[1] || "", d = (cab.match(/<meta name="description" content="([^"]+)"/) || [])[1] || "";
    assert.match(t, /^Alquiler de [^·]*Montevideo/, f + ": el título dice «Alquiler de … Montevideo»"); assert.ok(t.length <= 90, f + ": título de " + t.length);
    assert.ok(d.length >= 120 && d.length <= 300 && /Montevideo/.test(d), f + ": descripción de " + d.length);
    assert.ok(!titulos.has(t) && !descs.has(d), f + ": título o descripción repetidos con otra página"); titulos.add(t); descs.add(d);
    assert.ok(cab.includes(`<link rel="canonical" href="${url}">`), f + ": canonical a sí misma");
    assert.ok(cab.includes(`<meta property="og:url" content="${url}">`));
    assert.ok(A.esMedioNuestro((cab.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || ""), f + ": la vista previa es de NUESTRA cuenta");
    assert.match(cab, /<meta name="robots" content="index,follow/);
    assert.equal((s.match(/<h1>/g) || []).length, 1, f + ": un solo h1");
    const ld = JSON.parse((cab.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1]);
    const tipos = ld["@graph"].map((x) => x["@type"]); assert.deepEqual(tipos, ["WebPage", "BreadcrumbList", "LocalBusiness"], f);
    assert.equal(ld["@graph"][0].url, url);
  }
});
prueba("páginas por espacio: el texto fijo no lleva m² ni estados (eso sale del álbum); los medios salen del álbum, no están escritos en la página", () => {
  for (const f of PAGINAS) {
    const s = leer(f), cuerpo = s.slice(s.indexOf("<body"));
    assert.doesNotMatch(cuerpo.replace(/<[^>]+>/g, " "), /\d+\s?m²|\bdisponible\b|\breservado\b|\balquilado\b/i, f + ": un número o un estado fijo se desfasa del álbum");
    assert.doesNotMatch(cuerpo, /res\.cloudinary\.com\/[a-z0-9]+\/(image|video)\/upload\//, f + ": medio fijo en la página");
    assert.doesNotMatch(cuerpo, /wa\.me\/\d/, f + ": el número sale del álbum");
    assert.match(s, /<script type="module" src="espacio\.js"><\/script>/); assert.doesNotMatch(s, /nucleo\.js|cargarFirebase/);
    const ids = (s.match(/<body data-secciones="([^"]+)"/) || [])[1].split(",");
    assert.ok(ids.length && ids.every((x) => IDS_ALBUM.includes(x)), f + ": partes del álbum que no existen: " + ids);
  }
  assert.doesNotMatch(leer("espacio.js"), /nucleo\.js|cargarFirebase/, "espacio.js lee por REST, como la portada");
  assert.match(leer("espacio.js"), /firestore\.googleapis\.com\/v1\/projects/);
});
prueba("páginas por espacio: están en el sitemap, tienen su estilo, y la portada enlaza a cada una desde la parte del álbum que le toca", () => {
  const dom = "https://" + leer("CNAME").trim() + "/", mapa = leer("sitemap.xml"), portada = leer("index.html");
  assert.ok(fs.existsSync(path.join(raiz, "paginas.css")));
  const porId = Object.fromEntries([...portada.match(/const PAGINA = \{([^}]+)\}/)[1].matchAll(/(\w+): "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  for (const f of PAGINAS) {
    assert.ok(mapa.includes(`<loc>${dom}${f}</loc>`), f + " no está en el sitemap");
    assert.match(leer(f), /<link rel="stylesheet" href="paginas\.css">/);
    assert.match(portada, new RegExp(`href="${f.replace(".", "\\.")}">Ver `), "la portada no enlaza a " + f);
    const ids = leer(f).match(/<body data-secciones="([^"]+)"/)[1].split(",");
    ids.forEach((id) => assert.equal(porId[id], f, `la portada manda la parte «${id}» a ${porId[id]}, y es de ${f}`));
  }
  assert.deepEqual(Object.keys(porId).sort(), IDS_ALBUM.slice().sort(), "toda parte que se alquila tiene su página");
});
prueba("páginas por espacio: la misma cabecera, menú y pie en las cuatro (se cambian juntas)", () => {
  const trozo = (f, desde, hasta) => { const s = leer(f); return s.slice(s.indexOf(desde), s.indexOf(hasta)).replace(/ aria-current="page"/g, ""); };
  for (const [d, h] of [["<nav", "</nav>"], ["<section id=\"contacto\">", "</footer>"], ["<div id=\"visor\"", "</body>"]]) {
    const base = trozo(PAGINAS[0], d, h); assert.ok(base.length > 100);
    for (const f of PAGINAS.slice(1)) assert.equal(trozo(f, d, h), base, `${f}: ${d} distinto del de ${PAGINAS[0]}`);
  }
});

console.log(`\n  ${pasadas} pasadas, ${fallidas} fallidas\n`);
process.exit(fallidas ? 1 : 0);
