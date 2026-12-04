import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import authGuard from '../../middleware/auth.mjs'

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

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: 'Email and password are required.',
    })
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash')

    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({
        error: 'Email or password is incorrect.',
      })
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) reject(error)
        else resolve()
      })
    })

    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    }

    await new Promise((resolve, reject) => {
      req.session.save((error) => {
        if (error) reject(error)
        else resolve()
      })
    })

    return res.json({ user: req.session.user })
  } catch (error) {
    console.error('Login failed:', error.message)
    return res.status(500).json({
      error: 'Unable to sign in.',
    })
  }
})

router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not signed in.' })
  }
  return res.json({ user: req.session.user })
})

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Logout failed:', error.message)
      return res.status(500).json({ error: 'Unable to sign out.' })
    }
    res.clearCookie('connect.sid', { path: '/' })
    return res.json({ message: 'Signed out.' })
  })
})

router.get('/profile', authGuard, async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id)
      .select('name email bio profilePictureUrl theme')

    if (!user) {
      return res.status(404).json({
        error: 'Account not found.',
      })
    }

    return res.json({ profile: user })
  } catch (error) {
    console.error('Could not load profile:', error.message)

    return res.status(500).json({
      error: 'Could not load your profile.',
    })
  }
})

router.patch('/profile', authGuard, async (req, res) => {
  const { name, bio, profilePictureUrl = '' } = req.body ?? {}

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof bio !== 'string' ||
    bio.length > 1000
  ) {
    return res.status(400).json({
      error: 'Enter a name (1–100 characters) and a bio up to 1000 characters.',
    })
  }
  if (
  typeof profilePictureUrl !== 'string' ||
  profilePictureUrl.length > 2048
) {
  return res.status(400).json({ error: 'Invalid profile photo.' })
}

if (profilePictureUrl) {
  try {
    const url = new URL(profilePictureUrl)

    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'res.cloudinary.com' ||
      !url.pathname.startsWith('/keni8bkg/image/upload/')
    ) {
      return res.status(400).json({ error: 'Invalid profile photo link.' })
    }
  } catch {
    return res.status(400).json({ error: 'Invalid profile photo link.' })
  }
}

  try {
    const user = await User.findByIdAndUpdate(
      req.session.user.id,
      { $set: { name: name.trim(), bio: bio.trim(), profilePictureUrl, } },
      { new: true, runValidators: true },
    ).select('name email bio profilePictureUrl theme')

    if (!user) {
      return res.status(404).json({ error: 'Account not found.' })
    }

    req.session.user.name = user.name
    req.session.user.profilePictureUrl = user.profilePictureUrl

    req.session.save((error) => {
      if (error) {
        return res.status(500).json({
          error: 'Profile saved, but the session could not be updated.',
        })
      }

      return res.json({ profile: user })
    })
  } catch (error) {
    console.error('Could not update profile:', error.message)

    return res.status(500).json({
      error: 'Could not save your profile.',
    })
  }
})

router.patch('/preferences', authGuard, async (req, res) => {
  const { theme } = req.body ?? {}

  if (theme !== 'light' && theme !== 'dark') {
    return res.status(400).json({
      error: 'Theme must be light or dark.',
    })
  }

  try {
    const user = await User.findByIdAndUpdate(
      req.session.user.id,
      { $set: { theme } },
      { new: true, runValidators: true },
    ).select('theme')

    if (!user) {
      return res.status(404).json({ error: 'Account not found.' })
    }

    return res.json({ theme: user.theme })
  } catch (error) {
    console.error('Could not save preferences:', error.message)

    return res.status(500).json({
      error: 'Could not save your preference.',
    })
  }
})

export default router