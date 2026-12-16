# Quintanorte Cervecería — sitio web

Sitio de Quintanorte Cervecería (Girardota, Antioquia). Astro + TypeScript + Tailwind CSS,
desplegado en Cloudflare Pages con Pages Functions (Workers) y Cloudflare D1.

- [DEPLOY.md](DEPLOY.md): despliegue, base de datos, variables y dominio.
- [PENDIENTES.md](PENDIENTES.md): datos del negocio que faltan.

## Correr en local

Requisitos: Node.js 22 o superior.

```bash
npm install
cp .env.example .env              # variables del build (SITE_URL, PUBLIC_*)
cp .env.example .dev.vars         # variables de las funciones en local (no se suben a git)
npm run dev                       # solo páginas: http://localhost:4321
```

Para probar también los formularios y la base de datos (Pages Functions + D1 local):

```bash
npm run db:setup:local            # crea las tablas en una base SQLite local
npm run preview                   # build + Cloudflare local: http://localhost:8788
```

En local se usan las llaves de prueba de Turnstile (siempre aprueban) y, si no hay
`RESEND_API_KEY`, los correos no se envían: se escriben en la consola.

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Astro |
| `npm run build` | Revisa tipos (`astro check` + funciones) y genera `dist/` |
| `npm run preview` | Build + `wrangler pages dev` con funciones y D1 local |
| `npm test` | Pruebas de las funciones de servidor (Vitest) |
| `npm run db:setup:local` / `db:setup:remote` | Crea/migra la base D1 |

## Cómo editar el contenido (sin tocar código)

Todo el contenido está en `src/content/`. Cada carpeta tiene un archivo `_plantilla`
(o `plantilla.md` en eventos) para copiar. Al guardar y hacer *push* a `main`,
Cloudflare publica el sitio en 1–2 minutos. Si un archivo tiene un error
(por ejemplo, falta el % de alcohol), el build falla y dice qué campo revisar.

**Regla de oro:** si no tienes un dato, no lo inventes. Usa `null` en números y precios,
o el texto `[[PENDIENTE: lo que falta]]`. El sitio lo muestra resaltado en amarillo.

### Cervezas — `src/content/beers/*.md`

Un archivo por cerveza. El nombre del archivo y el `slug` definen la URL (`/cervezas/slug`).

| Campo | Qué es |
|---|---|
| `name`, `style`, `description` | Nombre, estilo y descripción corta |
| `slug` | URL, en minúsculas, sin acentos, con guiones |
| `family` | `lager`, `ale`, `oscura` o `especial` (filtros del catálogo) |
| `abv` | % de alcohol. **Obligatorio por ley** antes de publicar datos reales |
| `ibu` | Amargor |
| `tastingNotes`, `pairing` | Listas: notas de cata y maridajes |
| `formats` | Formatos: `type` (botella, lata, barril, pack), `ml`, `priceCOP` (con impuestos), `sku`, `available` |
| `limitedEdition` | `true` muestra la etiqueta "Edición limitada" y la destaca en el inicio |
| `featured`, `order` | Aparece en el inicio / orden en el listado |
| `medals` | Lista de medallas: `competition`, `award`, `year` |
| `image`, `imageAlt` | Foto en `src/assets/cervezas/` (ruta relativa) y su descripción |

El texto debajo de `---` es la descripción larga de la ficha.

### Eventos — `src/content/events/*.md`

Copia `plantilla.md` y quita la línea `draft: true`. Campos: `title`, `date`
(`2027-01-15T14:00:00-05:00`), `endDate` opcional, `venue`, `municipality`, `address`,
`mapUrl` (enlace de Google Maps), `type` (`municipal`, `festival`, `masivo`, `propio`),
`description`, `image` y `gallery` (fotos para eventos pasados).
Los eventos se ordenan solos en "Próximos" y "Pasados".

### Puntos de venta — `src/content/points/*.json`

Campos: `name`, `type` (`bar`, `restaurante`, `tienda`), `municipality`, `address`,
`mapUrl` (opcional; si falta se arma un enlace de Google Maps), `instagram` (opcional), `hasTap`,
`lat` y `lng` (opcionales, números).
Girardota aparece siempre primero. Borra `pendiente-girardota.json` cuando agregues puntos reales.

