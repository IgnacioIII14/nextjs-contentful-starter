# Puntos de venta

Llena `puntos.csv` (se abre en Excel o Google Sheets; guárdalo como CSV). Una fila por punto.

| Columna | Qué poner |
|---|---|
| `nombre` | Nombre del bar, restaurante o tienda |
| `tipo` | `bar`, `restaurante` o `tienda` |
| `municipio` | Girardota, Copacabana, Barbosa, Bello, Medellín… |
| `direccion` | Dirección como la escribiría un cliente |
| `enlace_google_maps` | En Google Maps, busca el negocio → **Compartir → Copiar vínculo** |
| `latitud`, `longitud` | En Google Maps, **clic derecho sobre el punto exacto** → clic en los números (se copian, ej. `6.37912, -75.44731`): el primero es latitud, el segundo longitud |
| `instagram` | Enlace al perfil (opcional) |
| `tiene_grifo` | `si` o `no` |

La latitud y la longitud ubican el punto en el mapa del sitio. Sin ellas, el punto aparece
en la lista con su botón "Cómo llegar", pero no en el mapa.
