import express from 'express'
import mongoose from 'mongoose'
import User from '../models/User.js'

const router = express.Router(router.use(async (req, res, next) => {
  try {
    const userId = req.session?.user?.id

    if (!userId) {
      return res.status(401).json({
        error: 'Please log in as an administrator.'
      })
    }

    const user = await User.findById(userId)

    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        error: 'Administrator access required.'
      })
    }

    next()
  } catch (error) {
    console.error('Admin verification failed:', error.message)

    res.status(401).json({
      error: 'Invalid administrator session.'
    })
  }
}))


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