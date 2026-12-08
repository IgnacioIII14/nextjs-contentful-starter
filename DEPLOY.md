# Despliegue en Cloudflare Pages

Todo lo que se describe aquí funciona con los planes gratuitos de Cloudflare, Resend y Turnstile.
No hay que comprar nada para publicar el sitio en la URL gratuita `*.pages.dev`.

## 1. Crear el proyecto en Cloudflare Pages (conectado a GitHub)

1. Crea una cuenta gratuita en <https://dash.cloudflare.com>.
2. Ve a **Workers & Pages → Create → Pages → Connect to Git** y autoriza el repositorio de GitHub.
3. Configuración del build:
   | Campo | Valor |
   |---|---|
   | Production branch | `main` |
   | Framework preset | Astro |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Variable de entorno `NODE_VERSION` | `22` |
4. Nombre del proyecto: `quintanorte` → el sitio queda en `https://quintanorte.pages.dev`
   (si el nombre está tomado, Cloudflare propone otro: actualiza `SITE_URL`, ver punto 3).
5. Despliegue automático: cada *push* a `main` publica producción. Cada rama o *pull request*
   genera una URL de vista previa (`https://<rama>.quintanorte.pages.dev`).

Las vistas previas tienen `SITE_URL` de producción en el canonical: así Google no las indexa como
sitio aparte. Si quieres bloquear el acceso a las vistas previas, actívalo en
**Settings → General → Access policy** (Cloudflare Access, gratis hasta 50 usuarios).

## 2. Base de datos D1

Requiere [Wrangler](https://developers.cloudflare.com/workers/wrangler/) (ya viene en el proyecto).

```bash
npx wrangler login                 # abre el navegador para autorizar
npm run db:setup:remote            # 1.ª vez: crea la base y muestra el database_id
# Copia el database_id en wrangler.toml (reemplaza los ceros)
npm run db:setup:remote            # 2.ª vez: aplica las migraciones en producción
git commit -am "chore: set D1 database id" && git push
```

`wrangler.toml` declara el binding `DB`, así que Pages conecta la base sin pasos extra en el panel.
Para nuevas tablas o columnas: crea `migrations/0002_nombre.sql` y vuelve a correr `npm run db:setup:remote`.

Consultar datos (por ejemplo, inscritos al Club):

```bash
npx wrangler d1 execute quintanorte-db --remote --command "SELECT name, municipality, source, created_at FROM club_members ORDER BY created_at DESC LIMIT 20"
```

## 3. Variables de entorno

La lista completa está en [`.env.example`](.env.example).

**Públicas (build)**: en **Settings → Variables and Secrets**, tipo *Text*, para Production y Preview:

| Variable | Valor |
|---|---|
| `SITE_URL` | `https://quintanorte.pages.dev` (luego el dominio propio) |
| `PUBLIC_WHATSAPP_NUMBER` | Número comercial, p. ej. `573001234567` |
| `PUBLIC_GA4_ID` | `G-XXXXXXXXXX` |
| `PUBLIC_META_PIXEL_ID` | ID del píxel |
| `PUBLIC_TURNSTILE_SITE_KEY` | *Site key* de Turnstile |

**Secretas (funciones)**: tipo *Secret* (o `npx wrangler pages secret put NOMBRE`):

| Variable | De dónde sale |
|---|---|
| `TURNSTILE_SECRET_KEY` | Panel de Cloudflare → Turnstile → Add widget (dominio `quintanorte.pages.dev`) |
| `RESEND_API_KEY` | <https://resend.com> → API Keys (plan gratuito: 3.000 correos/mes) |
| `EMAIL_FROM` | Remitente verificado en Resend, p. ej. `Quintanorte <notificaciones@tudominio.com>` |
| `EMAIL_TEAM` | Correos del equipo separados por coma |
| `WOMPI_*` | Fase 2: llaves de *sandbox* del panel de Wompi |

> Si el proyecto usa `wrangler.toml` como configuración, Cloudflare puede marcar algunas
> variables del panel como de solo lectura. En ese caso, agrega las públicas en un bloque
> `[vars]` de `wrangler.toml` y deja las secretas en el panel. Verifica en el primer log del
> build que `SITE_URL` tenga el valor esperado.

Notas:
- Sin `RESEND_API_KEY` los formularios funcionan y guardan en D1, pero no envían correo.
- Mientras no tengan dominio, Resend solo permite enviar desde `onboarding@resend.dev`
  a la cuenta dueña. Con el dominio propio se verifica el remitente (registros DNS que da Resend).
- Cambiar una variable pública requiere un nuevo despliegue (**Deployments → Retry deployment**).

### Eventos que ya pasaron

El sitio es estático: un evento pasado se oculta en el navegador automáticamente, pero sale del
HTML en el siguiente despliegue. Para reconstruir a diario, crea un *Deploy hook* en
**Settings → Builds → Deploy hooks** y llámalo con una tarea programada (por ejemplo, un
GitHub Action con `schedule`). Opcional.

## 4. Conectar el dominio `quintanortecerveceria.com` (cuando esté recuperado)

1. **Agregar el sitio a Cloudflare**: en el panel, **Add a domain** → `quintanortecerveceria.com`
   → plan Free. Cloudflare copia los registros DNS actuales: revísalos (correo, verificaciones).
2. **Cambiar los nameservers**: en el registrador donde está el dominio, reemplaza los
   nameservers por los dos que indica Cloudflare (p. ej. `xxx.ns.cloudflare.com`).
   La propagación tarda de minutos a 24 horas; Cloudflare avisa por correo cuando está activo.
3. **Dominio personalizado en Pages**: **Workers & Pages → quintanorte → Custom domains →
   Set up a custom domain** → `quintanortecerveceria.com`. Repite con `www.quintanortecerveceria.com`.
4. **Redirigir www al dominio sin www**: **Rules → Redirect Rules → Create rule** →
   plantilla "Redirect from WWW to root" (301, conservar ruta y parámetros).
5. **HTTPS**: **SSL/TLS → Overview** en modo *Full (strict)* y **Edge Certificates →
   Always Use HTTPS** activado. Espera a que el certificado esté *Active*.
6. **Actualizar `SITE_URL`** a `https://quintanortecerveceria.com` en las variables de Pages y
   volver a desplegar: canonical, Open Graph, sitemap y robots.txt se actualizan solos.
7. Agregar el dominio al widget de Turnstile y verificar el dominio en Resend.
8. Registrar el sitio en Google Search Console y enviar `https://quintanortecerveceria.com/sitemap-index.xml`.

## 5. Plan B: si el dominio no se recupera

No hay que cambiar código. Opciones:

- Seguir en `https://quintanorte.pages.dev` (gratis, con HTTPS).
- Usar otro dominio (por ejemplo `quintanorte.com.co` o `cervezaquintanorte.com`): repetir los
  pasos 4.1 a 4.8 con ese dominio y poner su URL en `SITE_URL`.

Si el dominio original se recupera más tarde, se agrega como segundo dominio y se redirige
con una *Redirect Rule* al dominio que quede como principal.

## Checklist de salida a producción

- [ ] `npm run build` y `npm test` sin errores
- [ ] D1 creada y migrada en remoto
- [ ] Variables públicas y secretas configuradas (Production y Preview)
- [ ] Turnstile con llaves reales (no las de prueba)
- [ ] Prueba real de cada formulario: llega el correo y aparece en D1
- [ ] Sin marcadores `[[PENDIENTE]]` visibles (buscar en `src/`: `grep -r "PENDIENTE" src`)
- [ ] Textos legales validados por el asesor
