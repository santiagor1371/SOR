# SOR — Lo que nunca he podido decir

Web personal con identidad gótica underground, monograma SOR y fotografía de una ventana gótica.

## Archivos
- `index.html`: estructura de la página y editor público.
- `styles.css`: diseño responsive.
- `script.js`: conexión REST con Supabase, lectura y publicación de escritos.
- `assets/`: logo y fotografía de portada.

## Supabase
La web consulta y publica en la tabla `public.posts`. La tabla debe tener estas columnas:
- `id`: uuid, clave primaria, con valor predeterminado.
- `created_at`: timestamptz, valor predeterminado `now()`.
- `title`: text.
- `body`: text.
- `autor`: text.
- `tag`: text.

Row Level Security (RLS) debe estar activado. Crea una política SELECT para `public` con condición `true`, y una política INSERT para `anon` y `authenticated` con comprobación `true`. Habilita Data API para el esquema `public` y la tabla `posts`.

La clave publishable se utiliza en el navegador; nunca incluyas una secret key en estos archivos. La publicación es abierta: cualquier visitante puede enviar escritos.

Si la tabla está vacía, la web inserta una sola vez los tres textos originales como contenido inicial.

## GitHub Pages
En Settings → Pages, selecciona Deploy from a branch, `main` y `/root`. Todo lo publicado en GitHub Pages será público.
