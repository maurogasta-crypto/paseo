// espacio.js — Lo que se trae del álbum en cada página de espacio (alquiler-*.html). Sello: espacio-2 (22-dic-2026).
//
// El TEXTO de cada página (título, qué es, para qué sirve, dónde queda) está escrito en su HTML: es lo que lee el buscador
// y es genérico a propósito (sin m² ni estados, para que no se desfase). Lo que puede cambiar —m², estado, descripción,
// video y fotos de cada parte— se trae del álbum igual que la portada: UN documento, albumes/general-flores, por la API
// REST de Firestore, sin SDK y sin sesión. Qué partes del álbum muestra cada página lo dice `data-secciones` del <body>
// (ids de album.js: s2 showroom, s4 primer piso, s3 y entrepiso depósitos, s5 piso superior).
// El visor de fotos y la tarjeta de cada parte son los de la portada: `vistas.js` (espacio-2).
// Si el álbum no llega, WhatsApp anda igual con el número de los datos estructurados, la página se lee igual (sólo falta la galería) y manda a la portada.
import * as A from "./album.js";
import { espacioHTML, conectar, waDeLaPagina, ponerWa, mensajeDe, esc, VERSION as V_VISTAS } from "./vistas.js";
import { firebaseConfig } from "./firebase-init.js";

const VERSION = "espacio-2";
const $ = (id) => document.getElementById(id);
if ($("sello")) $("sello").textContent = [VERSION, V_VISTAS, A.VERSION].join(" · ");

// Los botones «Consultar» de la cabecera y del final, con el nombre del espacio de esta página: de entrada, y otra vez cuando llega el álbum
const consultar = (wa) => document.querySelectorAll("[data-wa]").forEach((b) => ponerWa(b, wa, mensajeDe(document.body.dataset.nombre || "un espacio")));
consultar(waDeLaPagina());

/* ── Lo que sale del álbum ── */
function pintar(a) {
  const wa = A.whatsapp(a.contacto);
  const ids = (document.body.dataset.secciones || "").split(",").map((x) => x.trim()).filter(Boolean);
  const secs = ids.map((id) => a.secciones[id] && a.secciones[id].visible ? { id, ...a.secciones[id] } : null).filter(Boolean);
  consultar(wa);
  if ($("contactoTxt")) $("contactoTxt").textContent = a.contacto || "";
  if (!secs.length) { $("lista").innerHTML = `<p class="vacio">Las fotos de este espacio todavía no están publicadas. <a href="./">Ver el paseo</a></p>`; return; }
  $("lista").innerHTML = secs.map((s) => espacioHTML(a, s, { wa, titulo: "h2" })).join("");
  conectar(a, $("lista"));
}

async function cargar() {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/albumes/${A.ALBUM_ID}?key=${firebaseConfig.apiKey}`;
  try {
    const r = await fetch(url);
    if (r.status === 404) { $("lista").innerHTML = `<p class="vacio">Las fotos todavía no están publicadas. <a href="./">Ver el paseo</a></p>`; return; }
    if (!r.ok) throw new Error(r.status === 403 ? "la base no deja leer el álbum (reglas)" : "la base contestó " + r.status);
    pintar(A.normalizar(A.documentoDeFirestore(await r.json())));
  } catch (e) {
    $("lista").innerHTML = `<p class="vacio">No se pudieron cargar las fotos: ${esc(e.message || e)}. <a href="">Reintentar</a> · <a href="./">Ver el paseo</a></p>`;
  }
}
cargar();
