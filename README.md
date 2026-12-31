# SUPERNARE³

Juego local para compartir un dispositivo. Cada partida mezcla cuatro mazos independientes con 100 verdades, 147 retos, 106 cartas de Yo nunca nunca y 81 de Quién es más probable. Las cartas se retiran al abrirlas y quedan visibles hasta tocar Listo. Al cerrarse la carta, elegí un mazo o tocá Al azar. Al azar elige una sola carta entre los mazos disponibles y muestra los dorsos disponibles antes de revelarla. Ajustes permite empezar otra partida.

## Publicar en GitHub Pages

1. Subí los archivos de esta carpeta a la raíz de un repositorio. Dejá index.html en la raíz.
2. En Settings → Pages elegí Deploy from a branch, la rama que usaste y /(root). Guardá.
3. Abrí la URL HTTPS publicada en Safari del iPad. Usá Compartir → Agregar a inicio.
4. Abrí la app desde el ícono con internet una vez. Antes de la fiesta, cerrala y probá abrirla en modo avión.

Para probar en una computadora, ejecutá python -m http.server 8000 --bind 127.0.0.1 en la carpeta del juego y abrí http://127.0.0.1:8000/. Abrir el HTML con doble clic impide cargar el JSON en algunos navegadores.

## Mantenimiento

- cards.json contiene cuatro mazos (verdad, reto, nunca y probable), con las listas normal y picante, más grupal en reto. Evitá duplicados. Al actualizar se vuelven a mezclar los mazos que cambiaron.
- app.js controla los turnos y el guardado en LocalStorage. Jugá desde una sola pestaña. El progreso queda en ese navegador o instalación.
- art.js contiene las ilustraciones SVG y style.css define el diseño.
- sw.js guarda los archivos sin conexión. Incrementá el número de cacheName en cada publicación y actualizá files si agregás recursos. Cerrá todas las ventanas del juego y volvé a abrirlo para usar la versión nueva.
- La fuente Plus Jakarta Sans se distribuye localmente con su licencia en LICENSE.

El logo y los fondos se renderizaron a partir de la escena del contador SUPERNARE³. Orbitron se distribuye con su licencia en OFL.txt.

## Jugadores

Al crear la partida ingresá la cantidad de participantes (mínimo 2) y numérense en ronda. Listo avanza al siguiente jugador. Se guardan la cantidad, el turno y la consigna resuelta.

En cards.json, usá «el jugador {jugador}» para elegir al azar a alguien diferente de quien tiene el turno. Para elegir dos, escribí «el jugador {jugador1} y el jugador {jugador2}». Si repetís el mismo marcador en una carta conserva su número. Las cartas que requieren más participantes de los disponibles se excluyen de esa partida.

Solo Al azar ofrece un cambio por turno al mazo opuesto si quedan cartas. Ambas cartas se consumen. Listo avanza el turno.

Agregá {secreto} al texto para habilitar el sorteo privado de un solo uso. El resultado no se guarda. Tanto {secreto} como {dosIzquierda} requieren al menos tres participantes. {pasos} sortea una distancia entre 1 y la cantidad de jugadores menos uno.

Tocá el indicador de turno para editar los asientos. Las flechas recorren el orden físico. Listo suma una jugada por participante y salta a quienes ya jugaron. Al completar la ronda se deshacen los cambios temporales.

Cada partida dura cinco rondas, con 2 a 23 jugadores. Se garantiza al menos un SUPERRETO GRUPAL en cada ronda y uno individual desde la tercera. Se reservan los turnos necesarios para completarlos. Los cambios se ofrecen solo si quedan suficientes cartas para terminar. Las flechas recorren los turnos pendientes.

Con Gaia activo, elegí el número de Nico o «Nico no juega» al empezar o en Ajustes. Si no juega, se deshabilita únicamente su carta. Con Gaia activo, la ronda 5 solo permite SUPERRETOS individuales y grupales.

Modo Gaia está activo por defecto. Al apagarlo solo se excluyen los SUPERRETOS individuales. Las verdades y SUPERVERDADES sexuales siguen habilitadas en ambos modos. Al agotarse las opciones permitidas, se mezclan otra vez las cartas del juego habilitadas para esa ronda. Sin Gaia, la última ronda incluye retos normales y grupales. Cada ronda incluye un grupal extra. Al cerrarlo se conserva el turno y el progreso.

### Fondo 3D
La escena adapta el cartel y el club de tomazit/supernare3 (71f486e). Usa Three.js incluido en club.min.js, sin servicios externos. Para recompilar desde la raíz con Node instalado, ejecutá `npm install --no-save --package-lock=false three@0.187.0 esbuild@0.28.2` y luego `npx esbuild scene/sign.js --bundle --minify --outfile=club.min.js`. Actualizá la versión de caché en sw.js al publicar cambios. Si falta WebGL 2, se conservan el fondo y el título estáticos. La animación se pausa en los diálogos, con la página oculta o con movimiento reducido.
