# Inicio — plataforma Somos Coto (Diseño & Contenidos)

Página principal de la plataforma: https://ci-coto.github.io/ (repo `CI-COTO/ci-coto.github.io`, GitHub Pages desde `main`).
Un solo `index.html` estático, sin build. Junta lo pendiente de las tres apps hermanas, que siguen siendo repos aparte:
- Carteleras: https://ci-coto.github.io/carteleras/ (`CI-COTO/carteleras`)
- Plantillas: https://ci-coto.github.io/plantillas/ (`CI-COTO/plantillas`)
- Reuniones: https://ci-coto.github.io/reuniones/ (`CI-COTO/reuniones`)

## Cómo trabajar acá
- Español rioplatense (voseo), trato amable. Cambios chicos y probados en el navegador.
- El repo es público: no subir datos internos ni secretos. Las API keys de Firebase que están en el archivo son las públicas de cada app web.
- Diseño: misma paleta que las apps (rojo `#e63631`), Montserrat + Dosis, **sin border-radius**.
- **Versión visible**: abajo a la izquierda, en blanco (`#app-version`), solo el número (ej.: `v1.01`). En cada cambio que se mergea, subir 0.01 y avisarle al usuario el número nuevo.

## Qué muestra (solo lectura, por la API REST de Firestore)
- **Carteleras** (proyecto `calendario-cartelera`, colección `comunicaciones`): lo mismo que avisa Teams: falta SUBIR (atrasadas, hoy y próximos 7 días) y hay que DAR DE BAJA (publicadas, no bajadas, con `fechaHasta` vencida o en los próximos 7 días). También cuántas están en pantalla.
- **Plantillas** (proyecto `plantillasform`, colección `envios`): los envíos nuevos solo se pueden leer con la sesión de Jony que se abre en Plantillas (`gastlyos.envSes`, mismo navegador); "nuevo" = no está en `gastlyos.envVistos`. Sin esa sesión la tarjeta no muestra número.
- **Reuniones** (proyecto `plantillasform`, colección `reunion`, `{json,u}`): tareas con piezas que no están "Lista" y cuya fecha límite más cercana (de las piezas, o la de la tarea) vence en los próximos 7 días o ya venció.
- Se actualiza al abrir, cada minuto y al volver a la pestaña.

## Avisos (campanita)
- Cartelera atrasada, cartelera para subir hoy, cartelera para dar de baja; tarea de Reuniones editada o sumada por otra persona en los últimos 7 días (`por`, `porEl`, `creadoPor`); envío nuevo de Plantillas (solo Jony).
- Leído/no leído se guarda en el navegador: `gastlyos.avisosLeidos` (se olvida lo leído hace más de 60 días). No hay notificaciones push: solo se ven con la página abierta.

## Usuario y menú (compartidos con las apps)
- Mismo origen que las tres apps, así que comparten `localStorage`: nombre en `gastlyos.miNombre`, foto en `gastlyos.miAvatar` (imágenes en `/reuniones/avatares/<id>.jpg`).
- Menú lateral rojo: Inicio, Carteleras, Plantillas, Reuniones (con contadores) y la campanita. En celular: barra roja arriba (marca, campanita, foto) y menú abajo.
- Ícono: `favicon.svg` (cuadrado rojo con casita), `favicon-32.png`, `apple-touch-icon.png`.

## Cómo probar
- Servir la carpeta de arriba (la que tiene los cuatro repos) con `python3 -m http.server` y abrir `/ci-coto.github.io/`, así funcionan los enlaces `/carteleras/`, `/reuniones/avatares/`, etc.
