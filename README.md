# El Patrón — Bar & Restaurant

Sitio web de **El Patrón**, bar y restaurante mexicano en Reading, PA — *la casa de las bandas*.

- 📍 801 Walnut St, Reading, PA 19601
- 🕙 Lunes a domingo, 10:00 am – 2:00 am
- ☎️ (610) 375-3605
- [Instagram](https://www.instagram.com/elpatrondelmex/) · [Facebook](https://www.facebook.com/profile.php?id=61554307023832) · [Google Maps](https://maps.app.goo.gl/wf5e2EKrGKhWeUjCA)

## Tecnología

Sitio estático: HTML, CSS y JavaScript sin proceso de compilación.

- [GSAP 3.13](https://gsap.com/) + ScrollTrigger: animaciones ligadas al scroll.
- [Lenis](https://github.com/darkroomengineering/lenis): desplazamiento suave.
- Google Fonts: Anton, Instrument Serif e Inter.

Las librerías se cargan desde jsDelivr. Si alguna no carga, o si el visitante tiene activado *reducir movimiento*, la página se muestra completa y sin animaciones.

## Estructura

```
.
├── index.html          # Sitio principal (diseño cinematográfico)
├── css/styles.css      # Estilos del sitio principal
├── js/main.js          # Animaciones e interacción
├── img/                # Fotos optimizadas para web
│   └── xl/             # Versiones grandes para imágenes a pantalla completa
└── editorial/          # Diseño alternativo (editorial claro), en /editorial/
```

## Verlo en local

Desde la carpeta del proyecto:

```bash
python -m http.server 5173
```

Luego abre <http://localhost:5173>. Abrir `index.html` con doble clic también funciona, pero un servidor local es más fiel a como se verá publicado.

## Publicar con GitHub Pages

1. Sube el repositorio a GitHub.
2. En el repositorio, ve a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.
4. En uno o dos minutos el sitio queda en `https://<usuario>.github.io/<repositorio>/`.

Todas las rutas son relativas, así que funciona igual en un subdirectorio o con un dominio propio.

## Tareas comunes

### Agregar o cambiar un evento

En `index.html`, sección `<!-- ============ EVENTOS ============ -->`, cada evento es un `<li class="ev">`:

```html
<li class="ev" data-img="img/xl/bar.jpg">
  <span class="ev__date">29.11</span>
  <span class="ev__name">Nombre de la banda</span>
  <span class="ev__info">Día · horario · precio</span>
  <a href="tel:+16103753605" class="ev__link" aria-label="Llamar para boletos">↗</a>
</li>
```

`data-img` es la foto que sigue al cursor en computadora. Borra los eventos que ya pasaron.

### Cambiar fotos

Reemplaza el archivo en `img/` (o `img/xl/` para las grandes) **con el mismo nombre**. Recomendado: JPG de 1600 px de ancho como máximo y menos de 500 KB.

### Después de cambiar CSS o JS

Sube el número de versión en `index.html` (por ejemplo `styles.css?v=21` → `?v=22`) para que los navegadores no muestren la versión vieja guardada en caché.

## Pendientes

- Menú real con precios (los platillos sin foto son de ejemplo).
- Logo original en alta resolución (el actual mide 150 px).
- Fotos de caldo, tacos y alitas en mejor resolución.

## Créditos de contenido

Las fotos provienen del Instagram del negocio y de su perfil de Google Maps; algunas de Maps pudieron subirlas clientes. Confirmar el permiso con el dueño antes de publicar. Las reseñas citadas son públicas en Google y se muestran solo con nombre e inicial del apellido.
