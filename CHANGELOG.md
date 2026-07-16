# Changelog

Todos los cambios notables de este proyecto se documentarán en este archivo.

## [1.1.0] - 2026-07-16

### Añadido (Added)
- **Caché HTTP:** Implementación de cabeceras `ETag` y `Last-Modified` en el scraper para evitar descargas redundantes (ahorra ancho de banda y CPU).
- Nuevas columnas en la base de datos (SQLite) para almacenar los datos de caché de cada feed.
- Función utilitaria `assertExists` para garantizar la seguridad de tipos en TypeScript sin interrumpir el flujo normal.

### Cambiado (Changed)
- **Optimización de Rendimiento (Cortocircuito):** El scraper ahora detiene la inserción en la base de datos (`break`) al detectar el primer post duplicado, reduciendo drásticamente las operaciones I/O.
- Manejo inteligente de errores en el bucle principal: un post corrupto ya no detiene el procesamiento de los demás posts del feed.

### Arreglado (Fixed)
- Bug en `parseFeedDate`: Los posts sin fecha de publicación válida ahora se asignan al Epoch de Unix (1970) en lugar de la fecha actual, evitando que posts antiguos aparezcan primero en las búsquedas.
