import express from 'express'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as FacebookStrategy } from 'passport-facebook'
import User from '../models/User.js'
import authGuard from '../../middleware/auth.mjs'
import { fileURLToPath } from 'node:url'

const router = express.Router()

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const callbackBaseUrl =
  process.env.OAUTH_CALLBACK_URL || 'http://localhost:3000/api/auth'
const frontendUrl =
  process.env.FRONTEND_URL || 'http://localhost:5173'
const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
)
const facebookConfigured = Boolean(
  process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET,
)

async function findOrCreateSocialUser({
  provider,
  providerId,
  email,
  name,
  profilePictureUrl,
}) {
  if (!providerId) {
    throw new Error('The social provider did not return a user ID.')
  }
  if (!email) {
    throw new Error('A social account email is required.')
  }

  const cleanEmail = email.trim().toLowerCase()
  const providerField = provider === 'google' ? 'googleId' : 'facebookId'

  let user = await User.findOne({
    $or: [{ [providerField]: providerId }, { email: cleanEmail }],
  })

  if (!user) {
    user = await User.create({
      name: name?.trim() || cleanEmail.split('@')[0],
      email: cleanEmail,
      [providerField]: providerId,
      profilePictureUrl: profilePictureUrl || '',
    })
  } else {
    const updates = {
      [providerField]: providerId,
    }
    if (!user.profilePictureUrl && profilePictureUrl) {
      updates.profilePictureUrl = profilePictureUrl
    }
    await User.updateOne({ _id: user._id }, { $set: updates })
  }

  return user
}

function enterSocialSession(req, res) {
  req.session.regenerate((regenerateError) => {
    if (regenerateError) {
      console.error('Social login session failed:', regenerateError.message)
      return res.redirect(`${frontendUrl}/?authError=session_failed`)
    }

    req.session.user = {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    }

    req.session.save((saveError) => {
      if (saveError) {
        console.error('Social login session failed:', saveError.message)
        return res.redirect(`${frontendUrl}/?authError=session_failed`)
      }
      return res.redirect(`${frontendUrl}/`)
    })
  })
}

if (googleConfigured) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${callbackBaseUrl}/google/callback`,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value
          const user = await findOrCreateSocialUser({
            provider: 'google',
            providerId: profile.id,
            email,
            name: profile.displayName,
            profilePictureUrl: profile.photos?.[0]?.value,
          })
          done(null, user)
        } catch (error) {
          done(error)
        }
      },
    ),
  )
}

if (facebookConfigured) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: `${callbackBaseUrl}/facebook/callback`,
        profileFields: ['id', 'displayName', 'emails', 'photos'],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value
          const user = await findOrCreateSocialUser({
            provider: 'facebook',
            providerId: profile.id,
            email,
            name: profile.displayName,
            profilePictureUrl: profile.photos?.[0]?.value,
          })
          done(null, user)
        } catch (error) {
          done(error)
        }
      },
    ),
  )
}

router.get('/google', (req, res, next) => {
  if (!googleConfigured) {
    return res.status(503).json({
      error: 'Google login is not configured.',
    })
  }
  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })(req, res, next)
})

router.get(
  '/google/callback',
  (req, res, next) => {
    if (!googleConfigured) {
      return res.status(503).json({
        error: 'Google login is not configured.',
      })
    }
    return passport.authenticate('google', {
      session: false,
      failureRedirect: `${frontendUrl}/?authError=social_login_failed`,
    })(req, res, next)
  },
  enterSocialSession,
)

router.get('/facebook', (req, res, next) => {
  if (!facebookConfigured) {
    return res.status(503).json({
      error: 'Facebook login is not configured.',
    })
  }
  return passport.authenticate('facebook', {
    scope: ['email'],
    session: false,
  })(req, res, next)
})

router.get(
  '/facebook/callback',
  (req, res, next) => {
    if (!facebookConfigured) {
      return res.status(503).json({
        error: 'Facebook login is not configured.',
      })
    }
    return passport.authenticate('facebook', {
      session: false,
      failureRedirect: `${frontendUrl}/?authError=social_login_failed`,
    })(req, res, next)
  },
  enterSocialSession,
)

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

    if (!user || !user.passwordHash || !await bcrypt.compare(password, user.passwordHash)) {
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