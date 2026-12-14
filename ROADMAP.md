# FERRO — hoja de ruta de desarrollo

**Nombre definitivo:** FERRO.  
**Eslogan:** «El hardware tiene su lugar».  
**Objetivo:** convertir la maqueta de Flask en una red social con API Node.js, Express y MongoDB local, conservando la estética Metalheart, Chromecore y Soviet chic.

**Avance de la fase 1:** la API independiente en el puerto 3000 ya conecta con MongoDB, con carga de datos y pruebas de lectura. Las menciones a Flask en el plan inicial describen la maqueta del puerto 5000. El backend de las siguientes fases será Express.

Este documento es un plan de trabajo, no una lista de funciones ya implementadas. No se asignan fechas: cada fase se cierra al cumplir sus criterios de aceptación.

## 1. Punto de partida

### Completado: fase 0 — identidad, maqueta y diseño

- [x] Confirmar FERRO como nombre definitivo y unificar la documentación.
- [x] Diseñar el inicio adaptable a escritorio y móvil y sus cuatro canales.
- [x] Prototipar búsqueda, filtros, publicaciones con una imagen, comentarios, likes, guardados y seguimientos.
- [x] Diseñar ocho colecciones, ejemplos Extended JSON, relaciones e índices.
- [x] Preparar la presentación de 19 diapositivas y su PDF con la identidad definitiva.
- [x] Añadir pruebas de rutas actuales, archivos, referencias y coherencia de ejemplos.

**Límite actual:** el alias de demostración no autentica; las interacciones viven en memoria del navegador. No hay conexión de Flask con MongoDB, API de escritura ni subida real de imágenes. La carga de datos con `database/init.js` es opcional y manual.

## 2. Secuencia y prioridades

```text
Fase 0: identidad + maqueta + diseño de datos [COMPLETADA]
  ↓
Fase 1: base local + conexión MongoDB [SIGUIENTE]
  ↓
Fase 2: cuentas + sesiones + perfiles
  ↓
Fase 3: publicaciones + imágenes
  ↓
Fase 4: interacciones persistentes
  ↓
Fase 5: feed + búsqueda + filtros
  ↓
Fase 6: moderación + administración
  ↓
Fase 7: pruebas integrales + documentación + entrega
```

Las fases 1–4 forman el núcleo funcional; la fase 5 completa el descubrimiento; las fases 6–7 cierran la versión local entregable. La validación, los permisos y las pruebas se incorporan desde cada fase, no solo al final.

## 3. Fases pendientes

### Fase 1 — preparar la base local y conectar Express con MongoDB

**Prioridad:** alta. **Depende de:** fase 0. **Requisitos:** base transversal de RF01–RF10.

- [ ] Crear un entorno virtual y separar configuración de desarrollo y pruebas.
- [x] Añadir el controlador oficial de MongoDB a Node.js y centralizar el acceso a la base.
- [ ] Leer `MONGO_URI`, `MONGO_DB` y `SECRET_KEY` desde variables de entorno; documentarlas en `.env.example`, sin secretos reales.
- [ ] Usar `mongodb://127.0.0.1:27017/` y la base `ferro` como configuración local documentada.
- [ ] Añadir validadores `$jsonSchema` para las ocho colecciones: tipos, campos requeridos, enums y límites de arrays y textos.
- [x] Revisar y aplicar los índices existentes sin eliminar datos previos.
- [ ] Mantener los ejemplos ilustrativos separados de las cuentas reales; los hashes de muestra no son credenciales válidas.
- [ ] Manejar caída de MongoDB, ObjectId inválido y errores de validación con mensajes y estados HTTP adecuados, sin filtrar información interna.
- [ ] Usar una base de pruebas aislada; ninguna prueba debe borrar `ferro`.

**Aceptación:** Flask puede leer MongoDB local; un documento inválido es rechazado y los índices únicos impiden duplicados. La aplicación falla de forma controlada si MongoDB no está disponible. La configuración y los comandos están documentados.

### Fase 2 — cuentas, autenticación y perfiles

**Prioridad:** alta. **Depende de:** fase 1. **Requisitos:** RF01 y RF02.

