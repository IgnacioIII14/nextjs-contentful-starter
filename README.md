# Quintanorte Cervecería — sitio web

Sitio de Quintanorte Cervecería (Girardota, Antioquia). Astro + TypeScript + Tailwind CSS,
desplegado en Cloudflare Pages con Pages Functions y D1.

Documentos relacionados:
- [DEPLOY.md](DEPLOY.md): despliegue, base de datos, variables y dominio.
- [PENDIENTES.md](PENDIENTES.md): datos del negocio que faltan.

## Correr en local

Requisitos: Node.js 22 o superior.

```bash
npm install
cp .env.example .env          # variables del build
npm run dev                   # http://localhost:4321 (solo páginas)
```
