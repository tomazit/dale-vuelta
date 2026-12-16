# Dale Vuelta

Juego local para compartir un dispositivo. Cada partida mezcla tres mazos independientes. Las cartas se retiran al abrirlas y quedan visibles hasta tocar Listo. Al cerrarse la carta, elegí otro mazo o tocá Al azar. Al azar elige entre los mazos que aún tienen cartas. Ajustes permite empezar otra partida.

## Publicar en GitHub Pages

1. Subí los archivos de esta carpeta a la raíz de un repositorio. Dejá index.html en la raíz.
2. En Settings → Pages elegí Deploy from a branch, la rama que usaste y /(root). Guardá.
3. Abrí la URL HTTPS publicada en Safari del iPad. Usá Compartir → Agregar a inicio.
4. Abrí la app desde el ícono con internet una vez. Antes de la fiesta, cerrala y probá abrirla en modo avión.

Para probar en una computadora, ejecutá python -m http.server 8000 --bind 127.0.0.1 en la carpeta del juego y abrí http://127.0.0.1:8000/. Abrir el HTML con doble clic impide cargar el JSON en algunos navegadores.

## Mantenimiento

- cards.json contiene tres mazos (verdad, reto y nunca), cada uno con dos listas (normal y picante). Evitá duplicados. Al actualizar se vuelven a mezclar los mazos que cambiaron.
- app.js controla los turnos, el sonido y el guardado en LocalStorage. Jugá desde una sola pestaña. El progreso queda en ese navegador o instalación.
- art.js contiene las ilustraciones SVG y style.css define el diseño.
- sw.js guarda los archivos sin conexión. Incrementá el número de cacheName en cada publicación y actualizá files si agregás recursos. Cerrá todas las ventanas del juego y volvé a abrirlo para usar la versión nueva.
- La fuente Plus Jakarta Sans se distribuye localmente con su licencia en LICENSE.

## Inspiración para las consignas

[Teen Vogue, Verdad o reto](https://www.teenvogue.com/story/middle-school-truth-or-dare-questions), [Party.net](https://party.net/truth-or-dare/teens/) y [Teen Vogue, Yo nunca nunca](https://www.teenvogue.com/story/145-never-have-i-ever-questions-spicy). Estas fuentes inspiraron los retos y las cartas de Yo nunca nunca. Las verdades fueron aportadas por el organizador.
