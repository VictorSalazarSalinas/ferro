// Ejecutar MANUALMENTE desde ferro/: mongosh --file database/init.js
// Usa MongoDB local por defecto. No elimina ni reemplaza documentos existentes.
const ferro = db.getSiblingDB('ferro');
const examples = EJSON.parse(require('fs').readFileSync('database/ejemplos.json', 'utf8'));
for (const [collection, documents] of Object.entries(examples)) {
  for (const document of documents) {
    const {_id, ...fields} = document;
    ferro.getCollection(collection).updateOne({_id}, {$setOnInsert: fields}, {upsert: true});
  }
}
ferro.usuarios.createIndex({alias: 1}, {unique: true});
ferro.usuarios.createIndex({email: 1}, {unique: true});
ferro.secciones.createIndex({slug: 1}, {unique: true});
ferro.etiquetas.createIndex({slug: 1}, {unique: true});
ferro.publicaciones.createIndex({estado: 1, likes_count: -1, creado_en: -1});
ferro.publicaciones.createIndex({seccion_id: 1, estado: 1, likes_count: -1, creado_en: -1});
ferro.publicaciones.createIndex({autor_id: 1, creado_en: -1});
ferro.publicaciones.createIndex({etiqueta_ids: 1, creado_en: -1});
ferro.publicaciones.createIndex({titulo: 'text', contenido: 'text'}, {default_language: 'spanish'});
ferro.comentarios.createIndex({publicacion_id: 1, estado: 1, creado_en: 1});
ferro.likes.createIndex({usuario_id: 1, publicacion_id: 1}, {unique: true});
ferro.likes.createIndex({publicacion_id: 1});
ferro.guardados.createIndex({usuario_id: 1, publicacion_id: 1}, {unique: true});
ferro.seguimientos.createIndex({seguidor_id: 1, seguido_id: 1}, {unique: true});
ferro.seguimientos.createIndex({seguido_id: 1});
print('FERRO: ejemplos e índices preparados. Las contraseñas de ejemplo NO sirven para iniciar sesión.');
