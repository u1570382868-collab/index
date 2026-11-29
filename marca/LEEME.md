# El logo

El logo es la C y el punto con los que Carmen firma sus cuadros. Salen de su firma en “Orilla viva” (la foto `orilla-viva-03.jpg`), pasada a trazo vectorial y limpiada sin cambiar el gesto, con la punta arriba, la panza gruesa y la cola hacia la derecha. El punto es el de la i de su firma. Pelayo lo eligió el 29 de noviembre de 2026.

## Dónde va cada versión

- **En la web, en Google y en la pestaña del navegador** va la C en azul sin fondo (`public/favicon.svg`). Si el navegador está en modo oscuro, se pinta en crema para que se vea sobre la barra oscura. El `favicon.ico` lleva la misma C sobre blanco, en 16, 32 y 48 px, para los navegadores que no leen el SVG.
- **En la cabecera y en el pie de la web** va la misma C, dibujada en la página con `src/components/Firma.astro`. Arriba, en azul junto al nombre, y en el pie, en crema sobre el fondo oscuro, como firma en sus cuadros.
- **En el móvil, en el perfil de Google Maps y en los perfiles** va la C en crema sobre azul (`public/apple-touch-icon.png`, `public/icono-192.png`, `public/icono-512.png` y `perfil-720.png`), porque esos sitios piden una imagen con fondo.

## Archivos de esta carpeta

- `c-firma-azul.svg`, la C en azul sin fondo, para fondos claros.
- `c-firma-crema-sobre-azul.svg`, la versión con fondo.
- `perfil-720.png`, la versión con fondo en 720 × 720 px, para subirla a perfiles (Google, Instagram o WhatsApp).

## Colores

- Azul `#3D4E58`, el de los botones de la web, sacado de sus marinas.
- Crema `#D8C8A4`, medido en la pintura de la firma.

## Si se cambia

Google tarda días o semanas en cambiar el icono que enseña junto a la web, así que conviene no tocarlo a menudo. Si se cambia, hay que sustituir los iconos de `public/` y subir `perfil-720.png` al perfil de Google.
