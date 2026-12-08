---
name: Nombre de la cerveza
slug: nombre-de-la-cerveza   # minúsculas, sin acentos, con guiones
style: American Pale Ale
family: ale                  # lager | ale | oscura | especial
abv: 5.2                     # % de alcohol (obligatorio por ley)
ibu: 35
description: Una o dos frases que vendan la cerveza.
tastingNotes: [Cítrico, Pino, Caramelo]
pairing: [Hamburguesa, Chicharrón, Quesos maduros]
formats:
  - type: botella            # botella | lata | barril | pack
    ml: 330
    priceCOP: 12000          # precio con impuestos incluidos
    sku: QN-PA-330
    available: true
  - type: pack
    ml: 1980
    label: Six pack 330 ml
    priceCOP: 65000
    sku: QN-PA-6P
    available: true
limitedEdition: false
featured: true               # aparece en el inicio
order: 1                     # orden en el listado
medals:
  - competition: Copa Cervecera
    award: Medalla de plata
    year: 2025
# image: ../../assets/cervezas/nombre.jpg
# imageAlt: Botella de ... sobre mesa de madera
---

Texto largo opcional: historia, ingredientes, cómo servirla.
