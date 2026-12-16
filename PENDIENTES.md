# PENDIENTES

_Última actualización: diciembre de 2026._

## Estado del proyecto

| Fase | Estado |
|---|---|
| Plan, wireframes y referentes | ✅ Aprobado |
| Fase 1 — Sitio esencial | ✅ Construida, probada en local y subida a GitHub (rama `claude/quintanorte-cerveceria-site-as58s6`). **Solo comunicación y posicionamiento: sin precios, carrito ni domicilios** (16/12/2026) |
| Dominio `quintanortecerveceria.com` | ✅ Comprado en Cloudflare Registrar |
| Publicación en Cloudflare Pages | ⏳ En curso: ver pasos en DEPLOY.md |
| Fase 2 — Tienda y domicilios con Wompi | ⏳ Sin iniciar: espera aprobación |
| Fase 3 — Extras | ⏸️ No se construye sin aprobación |

Ya llegaron los logos, las tipografías y la ficha de la **Strong Belgian** (16/12/2026). Lo demás sigue abierto.
**Dónde entregar el material:** carpeta `material/` del repositorio (instrucciones en `material/README.md`):
una ficha por cerveza, `puntos-de-venta/puntos.csv`, `domicilios/zonas.csv`, logos en `marca/`.

## Prioridad para publicar (bloquean la salida a producción)

1. **Portafolio de cervezas** con % de alcohol (obligatorio por ley). Los precios no se publican en la fase 1.
2. **Número de WhatsApp** comercial (sin él, los pedidos no llegan a nadie).
3. **Textos legales** validados por el asesor (política de datos y términos).
4. **Primer despliegue en Cloudflare Pages** y base D1; **cuenta de Resend** y correo del equipo.
5. **Foto principal** del inicio y fotos de las cervezas.
6. **Misión, visión y valores** (aparecen en el inicio).

Lo demás se puede completar después de publicar.

Datos del negocio que faltan. En el sitio aparecen como marcadores amarillos `[[PENDIENTE: …]]`.
Cuando llegue un dato, se reemplaza en el archivo indicado y se marca aquí.
Para ver todos los marcadores: `grep -rn "PENDIENTE\|: null" src/`.

## Marca y diseño
- [x] Logo en el encabezado, pie de página y verificación de edad ("Logo simple-10")
- [ ] Favicon e imagen para compartir en redes con el logo real → `public/favicon.svg`, `public/og-default.png`
- [ ] Colores de marca → `src/styles/global.css` (bloque `@theme`). Los logos usan #9D574E, #B2734C, #DAA43A, #756767 y #F1EDDF: ¿son la paleta oficial?
- [ ] Tipografía Railroad Gothic: llegaron los archivos .otf, falta **confirmar la licencia de uso web** antes de usarla en el sitio (hoy los títulos usan Archivo, gratuita)
- [x] Amarillo de marca #DAA43A como color principal (botones, bandas y acentos)
- [ ] **Gallo y botella en vector original (SVG o AI)** → `material/marca/`. Hoy se usan versiones provisionales
      vectorizadas desde una captura pequeña (`src/assets/brand/gallo.svg`, `gallo-silueta.svg`, `botella.svg`);
      al llegar los originales se reemplazan con el mismo nombre. Incluir el gallo completo, con patas.
- [ ] Confirmar el uso de "La pola es nuestro norte" como frase principal del sitio
- [ ] Hashtag de marca → `src/config/site.ts` (`hashtag`)
- [ ] Misión, visión y valores → `src/config/site.ts` (`mission`, `vision`, `values`)
- [ ] Fotografías → `src/assets/` (sin menores ni consumo excesivo):
  - [ ] Foto principal del inicio (producto o brindis en evento)
  - [ ] Botellas en línea (bloque "Cervezas" del inicio)
  - [ ] Planta y tanques (bloque amarillo "La cervecería")
  - [ ] Bar aliado y evento/feria (tarjetas "Dónde nos ves")
  - [ ] Una foto por cerveza
  - [ ] Maestro cervecero, planta, comunidad / fiestas municipales
  - [ ] Fotos de eventos pasados
  - [ ] Grifo en bar aliado (/negocios)

