import dotenv from 'dotenv'
import MongoStore from 'connect-mongo'
import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'
import { fileURLToPath } from 'node:url'
import recipeRoutes from './routes/recipeRoutes.js'
import authRoutes from './routes/authRoutes.js'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({
    message: 'The Express backend is connected.',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured in backend/.env')
  }
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is not configured in backend/.env')
  }

  await mongoose.connect(process.env.MONGODB_URI)
  app.use(session({
    secret: process.env.SESSION_SECRET,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: 'sessions',
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }))
  app.use('/api/auth', authRoutes)
  app.use('/api/recipes', recipeRoutes)

  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Backend startup failed:', error.message)
  process.exitCode = 1
})

