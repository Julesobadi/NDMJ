import express from 'express'

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ message: 'The Express backend is connected.' })
})

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`)
})

// npm install cors