## Datos generales → `src/config/site.ts` y variables de entorno
- [ ] Número de WhatsApp comercial → `PUBLIC_WHATSAPP_NUMBER`
- [ ] Correo de contacto (`site.email`) y correos del equipo (`EMAIL_TEAM`)
- [ ] Dirección de la cervecería en Girardota
- [ ] Horarios de atención
- [ ] Usuario de TikTok
- [ ] Año de fundación
- [ ] Razón social y NIT

## Cervezas → `src/content/beers/`
- [x] Strong Belgian: ficha completa publicada en `strong-belgian.md`
- [ ] Strong Belgian: fotos, ¿edición limitada? (precios y SKU reales solo para la fase 2)
- [ ] Resto del portafolio real: nombre, estilo, familia, **ABV (obligatorio)**, IBU, descripción, notas de cata, maridajes
- [ ] Formatos con precio (impuestos incluidos) y SKU
- [ ] Cuáles son ediciones limitadas y cuáles van destacadas en el inicio
- [ ] Medallas
- [ ] Borrar los archivos `cerveza-2.md` a `cerveza-4.md` de marcador cuando lleguen las demás cervezas

## Eventos → `src/content/events/`
- [ ] Próximos eventos (fecha, lugar, municipio, dirección, tipo)
- [ ] Eventos pasados con fotos

## Puntos de venta → `src/content/points/`
- [ ] Lista de puntos: nombre, tipo, municipio, dirección, Instagram, si tiene grifo → `material/puntos-de-venta/puntos.csv`
- [ ] Coordenadas (latitud, longitud) de cada punto para ubicarlo en el mapa (clic derecho en Google Maps)
- [ ] Borrar `pendiente-girardota.json`

## Domicilios → `src/content/zones/` (fase 2: la página está apagada en la fase 1)
- [ ] Día fijo de entrega en Copacabana, Barbosa y Bello
- [ ] Costo del domicilio por zona
- [ ] Pedido mínimo por zona
- [ ] Medios de pago aceptados (fase 1: contra entrega / transferencia)

## Club, negocios y maquila
- [ ] Beneficios del Club → `src/pages/club.astro` y `src/pages/index.astro`
- [ ] Condiciones para puntos aliados (comodato, volúmenes) y tiempo de respuesta → `src/pages/negocios.astro`
- [ ] Maquila: volumen mínimo, tiempos, condiciones de etiqueta → `src/pages/maquila.astro`

## Nosotros → `src/pages/nosotros.astro`
- [ ] Historia de origen
- [ ] Nombre y biografía del maestro cervecero
- [ ] Detalle del proceso e ingredientes
- [ ] Misión, visión y valores
- [ ] Qué hacen por la comunidad de Girardota

## Legal → `src/config/legal.ts`, `src/pages/legal/`
- [ ] Validación de las leyendas legales por el asesor
- [ ] ¿Agregar “Si vas a manejar, no tomes”? (`drivingNotice`)
- [ ] Texto completo de la Política de tratamiento de datos (Ley 1581 de 2012)
- [ ] Texto completo de Términos y condiciones de venta, domicilios, cambios y devoluciones
- [ ] Condiciones de alquiler de barril y chopera

## Cuentas y llaves (gratuitas; las crea el cliente)
- [x] Cuenta de Cloudflare y dominio
- [ ] Cloudflare Pages, D1 y Turnstile configurados
- [ ] Resend (correo)
- [ ] Google Analytics 4 → `PUBLIC_GA4_ID`
- [ ] Píxel de Meta → `PUBLIC_META_PIXEL_ID`
- [ ] Wompi, llaves de *sandbox* (fase 2)

## Decisiones abiertas
- [ ] ¿Iniciar la fase 2 (tienda con Wompi) o publicar primero la fase 1 con datos reales?
- [ ] ¿Incluir playlist “Así suena Quintanorte”? (no se construyó en fase 1)
- [ ] ¿Descuento por volumen en packs? ¿De cuánto?

## Resuelto
- [x] Acceso de Claude a GitHub reconectado y fase 1 subida (15/12/2026)
- [x] Dominio `quintanortecerveceria.com` comprado en Cloudflare; ya es el `SITE_URL` por defecto