- [ ] Crear registro con alias y email normalizados y únicos.
- [ ] Generar y verificar hashes de contraseña con scrypt o Argon2; no devolverlos en respuestas.
- [ ] Implementar inicio/cierre de sesión y reemplazar la entrada por alias en el modo funcional.
- [ ] Usar una clave secreta fuera del código; guardar solo datos mínimos de identidad en la sesión.
- [ ] Configurar cookies HttpOnly y SameSite; usar Secure cuando se sirva por HTTPS. Documentar la diferencia con HTTP de desarrollo local.
- [ ] Añadir protección CSRF y límites de intentos en autenticación y acciones de escritura.
- [ ] Mostrar y editar el perfil propio; aplicar límites y validación al avatar si se permite su carga.
- [ ] Asignar `miembro` al registrarse y rechazar cualquier rol enviado por el cliente. La creación inicial de un administrador será manual y documentada.
- [ ] Autorizar en Flask por identidad y rol; nunca confiar en el alias o ID enviados por el navegador.

**Aceptación:** se puede registrar una cuenta, entrar y salir; datos duplicados y credenciales incorrectas se rechazan. Una sesión no puede editar un perfil ajeno ni elevar su rol. Un alias de demo no concede permisos reales.

### Fase 3 — publicaciones persistentes e imágenes seguras

**Prioridad:** alta. **Depende de:** fases 1–2. **Requisitos:** RF03, RF04 y parte de RF05.

- [ ] Crear y consultar publicaciones de tipo `setup` o `pregunta` en los cuatro canales.
- [ ] Validar título (1–100), contenido (1–2000), sección existente y hasta cinco etiquetas distintas y válidas.
- [ ] Permitir hasta cuatro imágenes JPG/PNG/WebP de 3 MB cada una, con texto alternativo.
- [ ] Comprobar el contenido real de los archivos; limitar el tamaño total de la petición, generar nombres aleatorios y evitar rutas manipulables o ejecutables.
- [ ] Guardar archivos en disco local y solo sus rutas y metadatos en MongoDB; limpiar archivos huérfanos si una operación falla.
- [ ] Permitir editar y ocultar una publicación propia, con `actualizado_en` y `estado`.
- [ ] Excluir publicaciones ocultas del acceso público y proteger también el acceso a sus imágenes; no basta con ocultar el enlace del feed.
- [ ] Sustituir los datos simulados por consultas del servidor; si se conserva la demo, separarla claramente del modo funcional.

**Aceptación:** un post con imágenes sigue disponible después de recargar o reiniciar Flask. Un tercero no puede modificarlo. Archivos inválidos y referencias inexistentes se rechazan sin dejar basura en disco.

### Fase 4 — comentarios, likes, guardados y seguimientos

**Prioridad:** alta. **Depende de:** fases 2–3. **Requisitos:** RF08 y RF09.

- [ ] Crear comentarios de 1–1000 caracteres con el autor autenticado y la publicación visible.
- [ ] Implementar like y retirada de like con el índice único `(usuario_id, publicacion_id)`.
- [ ] Implementar guardados privados, sin duplicados, consultables solo por su dueño.
- [ ] Implementar seguir/dejar de seguir; impedir auto-seguimiento y pares duplicados.
- [ ] Gestionar reintentos y concurrencia sin duplicar relaciones ni provocar contadores negativos.
- [ ] Definir la actualización y reconciliación de `likes_count` y `comentarios_count`; likes y comentarios visibles son la fuente de verdad.
- [ ] Mantener la solución compatible con MongoDB local independiente. Si se decide usar transacciones entre colecciones, configurar y documentar primero un replica set.

**Aceptación:** las interacciones sobreviven a una recarga. Dos solicitudes de like o guardado no crean duplicados. Un usuario no puede leer guardados ajenos ni actuar con la identidad de otro.

### Fase 5 — feed, búsqueda, filtros y paginación

**Prioridad:** media. **Depende de:** fases 3–4. **Requisitos:** RF06, RF07 y consulta del feed de RF09.

