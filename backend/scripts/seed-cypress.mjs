import { randomUUID } from 'node:crypto'

if (process.env.GITHUB_ACTIONS !== 'true' ||
    process.env.MONGODB_URI !== 'mongodb://127.0.0.1:27017/ndmj_cypress') {
  throw new Error('This seed script only runs against the temporary CI database.')
}

const baseUrl = 'http://127.0.0.1:3000'
const email = `seed-${randomUUID()}@example.com`
const password = 'CypressSeed123!'

async function post(path, body, cookie) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Seed failed: POST ${path} returned HTTP ${response.status}`)
  }

  return response
}

await post('/api/auth/register', { name: 'Cypress Seed', email, password })
const login = await post('/api/auth/login', { email, password })
const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')

if (!cookie) throw new Error('Seed account login did not return a session cookie.')

await post('/api/recipes', {
  recipeName: 'Cypress Banana Toast',
  category: 'Breakfast',
  prepTime: 5,
  ingredients: [{ name: 'Banana', quantity: 1, unit: 'pcs' }],
  instructions: 'Slice the banana and place it on toast.',
  visibility: 'public',
}, cookie)

console.log('Seeded one public recipe in the Cypress test database.')