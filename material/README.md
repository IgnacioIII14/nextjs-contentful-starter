# Material para el sitio web

Aquí se deposita todo lo que el sitio necesita: logos, fotos y datos del negocio.
Esta carpeta **no se publica**: el desarrollador toma el material, optimiza las imágenes
y lo pasa al sitio. Cuando algo se usa, se marca como resuelto en `PENDIENTES.md`.

## Cómo subir archivos (sin instalar nada)

1. En GitHub, abre el repositorio y entra a la carpeta (por ejemplo `material/cervezas`).
2. **Add file → Upload files**, arrastra los archivos y escribe una nota corta.
3. Elige **Commit directly to the `claude/quintanorte-cerveceria-site-as58s6` branch**
   (o la rama que les indique el desarrollador) y guarda.

Para crear una carpeta nueva: **Add file → Create new file** y escribe
`nombre-carpeta/ficha.md`; GitHub crea la carpeta.

## Qué va en cada carpeta

| Carpeta | Contenido |
|---|---|
| `marca/` | Logo, colores, tipografías, manual de marca |
| `cervezas/` | Una carpeta por cerveza: `ficha.md` con los datos + fotos |
| `eventos/` | Una carpeta por evento: `ficha.md` + fotos |
| `puntos-de-venta/` | `puntos.csv` (se edita en Excel o Google Sheets) + fotos opcionales |
| `domicilios/` | `zonas.csv`: días, costo y pedido mínimo por zona |
| `nosotros/` | Historia, maestro cervecero, misión y valores, fotos de la planta |
| `legal/` | Textos legales validados por el asesor, razón social y NIT |

## Reglas para las fotos

- **Tamaño**: lo más grande posible (mínimo 2000 px en el lado largo). JPG o PNG; no capturas de pantalla de Instagram.
- **Nombres**: en minúsculas, sin acentos ni espacios: `pale-ale-botella-frente.jpg`.
- **Obligatorio por ley**: ninguna foto puede mostrar menores de edad ni consumo excesivo,
  ni dirigirse a menores.
- **Derechos**: solo fotos propias o con permiso del fotógrafo. Si hay personas
  reconocibles, deben haber autorizado el uso de su imagen.
- Fotos de producto: fondo limpio, buena luz, la etiqueta legible. Ideal: una vertical (4:5)
  y una horizontal (16:9) por cerveza.

## Si un dato no se sabe

Déjalo vacío o escribe `PENDIENTE`. Nunca se inventa un dato (sobre todo el % de alcohol y los precios).