- [ ] Mostrar en el inicio publicaciones visibles de todos los canales por `likes_count` descendente y fecha reciente como desempate.
- [ ] Añadir un desempate final por `_id` para que la paginación sea determinista.
- [ ] Implementar recientes, canal, etiqueta, texto y preguntas sin comentarios visibles.
- [ ] Implementar el feed de autores seguidos y el listado privado de guardados.
- [ ] Documentar búsqueda de texto y búsqueda por autor o etiqueta; no asumir que el índice de título/contenido cubre esos otros campos.
- [ ] Añadir paginación con límites máximos; validar filtros y no aceptar operadores MongoDB arbitrarios del cliente.
- [ ] Revisar planes con `explain` y ajustar índices a las consultas reales.
- [ ] Mantener filtros compatibles y estados de carga, error y ausencia de resultados en escritorio y móvil.

**Aceptación:** el orden es estable y se puede recorrer el feed sin duplicados en un conjunto de datos sin cambios. Los filtros devuelven resultados correctos y nunca exponen contenido oculto o guardados ajenos.

### Fase 6 — moderación y administración

**Prioridad:** media. **Depende de:** fases 2–5. **Requisitos:** parte restante de RF05 y RF10.

- [ ] Permitir al moderador ocultar publicaciones y comentarios que incumplan las reglas, sin otorgarle gestión de roles.
- [ ] Restringir gestión de canales, etiquetas y roles al administrador.
- [ ] Evitar eliminar secciones o etiquetas todavía referenciadas; definir un flujo de reasignación antes de permitirlo.
- [ ] Recalcular comentarios visibles cuando se oculte contenido y comprobar que no reaparezca en búsqueda, guardados o feeds.
- [ ] Probar la matriz visitante/miembro/moderador/administrador y las reglas de propiedad en cada acción protegida.

**Aceptación:** cada rol solo puede ejecutar sus operaciones, incluso llamando directamente a las rutas. El contenido moderado desaparece de las vistas públicas y no se rompen referencias.

### Fase 7 — calidad, documentación y entrega local

**Prioridad:** obligatoria para cerrar la versión. **Depende de:** fases 1–6. **Requisitos:** validación integral de RF01–RF10.

- [ ] Añadir pruebas de integración en una base aislada y pruebas de interfaz para los recorridos principales.
- [ ] Probar autenticación, CSRF, propiedad, privacidad, duplicados, entradas maliciosas y archivos inválidos.
- [ ] Verificar recuperación ante errores, limpieza de archivos y reconciliación de contadores.
- [ ] Revisar teclado, etiquetas accesibles, contraste, móvil y estados vacíos.
- [ ] Documentar instalación desde cero de Python, dependencias, MongoDB, configuración e inicialización manual.
- [ ] Añadir un procedimiento de respaldo y restauración de MongoDB y de las imágenes locales; probarlo con datos de prueba.
- [ ] Actualizar README, diagrama, ejemplos y presentación/PDF para reflejar lo implementado, conservando FERRO como identidad final.
- [ ] Preparar evidencias de registro, publicación con imágenes, preguntas, likes, comentarios, feed y moderación.

**Aceptación:** otra persona puede instalar y ejecutar FERRO siguiendo la documentación, completar los casos de RF01–RF10 y restaurar un respaldo de prueba. No quedan secretos ni dependencias implícitas en el repositorio.

## 4. Mapa de rutas propuesto

**Maqueta Flask:** `GET /` y `GET /presentacion`, además de los recursos estáticos. **API Express disponible:** `GET /`, `GET /api/prueba`, `GET /api/usuarios` y `GET /api/publicaciones` con filtro por tipo. El resto de las rutas y la paginación son propuestas.

### Vistas web

