# Paseo Primero de Mayo · General Flores

Los locales y espacios para alquilar del Paseo Primero de Mayo, con fotos y
videos de cada parte del edificio.

- **Sitio:** https://maurogasta-crypto.github.io/paseo/
- **Editor:** https://maurogasta-crypto.github.io/paseo/admin.html
- **Diagnóstico:** https://maurogasta-crypto.github.io/paseo/diagnostico.html

## Cómo se carga

1. Entrar al editor con la cuenta de la base.
2. **Las partes del local**: agregar cada una («Planta baja · showroom»,
   «Primer piso · oficinas»…), con su descripción, superficie en m² y estado
   (disponible, reservado, alquilado). ▲▼ las ordena; «Ocultar» la saca de la
   vista del público sin borrarla.
3. **Subir**: elegir la parte, y después 📷 sacar con la cámara o 🖼 elegir
   archivos (fotos y videos, varios a la vez). Se suben recién al tocar
   «Subir», con una barra por archivo.
4. En cada foto o video: título, pie de foto, ◀▶ para ordenar, mover a otra
   parte, ★ foto grande de la portada, ☆ la que representa a esa parte, ✕
   sacar del álbum.

Lo que se cambia se ve en el sitio al recargar. Si dos personas cargan a la
vez, no se pisan: cada cambio escribe sólo lo suyo y el editor muestra en vivo
lo que sube el otro.

## Dominio propio

**`paseoprimerodemayo.com`**, comprado el 22-nov-2026 en Spaceship (titularidad: ficha `titularidad-paseo` del panel).
Los nameservers son los de Spaceship y los registros apuntan a GitHub Pages:

| Tipo | Host | Valor |
|---|---|---|
| A | `@` | `185.199.108.153` · `185.199.109.153` · `185.199.110.153` · `185.199.111.153` |
| CNAME | `www` | `maurogasta-crypto.github.io` |
| TXT | `_github-pages-challenge-maurogasta-crypto` | el código que da GitHub al verificar el dominio |

El dominio se carga en **Settings → Pages → Custom domain** del repo, con «Enforce HTTPS». Al guardarlo (22-nov)
GitHub creó el archivo **`CNAME`** en la raíz (`paseoprimerodemayo.com`): **no se borra**. En Settings → Pages la
fuente figura como «Deploy from a branch» (`main`, raíz), y con esa fuente el dominio vive en ese archivo. Las direcciones de
`github.io/paseo/` pasan solas al dominio. La portada lee la base por REST y la base contesta desde el dominio
(probado el 22-nov); los enlaces son relativos, así que no hay que cambiar nada del código.

## Buscadores (portada-9, 22-nov-2026)

Lo que la página le da a Google para que aparezca al buscar alquiler de oficinas, coworking, local, depósito o salones en Montevideo:

- **Título y descripción** con esas palabras, la ciudad y el lugar (Av. General Flores, plaza Primero de Mayo, Palacio Legislativo).
- **`canonical`** a `https://paseoprimerodemayo.com/` (una sola dirección aunque se entre por `www`, `http` o `github.io`).
- **Vista previa al compartir** (Open Graph): la fachada de la propuesta en 1200×630, de nuestra cuenta de Cloudinary. Es la **única foto fija** de la página
  (WhatsApp y Facebook no corren el JavaScript): si cambia la fachada del álbum, se cambia a mano en `index.html` y `sitemap.xml`.
- **Datos estructurados** (schema.org `LocalBusiness`: nombre, dirección, Montevideo, el WhatsApp autorizado, qué se alquila).
- **Texto fijo** «Qué se puede alquilar» y una línea bajo el título: el buscador los lee aunque no corra el JavaScript. **Genéricos a propósito**: sin m², estados
  ni precios, que viven en el álbum y cambiarían sin que nadie toque la página.
- **Texto alternativo** en todas las fotos (su título o, si no tiene, el espacio y el lugar).
- `robots.txt` deja leer todo (el editor y el diagnóstico **no** se tapan ahí: llevan `noindex` y el buscador tiene que poder leerlo) y nombra `sitemap.xml`.

Lo que **no** está en el código y hace Mauro: Google Search Console (verificar el dominio con un TXT en Spaceship, mandar el sitemap, pedir la indexación),
Perfil de Empresa de Google (para salir en Maps) y avisos en portales que enlacen al sitio. Al cambiar algo importante de la portada, sube `lastmod` del sitemap.

## Mapa de archivos

