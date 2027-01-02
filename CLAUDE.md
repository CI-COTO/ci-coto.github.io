# Inicio — plataforma Somos Coto (Diseño & Contenidos)

Página principal de la plataforma: https://ci-coto.github.io/ (repo `CI-COTO/ci-coto.github.io`, GitHub Pages desde `main`).
Un solo `index.html` estático, sin build. Junta lo pendiente de las tres apps hermanas, que siguen siendo repos aparte:
- Carteleras: https://ci-coto.github.io/carteleras/ (`CI-COTO/carteleras`)
- Plantillas: https://ci-coto.github.io/plantillas/ (`CI-COTO/plantillas`)
- Reuniones: https://ci-coto.github.io/reuniones/ (`CI-COTO/reuniones`)

## Cómo trabajar acá
- Español rioplatense (voseo), trato amable. Cambios chicos y probados en el navegador.
- El repo es público: no subir datos internos ni secretos. Las API keys de Firebase que están en el archivo son las públicas de cada app web.
- Diseño (desde la v2.0): rojo oficial de Somos COTO `#E64535` (Pantone 2347 U), Montserrat + Dosis, tarjetas blancas con esquinas redondeadas y botones píldora (estilo "Panel semanal" de los bocetos de la v2.0).
- **Versión visible**: abajo a la izquierda, en blanco (`#app-version`), solo el número (ej.: `v2.00`). En cada cambio que se mergea, subir 0.01 y avisarle al usuario el número nuevo.
- **Fuentes propias**: Montserrat, Dosis, Roboto, Inter, Oswald y Permanent Marker salen de `/fuentes/fuentes.css` (carpeta `fuentes/` del repo `CI-COTO/ci-coto.github.io`), no de Google Fonts: hay computadoras que bloquean gstatic.com y las piezas salían en Times. No volver a enlazar Google Fonts.

## Llaves del navegador: `somoscoto.*` (v2.01)
- Hasta la v2.0 se llamaban `gastlyos.*`. `plataforma.js`, antes que nada, copia las que comparten las apps (lista `LLAVES`) y recuerda en `somoscoto.traido` qué copió: si una página vieja que quedó abierta cambia la llave vieja, se vuelve a traer. Las viejas quedan sin borrar; no escribirlas más.
- Lo propio de Plantillas (borradores, archivados, formularios, QR) lo muda Plantillas al abrirse. Si se suma una llave compartida que ya existía como `gastlyos.*`, ponerla en `LLAVES`.
- Las páginas cargan `plataforma.js?v=…` para que el navegador no use una copia vieja: subir ese número cuando una página dependa de un cambio nuevo.
- **Orden para publicar** si cambia algo compartido: primero este repo y, cuando ya esté en línea, Plantillas y Reuniones.

## Menú común: `plataforma.js` + `plataforma.css` (v1.01)
- Lo cargan las cuatro páginas (Inicio y las tres apps) con rutas absolutas `/plataforma.css` y `/plataforma.js`, y llaman a `Plataforma.montar({...})`. **Un cambio acá cambia el menú de todas**: probar las cuatro antes de mergear.
- Arma: menú lateral rojo (Inicio, Carteleras, Plantillas, Reuniones con contadores), campanita de avisos, nombre y foto (la foto se elige solo al tocar el ícono de la foto, nunca se abre sola; con su propio cuadro "¿Cómo te llamás?" y selector de fotos, salvo que la app pase `cambiarNombre`), botón para contraerlo a íconos (`somoscoto.pfMini`). En celular: barra roja arriba (marca, campanita, foto), barra blanca con las secciones de la app y menú de apps abajo.
- Opciones de `montar`: `app` ('ini' | 'car' | 'pla' | 'reu'); `subs` = cómo espejar las secciones propias de la app (`sel` de sus botones, `id`, `label`, `n`, `activo`): el menú copia texto/número/activo y al tocar hace click en el botón original (que la app deja escondido con `html.pf-on`); `ocultarSi()` (pantallas de ingreso); `cambiarNombre()`; `pedirNombre` (Inicio).
- Variables CSS para las apps: `--pf-izq` (ancho del menú), `--pf-arriba` (barras de arriba en celular o con el menú contraído), `--pf-abajo` (menú de abajo en celular). Clases en `<html>`: `pf-on`, `pf-mini`, `pf-off` (menú escondido).
- También ubica la versión de cada app (`#app-version`, `#pl-version`) abajo a la izquierda, en blanco.
- Los datos (contadores, avisos) se leen acá y se mandan a la página con el evento `pf:datos` (el Inicio arma sus tarjetas con eso).

