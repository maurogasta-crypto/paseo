// vistas.js — Lo que dibujan igual la portada y las páginas por espacio. Sello: vistas-1 (22-dic-2026).
//
// Hasta portada-11 y espacio-1 el visor de fotos y la tarjeta de cada espacio estaban copiados en los dos lados; ahora hay UNA copia, acá.
// No toca Firebase: recibe el álbum ya normalizado (album.js).
//
// · La tapa del video sale de `portadaDe`: la foto marcada con ☆ en el editor; si no hay, la primera foto de la parte; si no hay fotos,
//   un cuadro de la mitad del video. Antes era siempre el segundo 1, que en estos recorridos sale oscuro o movido, y la ☆ no hacía nada.
// · El nombre del espacio va ANTES del video (en el celular se veía el video sin saber de qué lugar era).
// · «Atrás» del teléfono cierra la foto ampliada, en vez de irse del sitio.
// · El enlace con # se vuelve a buscar cuando llega el álbum: los espacios no existen en la página hasta ese momento.
import * as A from "./album.js";

export const VERSION = "vistas-1";
const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ── El menú del celular: se cierra al elegir, al tocar afuera y con Escape ── */
const menu = document.querySelector("nav.menu details");
if (menu) {
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
}

/* ── El visor de fotos ── */
let lista = [], pos = 0, volverA = null;
const abierto = () => $("visor").classList.contains("abierto");
function abrir(fotos, i) {
  lista = fotos; pos = i; volverA = document.activeElement; pintarVisor();
  $("visor").classList.add("abierto"); document.body.style.overflow = "hidden"; $("vCerrar").focus();
  history.scrollRestoration = "manual"; // si la dirección tiene un #, «atrás» movería la página hasta ahí
  history.pushState({ visor: true }, "");
}
function ocultar() {
  $("visor").classList.remove("abierto"); $("vImg").removeAttribute("src"); document.body.style.overflow = "";
  if (volverA && volverA.focus) volverA.focus({ preventScroll: true });
}
/* Cerrar es volver atrás en el historial: el `popstate` oculta. Así no queda una entrada de más. */
const cerrar = () => { if (abierto()) history.back(); };
window.addEventListener("popstate", () => { if (abierto()) { ocultar(); setTimeout(() => { if (!abierto()) history.scrollRestoration = "auto"; }, 200); } });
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
  if (!abierto()) return;
  if (e.key === "Escape") cerrar(); else if (e.key === "ArrowLeft") mover(-1); else if (e.key === "ArrowRight") mover(1);
  else if (e.key === "Tab") { // el foco no se escapa a la página de atrás
    const bs = [$("vCerrar"), $("vAnt"), $("vSig")].filter((b) => !b.hidden), i = bs.indexOf(document.activeElement);
    e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus();
  }
});
let x0 = null;
$("visor").addEventListener("touchstart", (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
$("visor").addEventListener("touchend", (e) => {
  if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
});

/* ── WhatsApp ── */
const enlaceWa = (wa, texto) => (wa ? `https://wa.me/${wa}?text=${encodeURIComponent(texto)}` : "");
export const mensajeDe = (nombre) => `Hola, me interesa «${nombre}» del Paseo Primero de Mayo.`;

/* El número de respaldo, para que se pueda consultar aunque la base no conteste: el `telephone` de los datos estructurados de la página,
   el único lugar donde ya está escrito (el banco lo comprueba). Cuando llega el álbum, manda el suyo. */
export function waDeLaPagina() {
  try {
    const d = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    return A.whatsapp(d["@graph"].find((x) => x["@type"] === "LocalBusiness").telephone);
  } catch (_) { return ""; }
}
export function ponerWa(boton, wa, texto) { boton.hidden = !wa; if (wa) boton.href = enlaceWa(wa, texto); }

/* ── Un espacio ── */
// El texto alternativo de una foto: su título, y si no tiene, el espacio y el lugar (lo leen los buscadores y los lectores de pantalla)
const altDe = (m, s, i) => m.titulo || `${s.nombre}${s.ubicacion ? " (" + s.ubicacion + ")" : ""} · Paseo Primero de Mayo, foto ${i + 1}`;
const vertical = (m) => (m.tipo === "video" ? A.tapa(m, 640) : A.alta(m, 640));

/* `titulo` es la etiqueta del encabezado (h3 en la portada, h2 en la página del espacio); `pagina`, el enlace a la página propia. */
export function espacioHTML(a, s, { wa = "", titulo = "h3", pagina = "" } = {}) {
  const p = A.partesDe(a, s.id), tapa = A.portadaDe(a, s.id);
  const sup = s.comun ? "" : A.superficieTexto(s);
  const datos = [sup ? `<span>${esc(sup)}</span>` : "",
    !s.comun && s.estado ? `<span class="estado ${esc(s.estado)}">${esc(A.ESTADOS[s.estado])}</span>` : ""].join("");
  const acciones = [
    !s.comun && wa && s.estado !== "alquilado" ? `<a class="b chico oro" href="${esc(enlaceWa(wa, mensajeDe(s.nombre)))}" target="_blank" rel="noopener">Consultar por WhatsApp</a>` : "",
    pagina ? `<a class="b chico verde" href="${esc(pagina)}">Más sobre este espacio</a>` : ""].join("");
  const v = p.recorrido, iTapa = tapa ? Math.max(0, p.fotos.findIndex((m) => m.id === tapa.id)) : 0;
  const lado = v
    ? `<div class="lado"><video src="${esc(A.grande(v))}" poster="${esc(vertical(tapa))}" preload="none" playsinline controls aria-label="${esc(`${v.titulo || "Video"} · ${s.nombre}`)}"></video>${v.titulo ? `<p class="pie">${esc(v.titulo)}</p>` : ""}</div>`
    : p.fotos.length ? `<div class="lado"><button class="thumb alta" type="button" data-s="${esc(s.id)}" data-i="${iTapa}" aria-label="Ampliar foto de ${esc(s.nombre)}"><img src="${esc(vertical(p.fotos[iTapa]))}" alt="${esc(altDe(p.fotos[iTapa], s, iTapa))}" loading="lazy"></button></div>` : "";
  const fotos = p.fotos.length ? `<div class="fotos">${p.fotos.map((m, i) => `<button class="thumb" type="button" data-s="${esc(s.id)}" data-i="${i}" aria-label="Ampliar foto ${i + 1} de ${esc(s.nombre)}"><img src="${esc(A.mini(m, 480))}" alt="${esc(altDe(m, s, i))}" loading="lazy"></button>`).join("")}</div>` : "";
  return `<section class="espacio" id="e-${esc(s.id)}">
    <div class="fila${lado ? "" : " sin-lado"}">
      <div class="tit">${s.ubicacion ? `<p class="eti">${esc(s.ubicacion)}</p>` : ""}<${titulo} class="nombre">${esc(s.nombre)}</${titulo}></div>
      ${lado}
      <div class="cuerpo">
        ${s.descripcion ? `<p class="texto">${esc(s.descripcion)}</p>` : ""}
        ${datos ? `<p class="datos">${datos}</p>` : ""}
        ${acciones ? `<div class="botones">${acciones}</div>` : ""}
        ${fotos}
      </div>
    </div>
  </section>`;
}

/* Después de escribir los espacios en `caja`: las fotos se amplían, suena un video a la vez y el # de la dirección llega a su lugar. */
export function conectar(a, caja) {
  caja.querySelectorAll("button[data-s]").forEach((b) => b.addEventListener("click", () => abrir(A.partesDe(a, b.dataset.s).fotos, Number(b.dataset.i))));
  caja.addEventListener("play", (e) => { caja.querySelectorAll("video").forEach((v) => { if (v !== e.target) v.pause(); }); }, true);
  let destino = null;
  try { destino = location.hash.length > 1 ? $(decodeURIComponent(location.hash.slice(1))) : null; } catch (_) { /* un # mal escrito */ }
  if (destino) destino.scrollIntoView();
}
