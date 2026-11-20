import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'
import { fileURLToPath } from 'node:url'
import recipeRoutes from './routes/recipeRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/AdminRoutes.js'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)

app.get('/api/health', (req, res) => {
  res.json({
    message: 'The Express backend is connected.',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.use('/api/recipes', recipeRoutes)

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured in backend/.env')
  }

  await mongoose.connect(process.env.MONGODB_URI)
  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Backend startup failed:', error.message)
  process.exitCode = 1
})