| Método | Ruta | Propósito | Acceso | Fase |
|---|---|---|---|---|
| GET | `/` | Inicio y feed popular; hoy muestra la maqueta | Público | 0 → 5 |
| GET | `/presentacion` | Presentación académica de FERRO | Público | 0 |
| GET | `/registro` | Formulario de registro | Visitante | 2 |
| GET | `/login` | Formulario de acceso | Visitante | 2 |
| GET | `/usuarios/<alias>` | Perfil público y publicaciones visibles | Público | 2–3 |
| GET | `/perfil/editar` | Edición del perfil propio | Miembro autenticado | 2 |
| GET | `/publicaciones/<id>` | Detalle de publicación y comentarios visibles | Público, sujeto a visibilidad | 3–4 |
| GET | `/siguiendo` | Feed de autores seguidos | Miembro autenticado | 5 |
| GET | `/guardados` | Publicaciones guardadas propias | Miembro autenticado | 5 |
| GET | `/moderacion` | Herramientas de moderación | Moderador o administrador | 6 |
| GET | `/admin` | Gestión administrativa | Administrador | 6 |

### API y operaciones del servidor

| Método | Ruta propuesta | Acción y permiso | Fase |
|---|---|---|---|
| POST | `/api/auth/registro` | Crear cuenta; siempre con rol miembro | 2 |
| POST | `/api/auth/login` | Autenticar y establecer sesión | 2 |
| POST | `/api/auth/logout` | Cerrar la sesión actual; no usar GET | 2 |
| GET / PATCH | `/api/mi-perfil` | Leer/editar exclusivamente el perfil autenticado | 2 |
| GET | `/api/publicaciones` | Feed público filtrado y paginado | 3 → 5 |
| POST | `/api/publicaciones` | Crear post con imágenes mediante multipart; requiere sesión | 3 |
| GET | `/api/publicaciones/<id>` | Leer detalle con verificación de visibilidad | 3 |
| PATCH | `/api/publicaciones/<id>` | Editar contenido propio; rechazar campos de autor, rol y contadores | 3 |
| PATCH | `/api/publicaciones/<id>/estado` | Ocultar contenido propio o moderar por rol | 3 → 6 |
| GET / POST | `/api/publicaciones/<id>/comentarios` | Leer comentarios visibles / comentar con sesión | 4 |
| PUT / DELETE | `/api/publicaciones/<id>/like` | Dar/quitar el like del usuario autenticado, sin duplicados | 4 |
| PUT / DELETE | `/api/publicaciones/<id>/guardado` | Guardar/quitar de la colección privada propia | 4 |
| PUT / DELETE | `/api/usuarios/<id>/seguimiento` | Seguir/dejar de seguir desde la cuenta autenticada | 4 |
| GET | `/api/mi-feed` | Feed paginado de autores seguidos; requiere sesión | 5 |
| GET | `/api/mis-guardados` | Listado privado paginado; requiere sesión | 5 |
| GET | `/api/secciones`, `/api/etiquetas` | Catálogos públicos | 3 |
| PATCH | `/api/comentarios/<id>/estado` | Ocultar comentario propio o moderar por rol | 6 |
| POST / PATCH | `/api/admin/secciones[/<id>]` | Crear/editar canales, solo administrador | 6 |
| POST / PATCH | `/api/admin/etiquetas[/<id>]` | Crear/editar etiquetas, solo administrador | 6 |
| PATCH | `/api/admin/usuarios/<id>/rol` | Asignar roles, solo administrador | 6 |

La notación `[/<id>]` resume dos rutas: POST sobre la colección y PATCH sobre un documento. No se planifica eliminación física de usuarios, publicaciones, comentarios, secciones o etiquetas en esta primera versión; retirar un like, guardado o seguimiento sí elimina su documento de relación. Las vistas de imágenes deben usar una ruta que compruebe visibilidad cuando el archivo pertenezca a contenido oculto.

**Contrato mínimo:** todas las escrituras validan CSRF, sesión cuando corresponda, propiedad/rol y campos permitidos. Utilizar respuestas coherentes: 400 para datos inválidos, 401 sin sesión, 403 sin permiso, 404 inexistente o no visible, 409 para conflictos únicos y 413 para tamaño excesivo. Las consultas públicas deben proyectar campos seguros, nunca hashes o emails privados.

## 5. Próxima tarea concreta

Completar la **fase 1** con validadores y pruebas en una base aislada. No conectar los botones de escritura de la maqueta a datos reales hasta implementar autenticación y autorización en la fase 2.
