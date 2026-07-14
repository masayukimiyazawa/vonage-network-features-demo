import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import featureRoutes, { isAuthRequired, isTokenValid, logoutToken } from './routes.js'
import { config } from './config.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()

// CORS - restrict to allowed origins
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [process.env.VITE_API_URL || 'http://localhost:5173'],
  credentials: true,
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

// Request size limit
app.use(express.json({ limit: '10kb' }))

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  next()
})

// VCR health check route
app.get('/_/health', (req, res) => {
  res.sendStatus(200)
})

// API health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// App config for frontend
app.get('/api/config', (req, res) => {
  res.json({
    authRequired: isAuthRequired(),
  })
})

// Auth - Logout
app.post('/api/logout', (req, res) => {
  const token = req.headers.authorization || req.query.token
  if (token) {
    logoutToken(token)
  }
  res.json({ success: true })
})

// Auth middleware for feature routes
app.use('/api', (req, res, next) => {
  if (!isAuthRequired()) return next()
  if (req.path.includes('/login')) return next()

  const token = req.headers.authorization || req.query.token
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if (!isTokenValid(token)) {
    return res.status(401).json({ error: 'Token expired or invalid' })
  }

  next()
})

// Feature routes
app.use('/api', featureRoutes)

// Serve static frontend files
const distPath = join(__dirname, '..', 'dist')
app.use(express.static(distPath))

// SPA fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(join(distPath, 'index.html'))
})

const port = process.env.VCR_PORT || config.serverPort
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${port}`)
})
