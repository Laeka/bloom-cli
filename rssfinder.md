# 🔎 Cómo encontrar el enlace RSS de cualquier sitio

Si tienes curiosidad, aquí tienes los **4 trucos** que utilizo para encontrar prácticamente cualquier feed **RSS** en Internet. Con estos métodos no dependerás de que alguien te pase el enlace.

## 1. El truco de GitHub / GitLab ⭐ (Cubre el 90% de los casos)

Si el proyecto está alojado en **GitHub** o **GitLab**, normalmente basta con ir a la página de **Releases** o **Tags** y añadir `.atom` al final de la URL.

**Ejemplo:**

```text
https://github.com/usuario/proyecto/releases.atom
```

o

```text
https://github.com/usuario/proyecto/tags.atom
```

---

## 2. Fuerza bruta intuitiva (Blogs oficiales)

La mayoría de webs de tecnología utilizan CMS o generadores estáticos que exponen un RSS mediante rutas conocidas.

Prueba añadiendo alguno de estos sufijos a la URL principal:

- `/feed` ⭐ (el más común)
- `/rss`
- `/feed.xml`
- `/rss.xml`
- `/atom.xml`

**Ejemplo:**

```text
https://ejemplo.com/feed
https://ejemplo.com/rss.xml
```

---

## 3. Inspeccionar el código fuente (El método infalible)

Si la web no muestra un icono RSS, el código fuente casi siempre revela la dirección del feed.

### Pasos

1. Haz clic derecho en la página.
2. Selecciona **Ver código fuente**.
3. Pulsa **Ctrl + F**.
4. Busca cualquiera de estas palabras:
   - `rss`
   - `atom`
   - `alternate`

Encontrarás una línea similar a esta:

```html
<link rel="alternate" type="application/rss+xml" href="https://ejemplo.com/feed.xml" />
```

La URL del atributo `href` es el feed RSS que buscas.

---

## 4. La regla de SourceForge

Muchos proyectos clásicos alojados en **SourceForge** siguen exactamente la misma estructura para el RSS.

Solo tienes que sustituir el nombre del proyecto:

```text
https://sourceforge.net/projects/NOMBRE_DEL_PROYECTO/rss
```

**Ejemplo:**

```text
https://sourceforge.net/projects/notepad-plus/rss
```

---

## 💡 Consejo

Si ninguno de estos métodos funciona, busca en el código fuente referencias a:

- `rss`
- `atom`
- `feed`
- `xml`

En la inmensa mayoría de proyectos encontrarás el feed utilizando alguno de estos cuatro métodos.
