import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        error: 'Name, email and password are required.',
      })
    }

    const cleanEmail = email.trim().toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Enter a valid email address.',
      })
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        error: 'Use at least 8 characters and no more than 72 bytes.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await User.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
    })

    return res.status(201).json({
      message: 'Account created. You can now log in.',
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An account with this email already exists.',
      })
    }

    console.error('Registration failed:', error.message)

    return res.status(500).json({
      error: 'Unable to create your account.',
    })
  }
})

export default router