## v2.0 (26/12/2026)
- **Menú común** (`plataforma.js` + `plataforma.css`): logo de Somos COTO y «Comunicación Interna» arriba; Inicio, Carteleras, Reuniones, Plantillas, **Valores** (solo con el usuario «Jony», etiqueta «Solo vos») y, separado, **Mails (HTML)** con etiqueta Beta para todos. Abajo, «¿Cómo se usa?» (abre `/guia/`) y el botón para contraer. La campanita y el usuario (foto + nombre, con su menú: Cambiar foto, Cambiar color, Cambiar nombre, Cambiar de usuario) van en una barra arriba a la derecha (`.pf-top`); en celular, en la barra roja. `--pf-arriba` suma esa barra.
- **Bienvenida** (Inicio, sin nombre): «¡Te damos la bienvenida!» con foto, nombre y color; o «Ya tengo cuenta» (solo el nombre, con sugerencias). Claves nuevas en el navegador: `somoscoto.miColor`, `somoscoto.perfilCambio`, `somoscoto.bienvenidaVista`. Se siguen usando `somoscoto.miNombre`, `somoscoto.miAvatar` y `somoscoto.avisosLeidos`.
- **Perfil en la nube**: `perfiles/{clave}` en el proyecto `plantillasform`, `{json, u}` como el resto (json = `{nombre, avatar, color, leidos}`; la clave es la de Plantillas: sin tildes, minúsculas y guiones). Guarda foto, color y **avisos leídos**, para que sigan a la persona en cualquier compu. Al abrir se une lo del navegador con lo de la nube (foto y color: lo más nuevo; leídos: la suma, se olvidan a los 60 días, máximo 400). Si la regla no está publicada (403), todo sigue con lo del navegador y no muestra errores. **No pisar perfiles (v2.02)**: `perfilTraer()` lee, combina y escribe con `currentDocument.updateTime`; si no pudo leer, no escribe y reintenta. Empezar y cambiar el nombre reservan el perfil con `exists=false`: si ya existe, se pregunta «¿es mía?» y se entra con ella. No escribir `perfiles` por fuera de `perfilEscribir()`. En el navegador: `somoscoto.perfilPend` (foto, color o nombre cambiados acá y sin subir) y `somoscoto.perfilDe` (de quién son la foto, el color y los leídos guardados). Regla (se publica a mano, dentro de `match /databases/{database}/documents` de `plantillasform`):
```
match /perfiles/{clave} {
  allow read: if true;
  allow create, update: if clave.matches('^[a-z0-9-]{1,40}$')
    && request.resource.data.keys().hasOnly(['json', 'u'])
    && request.resource.data.json is string
    && request.resource.data.json.size() < 50000
    && request.resource.data.u is string;
}
```
- **Color del usuario**: `--pf-yo` en `<html>` (subrayado del saludo, borde de la foto, franja de las tareas propias en Reuniones). Evento `pf:perfil` cuando cambia.
- **Valores** (`/valores/`): manual de marca de Somos COTO y sus 5 valores (logos del .AI de Jony en `valores/logos/`, animaciones en vector `somos-coto-animado.js` y `valores-animados.js`, PNG y secuencias de 125 cuadros PNG a 25 fps que se arman en el navegador). Solo con el usuario «Jony»: esconde, no protege. El texto de cada valor lo pasa Rocío (queda el lugar marcado).
- **¿Cómo se usa?** (`/guia/`): guía ilustrada de toda la plataforma con navegador de secciones. Las capturas están en `guia/img/` y como SVG adentro del HTML. Cada SVG lleva sus `id` con prefijo propio (`g1-`, `g2-`…): si se repiten, las sombras y los recortes desaparecen cuando el primero queda en una sección oculta.
- **Mails (HTML)**: la usan todos (se sacó `acceso()`); sigue en la lista `BETA` del menú.
- **Volver a la v1**: revertir el merge de la v2.0 en cada uno de los cuatro repos (los datos no cambiaron; la colección `perfiles` es nueva y la v1 no la usa).

