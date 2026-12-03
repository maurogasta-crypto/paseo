// espacio.js — Lo que se trae del álbum en cada página de espacio (alquiler-*.html). Sello: espacio-1 (3-dic-2026).
//
// El TEXTO de cada página (título, qué es, para qué sirve, dónde queda) está escrito en su HTML: es lo que lee el buscador
// y es genérico a propósito (sin m² ni estados, para que no se desfase). Lo que puede cambiar —m², estado, descripción,
// video y fotos de cada parte— se trae del álbum igual que la portada: UN documento, albumes/general-flores, por la API
// REST de Firestore, sin SDK y sin sesión. Qué partes del álbum muestra cada página lo dice `data-secciones` del <body>
// (ids de album.js: s2 showroom, s4 primer piso, s3 y entrepiso depósitos, s5 piso superior).
// Si el álbum no llega, la página se lee igual (sólo falta la galería) y manda a la portada.
import * as A from "./album.js";
import { firebaseConfig } from "./firebase-init.js";

const VERSION = "espacio-1";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
if ($("sello")) $("sello").textContent = VERSION + " · " + A.VERSION;

/* ── El visor de fotos (el mismo de la portada) ── */
let lista = [], pos = 0, volverA = null;
function abrir(fotos, i) {
  lista = fotos; pos = i; volverA = document.activeElement; pintarVisor();
  $("visor").classList.add("abierto"); document.body.style.overflow = "hidden"; $("vCerrar").focus();
}
function cerrar() {
  $("visor").classList.remove("abierto"); $("vImg").removeAttribute("src"); document.body.style.overflow = "";
  if (volverA && volverA.focus) volverA.focus();
}
function pintarVisor() {
  const m = lista[pos];
  $("vImg").src = A.grande(m); $("vImg").alt = m.titulo || `Foto ${pos + 1}`;
  $("vNum").textContent = lista.length > 1 ? `${pos + 1} / ${lista.length}` : "";
  $("vAnt").hidden = $("vSig").hidden = lista.length < 2;
}
const mover = (p) => { if (lista.length > 1) { pos = (pos + p + lista.length) % lista.length; pintarVisor(); } };
$("vCerrar").onclick = cerrar; $("vAnt").onclick = () => mover(-1); $("vSig").onclick = () => mover(1);
$("visor").addEventListener("click", (e) => { if (e.target.id === "visor") cerrar(); });
document.addEventListener("keydown", (e) => {
  if (!$("visor").classList.contains("abierto")) return;
  if (e.key === "Escape") cerrar(); else if (e.key === "ArrowLeft") mover(-1); else if (e.key === "ArrowRight") mover(1);
});
let x0 = null;
$("visor").addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
$("visor").addEventListener("touchend", (e) => {
  if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
});

/* ── Lo que sale del álbum ── */
const altDe = (m, s, i) => m.titulo || `${s.nombre}${s.ubicacion ? " (" + s.ubicacion + ")" : ""} · Paseo Primero de Mayo, foto ${i + 1}`;
const video = (m, etiqueta) => `<video src="${esc(A.grande(m))}" poster="${esc(A.tapa(m, 540))}" preload="none" playsinline controls aria-label="${esc(etiqueta || m.titulo || "Video")}"></video>`;

function pintar(a) {
  const wa = A.whatsapp(a.contacto);
  const enlace = (texto) => wa ? `https://wa.me/${wa}?text=${encodeURIComponent(texto)}` : "";
  const ids = (document.body.dataset.secciones || "").split(",").map((x) => x.trim()).filter(Boolean);
  const secs = ids.map((id) => a.secciones[id] && a.secciones[id].visible ? { id, ...a.secciones[id] } : null).filter(Boolean);
  // Los botones «Consultar» de la cabecera y del final: con el nombre del espacio de esta página
  const nombre = document.body.dataset.nombre || (secs[0] && secs[0].nombre) || "un espacio";
  document.querySelectorAll("[data-wa]").forEach((b) => {
    if (!wa) return;
    b.href = enlace(`Hola, me interesa «${nombre}» del Paseo Primero de Mayo.`); b.hidden = false;
  });
  if ($("contactoTxt")) $("contactoTxt").textContent = a.contacto || "";
  if (!secs.length) { $("lista").innerHTML = `<p class="vacio">Las fotos de este espacio todavía no están publicadas. <a href="./">Ver el paseo</a></p>`; return; }
  $("lista").innerHTML = secs.map((s) => {
    const p = A.partesDe(a, s.id);
    const sup = !s.comun ? A.superficieTexto(s) : "";
    const datos = [sup ? `<span>${esc(sup)}</span>` : "", !s.comun && s.estado ? `<span class="estado ${esc(s.estado)}">${esc(A.ESTADOS[s.estado])}</span>` : "",
      !s.comun && wa && s.estado !== "alquilado" ? `<a class="consultar" href="${esc(enlace(`Hola, me interesa «${s.nombre}» del Paseo Primero de Mayo.`))}" target="_blank" rel="noopener">Consultar por este espacio →</a>` : ""].filter(Boolean).join("");
    const lado = p.recorrido
      ? `<div class="lado">${video(p.recorrido, `${p.recorrido.titulo || "Video"} · ${s.nombre}`)}${p.recorrido.titulo ? `<p class="pie">${esc(p.recorrido.titulo)}</p>` : ""}</div>`
      : p.fotos.length ? `<div class="lado"><button class="thumb alta" type="button" data-s="${esc(s.id)}" data-i="0" aria-label="Ampliar foto de ${esc(s.nombre)}"><img src="${esc(A.alta(p.fotos[0], 540))}" alt="${esc(altDe(p.fotos[0], s, 0))}" loading="lazy"></button></div>` : "";
    const fotos = p.fotos.length ? `<div class="fotos">${p.fotos.map((m, i) => `<button class="thumb" type="button" data-s="${esc(s.id)}" data-i="${i}" aria-label="Ampliar foto ${i + 1} de ${esc(s.nombre)}"><img src="${esc(A.mini(m, 480))}" alt="${esc(altDe(m, s, i))}" loading="lazy"></button>`).join("")}</div>` : "";
    return `<section class="espacio" id="e-${esc(s.id)}">
      <div class="fila">${lado}
        <div class="cuerpo">
          ${s.ubicacion ? `<p class="eti">${esc(s.ubicacion)}</p>` : ""}
          <h2 class="serif" style="margin:0;font-size:clamp(30px,4.4vw,44px);line-height:1.05">${esc(s.nombre)}</h2>
          ${s.descripcion ? `<p class="texto">${esc(s.descripcion)}</p>` : ""}
          ${datos ? `<p class="datos">${datos}</p>` : ""}
          ${fotos}
        </div>
      </div>
    </section>`;
  }).join("");
  $("lista").querySelectorAll("button[data-s]").forEach((b) => b.addEventListener("click", () => abrir(A.partesDe(a, b.dataset.s).fotos, Number(b.dataset.i))));
  $("lista").addEventListener("play", (e) => { document.querySelectorAll("#lista video").forEach((v) => { if (v !== e.target) v.pause(); }); }, true);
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