| Archivo | Sello | Qué es |
|---|---|---|
| `index.html` | `portada-12` | La portada pública: la **propuesta del lienzo** «Paseo Primero de Mayo — Espacios» (21-nov), pasada entera el 22-nov a pedido de Mauro (convocatoria abierta, dos maneras de ser parte, los espacios con su video general y sus fotos, condiciones, contacto por WhatsApp y la fachada que se propone). Lee el álbum por la API REST, sin SDK ni sesión: los textos generales viven en la página; los espacios, en el álbum. Desde `portada-9`, preparada para los buscadores (ver «Buscadores»). Desde `portada-10` (27-nov), **los espacios no muestran los videos chicos de cada ambiente**: sólo el video general (el recorrido) y las fotos; sigue el video de la entrada en la cabecera (el editor sigue aceptando videos) |
| `alquiler-showroom.html` · `alquiler-oficinas.html` · `alquiler-deposito.html` · `alquiler-salones.html` | `pagina-2` | **Una página por tipo de espacio** (3-dic-2026, para que el buscador las tome por separado y cada anuncio apunte a la suya): título, descripción, h1, canonical, vista previa y datos estructurados propios; el texto fijo (qué es, para qué sirve, dónde queda, cómo se alquila) es de la página y **no lleva m² ni estados**. El video, las fotos, los m², el estado y la descripción salen del álbum (`espacio.js`). Showroom = `s2`; oficinas y coworking = `s4` (primer piso); depósito = `s3` + `entrepiso`; salones = `s5` (piso superior). Misma cabecera, menú y pie en las cuatro (el banco lo comprueba) |
| `vistas.js` | `vistas-1` | Lo que la portada y las páginas por espacio dibujan igual (22-dic-2026, antes copiado en las dos): el visor de fotos («atrás» lo cierra), la tarjeta de cada espacio, el menú del celular y el WhatsApp de respaldo (el `telephone` de los datos estructurados, para que se pueda consultar aunque la base no conteste) |
| `404.html` | `perdida-1` | Lo que se ve en una dirección que no existe, con los enlaces a los espacios y al contacto |
| `espacio.js` | `espacio-2` | Lo que las páginas por espacio traen del álbum (REST, sin SDK ni sesión, como la portada): qué partes muestra cada una lo dice `data-secciones` de su `<body>`; el botón de WhatsApp con el nombre del espacio |
| `paginas.css` | `paginas-2` | El estilo de la portada sin lo que sólo usa ella (cabecera con foto, cifras, «dos maneras»); si cambia un color o una medida allá, cambia acá a mano |
| `robots.txt` · `sitemap.xml` · `favicon.svg` | — | Para los buscadores: deja leer todo y nombra el sitemap (la portada y las cuatro páginas por espacio, en el dominio); el ícono de la pestaña y del resultado de Google |
| `fachada-fondo.jpg` | — | La foto del frente que usaba de fondo la portada 2 a 7; **ya no se usa** (la portada 8 toma la fachada propuesta del álbum) |
| `admin.html` | `admin-3` | El editor (cada parte tiene «Línea de arriba» y «Área común»; «Avisar algo» manda una observación con fotos por Timón) |
| `diagnostico.html` | `diag-1` | Qué anda y qué no; no depende del núcleo |
| `album.js` | `album-3` | La forma del álbum y todo lo que se calcula de ella (también `partesDe`, `whatsapp`, `tapa`, `alta`). Sin navegador ni Firebase |
| `nucleo.js` | `nucleo-1` | Lo que comparten las pantallas: errores con causa, el ojo 👁, achicar y subir a Cloudinary |
| `firebase-init.js` | `init-1` | El único contacto con el SDK de Firebase, cargado diferido |
| `firestore.rules` | v3 | La plantilla de las reglas (UID como marcadores, con la sonda) |
| `pruebas.mjs` | — | El banco: `node pruebas.mjs` (40 casos, sin npm ni red; ocho son de los buscadores y las páginas por espacio) |
| `.github/workflows/pages.yml` | — | Publica en GitHub Pages en cada push a `main` |

## La forma del álbum

Un documento, `albumes/general-flores` de `pruebas-db555`:

```
titulo, subtitulo, descripcion, contacto
portada                  id del medio que va grande arriba
secciones.<id>           { nombre, orden, visible, descripcion, superficie, estado, portada,
                           ubicacion (la línea de arriba), comun (área común: no se alquila) }
medios.<id>              { seccion, orden, tipo: foto|video, url, titulo, detalle, creadoEn }
actualizadoEn, actualizadoPor
```

La **tapa** del recorrido (lo que se ve antes de tocar ▶) es la foto marcada con ☆; si no hay, la primera foto de la parte; si no hay fotos, la mitad del video.

En una parte, el **primer video** es su recorrido; las fotos van en la grilla; los **demás videos** son
«cada ambiente por separado», con su título (así el primer piso muestra sus 10 ambientes). La parte
oculta **«Portada»** guarda el video de la entrada y la foto de la fachada propuesta (`portada` del álbum).
El contacto es texto (hoy «Mauro Gastaldello · WhatsApp 099 696 333»): la portada saca de ahí el número
para WhatsApp (`whatsapp`, que agrega el 598).

**Qué hay cargado (22-nov-2026):** Showroom (video + 6 fotos, y el video que ya estaba), Galería y acceso
(área común: video + 2 fotos), Depósito (6 fotos), Primer piso (recorrido + 11 fotos + 10 ambientes),
Depósito de entrepiso (al final del primer piso, después de las oficinas; en el lienzo figuraba como
«Galpón»: video) y Piso superior (= segundo piso: recorrido + 8 fotos). Salió del lienzo de Mauro: los
archivos se bajaron de ahí y se subieron a Cloudinary (etiqueta `propuesta-21nov`), sin las tapas de los
videos, que Cloudinary saca del video mismo.

El detalle, con el porqué, está comentado arriba de `album.js`.

## Reglas

Leer un álbum por su id: cualquiera. Listar: Mauro y el agente. Escribir: Mauro y el
agente. `_historial`: se crea y se lee, nunca se edita ni se borra. Todo lo
demás, cerrado. Se publican desde el panel (Sitios → paseo), que reemplaza los
marcadores por los UID de verdad.
