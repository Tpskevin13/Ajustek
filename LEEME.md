# Sitio web de Ajustek

Sitio estático de una sola página (`index.html`) más dos páginas legales. No necesita build, base de datos ni servidor especial.

## Cómo verlo

- Doble clic en `index.html` (funciona sin conexión; las tipografías de Google se ven si hay internet).
- O, desde esta carpeta: `python -m http.server 8000` y abrir <http://localhost:8000>.

## Archivos

```
Web/
  index.html                 Página principal
  terminos.html              Términos y Condiciones
  privacidad.html            Política de Privacidad y Cookies
  assets/
    css/estilos.css          Estilos, colores y responsive
    js/sitio.js              Menú, animaciones, cookies y formulario
    img/                     Logo, favicon e imagen para compartir
```

## Datos pendientes antes de publicar

Buscá `[COMPLETAR` en `terminos.html` y `privacidad.html`:

1. **CUIT** del titular.
2. **Organismo de defensa del consumidor** (nombre y dirección) en Términos, punto 11.
3. **Jurisdicción** en Términos, punto 14.

Los textos legales son una base de referencia: conviene que los revise un profesional antes de publicarlos. La condición frente al IVA publicada es "Exento".

## Mantenimiento

- **Precios:** están en la sección `#precios` de `index.html` y también en las tarjetas de servicios y en las preguntas frecuentes. Si cambia un valor, actualizalo en todos los lugares para que no queden datos contradictorios.
- **WhatsApp:** el número aparece en los enlaces `wa.me/5492227597020`, en el formulario y en el pie. Cambiarlo en todos esos lugares si cambia.
- **Imagen para compartir:** `assets/img/og.png`. Al publicar, conviene que la etiqueta `og:image` use la URL absoluta del dominio final (por ejemplo `https://tudominio.com/assets/img/og.png`), igual que una eventual etiqueta `canonical`.
- **Colores y tipografías:** están centralizados como variables al inicio de `assets/css/estilos.css`.

## Cookies y formulario

- El aviso guarda la elección en `localStorage` (`ajustek_consent_v1`). No usa cookies de terceros.
- La opción "Análisis" solo cuenta visitas de forma local y anónima (`ajustek_metricas_v1`); no envía datos a ningún servidor.
- El formulario de contacto no tiene backend: arma el mensaje y abre WhatsApp. No guarda datos en el sitio.

## Publicación

Es compatible con cualquier hosting estático (Netlify, Vercel, GitHub Pages, hosting tradicional). Sirve la carpeta `Web/` tal como está. Para el dominio propio solo hay que apuntar el DNS y actualizar la URL de `og:image`.
