# FERRO — API de hardware con Node.js, Express y MongoDB

**FERRO** es el nombre definitivo de la red social en español sobre PCs, laptops, móviles y rigs de minería.

**Eslogan:** «El hardware tiene su lugar».

## Ejecutar la API

Requisitos: Node.js 22.13 o posterior con npm, MongoDB Community y `mongosh` en el PATH. La API funciona sin Python. Desde la raíz del repositorio:

```powershell
npm ci
```

Con MongoDB en ejecución en `127.0.0.1:27017`, usa estos comandos. Si el servicio está detenido, puedes iniciar una instancia de proyecto en otra terminal:

```powershell
New-Item -ItemType Directory -Force .local/db
mongod --dbpath .local/db --bind_ip 127.0.0.1 --port 27017
```

En Windows, si `mongod` no está en el PATH, usa la ruta del ejecutable, por ejemplo `& "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe"` con los mismos argumentos. Para volver a abrir los datos utiliza el mismo directorio.

```powershell
npm run seed
npm run verify
npm test
npm start
```

`seed` ejecuta `database/init.js` con `mongosh`: crea la base `ferro` al escribir los primeros documentos, carga ocho colecciones e índices sin sobrescribir documentos existentes. En una base nueva se obtienen cinco usuarios ficticios y cinco publicaciones (tres setups y dos preguntas). `verify` muestra el ping, las colecciones, conteos y consultas. Las pruebas de integración requieren la carga inicial y solo leen datos.

La API usa el controlador oficial `mongodb` y escucha en `127.0.0.1`. Para personalizar el servidor copia `.env.example` a `.env`. Los scripts de carga, verificación y pruebas se dirigen exclusivamente a la instancia local predeterminada, independientemente de `.env`.

