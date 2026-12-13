import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import MongoStore from 'connect-mongo'
import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'
import { fileURLToPath } from 'node:url'
import passport from 'passport'
import User from './models/User.js'
import recipeRoutes from './routes/recipeRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/AdminRoutes.js'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const app = express()
app.use('/api', (req, res, next) => {
  const startedAt = Date.now()

  res.once('finish', () => {
    const route = req.route?.path
    const path =
      typeof route === 'string'
        ? `${req.baseUrl || ''}${route}`.replace(/\/$/, '') || '/'
        : '/api'
    console.log(
      `${req.method} ${path} ${res.statusCode} ${Date.now() - startedAt}ms`,
    )
  })

  next()
})
const port = process.env.PORT || 3000

app.set('trust proxy', 1)

app.use(express.json())

async function ensureAdminUser() {
  const password = process.env.ADMIN_PASSWORD
  if (!password) {
    console.warn(
      'ADMIN_PASSWORD is not configured; the admin account was not created.',
    )
    return
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must be between 8 and 72 bytes.')
  }

  const email = 'admin@admin.admin'
  const passwordHash = await bcrypt.hash(password, 12)
  await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: 'admin',
        passwordHash,
        role: 'admin',
      },
      $setOnInsert: { email },
    },
    { upsert: true, runValidators: true },
  )
}

app.get('/api/health', (req, res) => {
  res.json({
    message: 'The Express backend is connected.',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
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
  await ensureAdminUser()
  app.use(
    session({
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
    }),
  )
  app.use(passport.initialize())
  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/recipes', recipeRoutes)

  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Backend startup failed:', error.message)
  process.exitCode = 1
})