## Mails (beta, v0.01): `mails/index.html` + `mails/mails.js` + `mails/eml.js`
- Se sube el **diseño entero** (sin cortar), se marcan los botones arrastrando sobre él y se pone el link de cada uno. Al bajar, `cortar()` parte el diseño en filas (una por botón, una por tramo entre botones) y `eml.js` arma el `.eml` con las imágenes adentro (cid). Los botones ocupan todo el ancho: no hay dos lado a lado.
- También entra un mail viejo (`.html` + sus imágenes): se unen en un solo diseño y las que tenían link quedan como botón. Varias imágenes sin `.html` se unen por orden de nombre.
- Medidas en px del mail (600 de ancho máximo); si el diseño mide 1200 o más, se guarda al doble (`k = 2`) para que se vea nítido. Los tramos muy altos se parten porque el Outlook clásico los recorta. Más de 2,5 MB pasa a JPG.
- Borradores y Archivados viven en IndexedDB (`somoscoto-mails`) de ese navegador; nada se sube. Bajar el `.eml` lo pasa a Archivados. No subir al repo ejemplos con links internos.
- Estructura probada en el Outlook de Coto: `X-Unsent: 1` (abre como borrador) y `multipart/related` con el HTML como **cuerpo** (nunca adjunto). No usar `data:` en el mail: Outlook no lo muestra (el `.html` que se baja sí lo usa, es para verlo en el navegador).
- Está en beta: aparece en el menú (lista `BETA` de `plataforma.js`) con su etiqueta, para todos desde la v2.0. Tiene su propia versión (`#app-version`).

## Qué muestra (solo lectura, por la API REST de Firestore)
- **Carteleras** (proyecto `calendario-cartelera`, colección `comunicaciones`): lo mismo que avisa Teams: falta SUBIR (atrasadas, hoy y próximos 7 días) y hay que DAR DE BAJA (publicadas, no bajadas, con `fechaHasta` vencida o en los próximos 7 días). También cuántas están en pantalla.
- **Plantillas** (proyecto `plantillasform`, colección `envios`): los envíos nuevos solo se pueden leer con la sesión de Jony que se abre en Plantillas (`somoscoto.envSes`, mismo navegador); "nuevo" = no está en `somoscoto.envVistos`. Sin esa sesión la tarjeta no muestra número.
- **Reuniones y Seguimiento** (v2.05; proyecto `plantillasform`, colección `reunion`, solo los documentos `v3-t-*`, con `listarV3()`): lo que tiene tareas sin terminar que vencen en los próximos 7 días o ya vencieron. Los documentos sin `v3` son de la versión anterior y no se cuentan.
- Se actualiza al abrir, cada minuto y al volver a la pestaña.

## Avisos (campanita)
- Cartelera atrasada, cartelera para subir hoy, cartelera para dar de baja; algo de Seguimiento editado o sumado por otra persona en los últimos 7 días (`por`, `porEl`, `creadoPor`); envío nuevo de Plantillas (solo Jony).
- Leído/no leído se guarda en el navegador: `somoscoto.avisosLeidos` (se olvida lo leído hace más de 60 días). No hay notificaciones push: solo se ven con la página abierta.

## Usuario (compartido con las apps)
- Mismo origen que las tres apps, así que comparten `localStorage`: nombre en `somoscoto.miNombre`, foto en `somoscoto.miAvatar` (imágenes en `/reuniones/avatares/<id>.jpg`).
- Ícono: `favicon.svg` (cuadrado rojo con casita), `favicon-32.png`, `apple-touch-icon.png`.

## Cómo probar
- Armar una carpeta que imite el sitio: los archivos de este repo en la raíz y los otros tres repos como subcarpetas (`carteleras/`, `plantillas/`, `reuniones/`, por ejemplo con enlaces simbólicos), servirla con `python3 -m http.server` y abrir `/`, `/carteleras/`, etc. Así funcionan las rutas absolutas `/plataforma.js` y `/reuniones/avatares/`.

## Seguimiento (v2.05)
- Botón propio en el menú, debajo de Reuniones: es una pantalla de esa misma página (`/reuniones/#seguimiento`). `montar` acepta `activo()` (qué botón va marcado) e `ir(app)` (la página atiende el toque sin recargar).
- En celular son 6 o 7 botones: la letra se achica sola.
- Orden para publicar: primero este repo y después Reuniones.
- La guía usa capturas `guia/img/reu-*.jpg`, hechas con datos de ejemplo.
