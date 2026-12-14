// Solo consultas de lectura. Imprime las expresiones junto a sus resultados.
print('db.getMongo().getURI()')
print(db.getMongo().getURI())
print('db.version()')
print(db.version())
print('db.runCommand({ping: 1})')
printjson(db.runCommand({ping: 1}))
print('db.getCollectionNames().sort()')
printjson(db.getCollectionNames().sort())

for (const name of ['usuarios', 'publicaciones']) {
  print(`db.${name}.countDocuments({})`)
  const total = db.getCollection(name).countDocuments({})
  print(total)
  if (total < 5) throw new Error(`Faltan datos de prueba en ${name}`)
}
print('db.usuarios.find({}, {alias:1, rol:1}).sort({_id:1}).limit(5)')
db.usuarios.find({}, {alias:1, rol:1}).sort({_id:1}).limit(5).forEach(doc => printjson(doc))
print('db.publicaciones.find({}, {titulo:1, tipo:1}).sort({_id:1}).limit(5)')
db.publicaciones.find({}, {titulo:1, tipo:1}).sort({_id:1}).limit(5).forEach(doc => printjson(doc))
print('db.publicaciones.find({tipo:"pregunta", estado:"visible"}, {_id:0, titulo:1})')
db.publicaciones.find({tipo:"pregunta", estado:"visible"}, {_id:0, titulo:1}).forEach(doc => printjson(doc))
print('db.publicaciones.aggregate([{$group:{_id:"$tipo", total:{$sum:1}}}])')
db.publicaciones.aggregate([{$group:{_id:"$tipo", total:{$sum:1}}}]).forEach(doc => printjson(doc))
