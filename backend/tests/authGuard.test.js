import { describe, it, expect, vi } from 'vitest'
import authGuard from '../../middleware/auth.mjs'

describe('Authentication guard', () => {
  it('blocks a logged-out user with HTTP 401', () => {
    const req = { session: {} }
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    }
    const next = vi.fn()

    authGuard(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      error: "You're not logged in.",
    })
    expect(next).not.toHaveBeenCalled()
  })

  it('allows a logged-in user to continue', () => {
  const req = {
    session: { user: { id: 'test-user-id' } },
  }
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  }
  const next = vi.fn()

  authGuard(req, res, next)

  expect(next).toHaveBeenCalledTimes(1)
  expect(res.status).not.toHaveBeenCalled()
  expect(res.json).not.toHaveBeenCalled()
})
it('returns HTTP 401 when the session is missing', () => {
  const req = {}
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  }
  const next = vi.fn()

  authGuard(req, res, next)

  expect(res.status).toHaveBeenCalledWith(401)
  expect(res.json).toHaveBeenCalledWith({
    error: "You're not logged in.",
  })
  expect(next).not.toHaveBeenCalled()
})

})