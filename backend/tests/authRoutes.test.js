import express from 'express'
import session from 'express-session'
import request from 'supertest'
import { describe, it, expect } from 'vitest'
import authRoutes from '../routes/authRoutes.js'

const app = express()

app.use(express.json())
app.use(session({
  secret: 'test-only-session-secret',
  resave: false,
  saveUninitialized: false,
}))
app.use('/api/auth', authRoutes)

describe('Protected profile API', () => {
  it('reports that Google login is not configured', async () => {
    const response = await request(app).get('/api/auth/google')

    expect(response.status).toBe(503)
  })

  it('reports that Facebook login is not configured', async () => {
    const response = await request(app).get('/api/auth/facebook')

    expect(response.status).toBe(503)
  })

  it('rejects a logged-out request with HTTP 401', async () => {
    const response = await request(app)
      .get('/api/auth/profile')

    expect(response.status).toBe(401)
    expect(response.body).toEqual({
      error: "You're not logged in.",
    })
  })

  it('rejects a logged-out theme update with HTTP 401', async () => {
  const response = await request(app)
    .patch('/api/auth/preferences')
    .send({ theme: 'dark' })

  expect(response.status).toBe(401)
  expect(response.body).toEqual({
    error: "You're not logged in.",
  })
})

it('rejects a logged-out profile update with HTTP 401', async () => {
  const response = await request(app)
    .patch('/api/auth/profile')
    .send({
      name: 'Changed name',
      bio: 'Changed bio',
    })

  expect(response.status).toBe(401)
  expect(response.body).toEqual({
    error: "You're not logged in.",
  })
})

})