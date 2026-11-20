import express from 'express'
import mongoose from 'mongoose'

const router = express.Router()

router.get('/dashboard', async (req, res) => {
  try {
    const db = mongoose.connection.db

    if (!db || mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database not connected'
      })
    }

    const [totalRecipes, totalUsers] = await Promise.all([
      db.collection('recipes').countDocuments(),
      db.collection('users').countDocuments()
    ])

    res.json({
      totalRecipes,
      totalUsers
    })
  } catch (error) {
    console.error('Admin dashboard error:', error.message)

    res.status(500).json({
      error: 'Failed to load admin'
    })
  }
})

export default router