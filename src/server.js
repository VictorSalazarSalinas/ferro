const express = require('express')
const { MongoClient } = require('mongodb')

function createApp(db) {
  const app = express()
  app.disable('x-powered-by')
  app.set('json spaces', 2)

  app.get('/', (req, res) => res.json({
    proyecto: 'FERRO',
    consultas: ['/api/prueba', '/api/usuarios', '/api/publicaciones', '/api/publicaciones?tipo=pregunta']
  }))

  app.get('/api/prueba', async (req, res) => {
    const { ok } = await db.command({ ping: 1 })
    const [usuarios, publicaciones] = await Promise.all([
      db.collection('usuarios').countDocuments(),
      db.collection('publicaciones').countDocuments({ estado: 'visible' })
    ])
    res.json({ ok, base: db.databaseName, usuarios, publicaciones })
  })

  app.get('/api/usuarios', async (req, res) => {
    const usuarios = await db.collection('usuarios')
      .find({}, { projection: { alias: 1, bio: 1, rol: 1 } })
      .sort({ _id: 1 }).limit(50).toArray()
    res.json(usuarios)
  })

  app.get('/api/publicaciones', async (req, res) => {
    const filtro = { estado: 'visible' }
    if (req.query.tipo !== undefined) {
      if (!['setup', 'pregunta'].includes(req.query.tipo)) {
        return res.status(400).json({ error: 'tipo debe ser setup o pregunta' })
      }
      filtro.tipo = req.query.tipo
    }
    const publicaciones = await db.collection('publicaciones').find(filtro)
      .sort({ likes_count: -1, creado_en: -1, _id: -1 }).limit(50).toArray()
    res.json(publicaciones)
  })

  app.use((error, req, res, next) => {
    console.error('Error de consulta:', error.name)
    res.status(503).json({ error: 'No se pudo completar la consulta.' })
  })
  return app
}

async function start() {
  const client = new MongoClient(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ferro',
    { serverSelectionTimeoutMS: 5000 })
  const db = client.db()
  try {
    await db.command({ ping: 1 })
    const port = Number(process.env.PORT || 3000)
    const server = createApp(db).listen(port, '127.0.0.1', error => {
      if (error) {
        console.error('No se pudo abrir el puerto:', error.code)
        process.exitCode = 1
        return client.close()
      }
      console.log(`FERRO | MongoDB: ${db.databaseName} | http://127.0.0.1:${port}/api/prueba`)
    })
    const stop = () => server.close(() => client.close())
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
  } catch (error) {
    await client.close()
    console.error('Revisa MongoDB y MONGO_URI:', error.name)
    process.exitCode = 1
  }
}

if (require.main === module) start()
module.exports = createApp