**Mapa:** un punto aparece en el mapa de /donde-encontrarnos cuando tiene coordenadas.
Para obtenerlas: en Google Maps, clic derecho sobre el lugar exacto → clic en los números
(se copian, por ejemplo `6.37912, -75.44731`) → `"lat": 6.37912, "lng": -75.44731`.
Si no hay `lat`/`lng`, el sitio intenta leerlas del enlace largo de Google Maps
(`.../@6.37,-75.44,17z` o `...!3d6.37!4d-75.44`); los enlaces cortos `maps.app.goo.gl` no las traen.
"Cómo llegar" abre la ruta en Google Maps; el mapa usa OpenStreetMap (gratis, sin clave de API).

## Fases y funciones de venta — `src/config/features.ts`

La fase 1 es solo comunicación y posicionamiento: `features.shop = false` oculta precios,
carrito, "Agregar al pedido", el menú Domicilios y las ofertas en los datos estructurados.
La página de domicilios está en `src/pages/_domicilios.astro` (el "_" la deja sin publicar).
Para la fase 2 (con aprobación): `shop: true` y renombrar el archivo a `domicilios.astro`.

## Material del negocio — `material/`

Carpeta para recibir logos, fotos y datos (fichas de cerveza, `puntos.csv`, `zonas.csv`).
No se publica: el material se revisa, las fotos se optimizan y se pasan a `src/`. Ver `material/README.md`.

### Zonas de domicilio — `src/content/zones/*.json`

Campos: `name`, `municipalities`, `deliveryDays`, `feeCOP`, `minOrderCOP`, `order`, `notes`.
Estos valores alimentan la tabla de /domicilios, el carrito y (fase 2) la validación del checkout.

### Productos de tienda (fase 2) — `src/content/products/*.md`

Campos: `name`, `slug`, `type` (`pack`, `barril`, `regalo`, `club`), `contents`, `priceCOP`, `sku`, `available`, `image`.

## Configuración en un solo lugar

| Archivo | Qué contiene |
|---|---|
| `src/config/site.ts` | Nombre, dirección, horarios, redes, hashtag, año de fundación, barra de avisos, menú |
| `src/config/legal.ts` | Leyendas legales (a validar con el asesor), días de la verificación de edad |
| `src/styles/global.css` | **Tokens de diseño**: colores y tipografías (bloque `@theme`) |
| `src/lib/whatsapp.ts` | Mensajes prellenados de WhatsApp por página |
| `.env` / Cloudflare | `SITE_URL`, WhatsApp, GA4, píxel de Meta, Turnstile, Resend, Wompi |

## Funcionalidades clave

- **Verificación de edad**: ventana al entrar; se recuerda 30 días. Si responde "Soy menor", se elimina el contenido de la página.
- **Cookies y analítica**: GA4 (Consent Mode v2) y píxel de Meta solo cargan tras aceptar.
  Eventos: `click_whatsapp`, `join_club`, `b2b_lead`, `maquila_lead`, `add_to_cart`,
  `begin_checkout` (envío del pedido por WhatsApp en fase 1) y `purchase` (fase 2).
- **Carrito a WhatsApp**: el pedido se arma en la web y se envía como mensaje prellenado.
- **Formularios** (Club, Negocios, Maquila): validación en navegador y servidor, Turnstile,
  campo trampa anti-bots, casilla de datos sin marcar, guardado en D1 con `consent_at` y
  `source` (lee `?src=` de la URL, útil para QR de eventos: `/club?src=feria-girardota`),
  correo al equipo y enlace de WhatsApp.
- **SEO**: metadatos por página, Open Graph, `sitemap-index.xml`, `robots.txt`, schema.org
  (Brewery, Product, Event). Todo usa `SITE_URL`.

## Estructura

```
src/
  config/        site.ts, legal.ts
  content/       beers, events, points, zones, products (contenido editable)
  components/    Header, Footer, AgeGate, CookieConsent, CartDrawer, BeerCard, form/…
  layouts/       Base.astro, Legal.astro
  lib/           order (zonas y mínimos), validation, analytics, cart, schema, whatsapp
  pages/         rutas del sitio (URLs en español, sin acentos)
functions/       Pages Functions (/api/*) y utilidades de servidor
migrations/      SQL de D1
tests/           pruebas Vitest
```