| Ruta GET | Resultado |
|---|---|
| [Prueba](http://127.0.0.1:3000/api/prueba) | Ping, nombre de la base, total de usuarios y publicaciones visibles |
| [Usuarios](http://127.0.0.1:3000/api/usuarios) | Hasta 50 perfiles sin correo ni hash |
| [Publicaciones](http://127.0.0.1:3000/api/publicaciones) | Hasta 50 publicaciones visibles por popularidad y fecha |
| [Preguntas](http://127.0.0.1:3000/api/publicaciones?tipo=pregunta) | Filtro `tipo=pregunta` o `tipo=setup` |

## Abrir la maqueta de Flask (opcional)

En PowerShell, desde esta carpeta (`ferro`):

```powershell
python -m pip install -r requirements.txt
python app.py
```

- Inicio: http://127.0.0.1:5000
- Presentación: http://127.0.0.1:5000/presentacion
- PDF listo para entregar: `FERRO-presentacion.pdf`.
- Captura de la interfaz: `maqueta-inicio.png`.

La presentación incluye propósito, actores, requisitos funcionales, dirección visual, arquitectura propuesta, ocho colecciones, diagrama, ejemplos JSON para cada colección, índices y reglas de integridad. Tiene 19 diapositivas y cierra con el nombre definitivo y una hoja de ruta resumida: usa las flechas izquierda/derecha para recorrerlas. Para obtener un PDF usa el botón **Imprimir / Guardar PDF**, papel A4 horizontal y gráficos de fondo activados.

## Hoja de ruta de FERRO

El plan detallado está en [ROADMAP.md](ROADMAP.md): tareas por fase, dependencias, requisitos relacionados, criterios de aceptación y mapa de rutas web/API propuestas.

| Fase | Objetivo | Estado |
|---|---|---|
| 0 | Identidad FERRO, maqueta y diseño de datos | Completada |
| 1 | API Express, controlador MongoDB e índices | Lectura implementada; faltan validadores |
| 2 | Registro, autenticación segura y perfiles | Pendiente |
| 3 | Publicaciones persistentes e imágenes seguras | Pendiente |
| 4 | Comentarios, likes, guardados y seguimientos | Pendiente |
| 5 | Feed popular, búsquedas, filtros y paginación | Pendiente |
| 6 | Moderación, administración y permisos | Pendiente |
| 7 | Pruebas integrales y entrega local documentada | Pendiente |

Las interacciones actuales son demostrativas: que un botón funcione en la maqueta no significa que la funcionalidad persistente esté implementada. Esta hoja de ruta es un plan; no conecta por sí sola la aplicación a MongoDB.

## Qué se puede probar

- Feed principal ordenado por likes; cambiar a recientes o preguntas sin respuesta.
- Canales de PC, laptops, móviles y minería; sección de preguntas.
- Búsqueda por título, contenido, autor o etiqueta; etiquetas clicables.
- Entrada de demostración mediante un alias (sin contraseña).
- Crear una publicación o pregunta, con una imagen JPG/PNG/WebP de hasta 3 MB.
- Likes, comentarios, guardados y seguimiento de autores pulsando su alias.
- Menú móvil y reglas de la comunidad.

**Es una maqueta, no un sistema de autenticación.** No introduzcas información privada. Solo el alias se guarda en sessionStorage; las publicaciones y demás interacciones son temporales, en memoria de la pestaña, y se pierden al recargar. No se envían imágenes a un servidor ni se conecta Flask con MongoDB. El producto propuesto admite cuatro imágenes por post; la maqueta permite una.

## Diseño de la base de datos

Base: `ferro`. Conexión propuesta: `mongodb://127.0.0.1:27017/`.

| Colección | Datos y propósito |
|---|---|
| `usuarios` | Alias, email, hash de contraseña, rol y perfil. |
| `secciones` | PC & setups, Laptops, Móviles y Rigs de minería. |
| `etiquetas` | Temas reutilizables con slug único. |
| `publicaciones` | Autor, sección, etiquetas, tipo, texto, metadatos de imágenes y contadores. |
| `comentarios` | Respuestas con autor y publicación. |
| `likes` | Una reacción por usuario y publicación. |
| `seguimientos` | Relación dirigida entre dos usuarios diferentes. |
| `guardados` | Publicaciones guardadas de forma privada por un usuario. |

Las imágenes se guardarían en disco local, y sus rutas y metadatos en MongoDB. Comentarios y relaciones que pueden crecer se guardan en colecciones independientes. Los arrays incrustados están acotados: cuatro imágenes y cinco referencias a etiquetas por publicación.

- `database/ejemplos.json`: documentos coherentes para las ocho colecciones, en Extended JSON. `$oid` y `$date` se convierten a ObjectId y Date con EJSON, no se deben insertar como objetos ordinarios.
- `database/diagrama.mmd`: diagrama ER completo y editable en Mermaid; PK/FK expresa relaciones conceptuales, no restricciones automáticas de MongoDB.
- `static/database-diagram.svg`: diagrama visible sin depender de Mermaid o de internet.
- `database/init.js`: carga opcional e idempotente de ejemplos e índices; no reemplaza documentos existentes ni crea validadores. Puede fallar si ya existen documentos con valores únicos en conflicto.

### Preparar MongoDB local (opcional)

Necesitas MongoDB Community en ejecución y `mongosh` instalado. Desde `ferro/`:

```powershell
mongosh --file database/init.js
```

**Este comando sí escribe en la base `ferro` local**: crea documentos e índices. No se ejecuta al abrir la maqueta. Los hashes de contraseña del ejemplo son marcadores inválidos y no permiten autenticarse. El script no convierte la maqueta en una app persistente.

### Reglas para la implementación futura

1. Normalizar alias/email/slugs antes de aplicar índices únicos.
2. Validar ObjectId, referencias existentes, longitudes y roles en Flask; añadir validadores `$jsonSchema` en MongoDB.
3. Permitir un solo like/guardado por usuario y publicación, y un solo seguimiento por par de usuarios.
4. Impedir auto-seguimiento, acceso a guardados ajenos y cambios de roles no autorizados.
5. Ocultar contenido con `estado: "oculto"`, excluyéndolo del feed y de los conteos visibles. Si se eliminan datos físicamente, limpiar relaciones y archivos asociados.
6. Considerar los contadores cachés derivados. Reconciliarlos con los documentos reales; las transacciones multi-documento requieren un replica set, incluso local.
7. Hash de contraseñas con scrypt/Argon2; cookies seguras, protección CSRF y límites de intentos. No devolver hashes al navegador.
8. Comprobar el contenido real de imágenes, no solo extensión/MIME; guardar con nombre generado, fuera de rutas ejecutables. Paginar las consultas.

## Archivos

```text
ferro/
  src/server.js           Conexión y rutas GET de Express
  package.json            Dependencias y comandos npm
  package-lock.json       Versiones resueltas
  .env.example            Configuración de ejemplo
  README.md               Descripción, ejecución y estado del proyecto
  ROADMAP.md              Fases, criterios de aceptación y rutas propuestas
  FERRO-presentacion.pdf  Presentación con el nombre definitivo
  app.py                  Servidor Flask: inicio y presentación
  demo_data.py            Datos exclusivamente visuales
  requirements.txt
  templates/
    index.html            Maqueta de inicio
    presentation.html     Presentación de 19 diapositivas
  static/
    app.js                Interacciones temporales de la demo
    style.css             Interfaz adaptable
    presentation.css      Presentación e impresión A4 horizontal
    database-diagram.svg
    images/               Fotografías descargadas para uso local
  database/
    ejemplos.json
    diagrama.mmd
    init.js
    verify.js
  tests/
    api.test.js
    test_app.py
```

## Verificación

```powershell
python -m unittest discover -s tests -v
```

## Recursos visuales

Fotografías de Unsplash, usadas como referencias visuales, no como evidencia de equipos reales de los usuarios de ejemplo:

- Fondo: `https://images.unsplash.com/photo-1518770660439-4636190af475`.
- PC: `https://images.unsplash.com/photo-1587202372634-32705e3bf49c`.
- GPU: `https://images.unsplash.com/photo-1591488320449-011701bb6704`.
- Laptop: `https://images.unsplash.com/photo-1517336714731-489689fd1ca8`.
- Móvil: `https://images.unsplash.com/photo-1592750475338-74b7b21085ab`.

Las fotos están descargadas en `static/images`; no requieren internet. Las fuentes Barlow Condensed, DM Sans e IBM Plex Mono se solicitan a Google Fonts; si no hay internet se utilizan fuentes del sistema. El monograma, la composición y los gráficos SVG/CSS son propios de la maqueta.
