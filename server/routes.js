import { Router } from 'express'
import crypto from 'crypto'
import { config } from './config.js'
import { vonageClient } from './client.js'

const router = Router()

const authTokens = new Map()
const TOKEN_TTL_MS = 30 * 60 * 1000

function createToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function isAuthRequired() {
  return config.pinCode.length > 0
}

export function isTokenValid(token) {
  const entry = authTokens.get(token)
  if (!entry) return false
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    authTokens.delete(token)
    return false
  }
  return true
}

export function loginWithPin(pin) {
  if (!isAuthRequired()) {
    const token = createToken()
    authTokens.set(token, { expiresIn: null })
    return { success: true, token }
  }
  const pinHash = crypto.createHash('sha256').update(pin).digest('hex')
  const expectedHash = crypto.createHash('sha256').update(config.pinCode).digest('hex')
  if (pinHash === expectedHash) {
    const token = createToken()
    authTokens.set(token, { expiresAt: Date.now() + TOKEN_TTL_MS })
    return { success: true, token }
  }
  return { success: false, error: 'Invalid PIN' }
}

export function logoutToken(token) {
  authTokens.delete(token)
}

export function cleanupExpiredTokens() {
  const now = Date.now()
  for (const [token, entry] of authTokens.entries()) {
    if (entry.expiresAt && now > entry.expiresAt) {
      authTokens.delete(token)
    }
  }
}
setInterval(cleanupExpiredTokens, 60 * 1000 * 60)

// Validation helpers
const PHONE_REGEX = /^\d{7,15}$/
const COUNTRY_REGEX = /^[A-Z]{2}$/

function validateBody(req, res) {
  const { msisdn, country } = req.body

  if (!msisdn || !country) {
    return res.status(400).json({ error: 'msisdn and country are required' })
  }

  if (!PHONE_REGEX.test(msisdn)) {
    return res.status(400).json({ error: 'Invalid msisdn format. Use digits only (7-15 characters).' })
  }

  const normalizedCountry = country.toUpperCase()
  if (!COUNTRY_REGEX.test(normalizedCountry)) {
    return res.status(400).json({ error: 'Invalid country code. Use ISO 3166-1 alpha-2 format (e.g., ES, US).' })
  }

  req.body.country = normalizedCountry
  return null
}

function safeError(error) {
  const status = error.response?.status || 500
  const message = error.response?.data?.error || 'An internal error occurred'
  return { status, data: { error: message } }
}

// Virtual Operator mock responses (deterministic based on input)
function hashStr(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash |= 0
  }
  return Math.abs(hash)
}

function getMockResponse(feature, msisdn, country) {
  const hash = hashStr(`${feature}:${msisdn}:${country}`)
  const rand = () => (hash % 1000) / 1000

  const responses = {
    'sim-swap': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      sim_swap: {
        has_swapped: rand() > 0.5,
        swap_date: rand() > 0.5 ? '2024-01-15T10:30:00Z' : null,
      },
    },
    'subscriber-match': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      subscriber_match: {
        match_status: rand() > 0.3 ? 'MATCH' : 'NO_MATCH',
        match_date: '2024-01-20T14:00:00Z',
      },
    },
    'roaming': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      roaming: {
        is_roaming: rand() > 0.6,
        roaming_country: rand() > 0.6 ? 'FR' : null,
        roaming_network: rand() > 0.6 ? '208-01' : null,
      },
    },
    'reachability': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      reachability: {
        status: rand() > 0.2 ? 'REACHABLE' : 'UNREACHABLE',
        checked_at: new Date().toISOString(),
      },
    },
    'device-swap': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      device_swap: {
        has_swapped: rand() > 0.7,
        swap_date: rand() > 0.7 ? '2024-02-01T08:00:00Z' : null,
      },
    },
    'location-verification': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      location_verification: {
        verification_status: rand() > 0.3 ? 'VERIFIED' : 'NOT_VERIFIED',
        location: {
          latitude: 40 + rand() * 10,
          longitude: -5 + rand() * 10,
        },
      },
    },
    'device-location': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      location: {
        latitude: 40 + rand() * 10,
        longitude: -5 + rand() * 10,
        accuracy: Math.round(50 + rand() * 500),
        timestamp: new Date().toISOString(),
      },
    },
    'qod': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      status: 'pending',
    },
    'silent-auth': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      status: 'pending',
    },
    'advanced-silent-auth': {
      msisdn,
      country,
      request_id: `req_${hash}`,
      status: 'pending',
    },
  }

  return responses[feature] || { error: 'Unknown feature' }
}

function getPollResponse(feature, requestId) {
  const hash = parseInt(requestId.replace('req_', '') || '0')
  const rand = () => (hash % 1000) / 1000

  const responses = {
    'qod': {
      request_id: requestId,
      status: 'completed',
      result: {
        network_quality: rand() > 0.3 ? 'GOOD' : 'POOR',
        sms_delivery_probability: Math.round(70 + rand() * 30),
      },
    },
    'silent-auth': {
      request_id: requestId,
      status: 'completed',
      result: {
        authentication_status: rand() > 0.3 ? 'AUTHENTICATED' : 'FAILED',
        channel: 'SILENT_AUTH',
      },
    },
    'advanced-silent-auth': {
      request_id: requestId,
      status: 'completed',
      result: {
        authentication_status: rand() > 0.3 ? 'AUTHENTICATED' : 'FAILED',
        channel: 'ADVANCED_SILENT_AUTH',
        security_level: rand() > 0.5 ? 'HIGH' : 'MEDIUM',
      },
    },
  }

  return responses[feature] || { request_id: requestId, status: 'unknown' }
}

// SIM Swap
router.post('/sim-swap', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    // Try real API first, fallback to mock
    try {
      const response = await vonageClient.post('/insights/sim-swap', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      // Virtual Operator mock response
      const result = getMockResponse('sim-swap', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Subscriber Match
router.post('/subscriber-match', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/subscriber-match', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('subscriber-match', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Roaming
router.post('/roaming', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/roaming', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('roaming', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Reachability
router.post('/reachability', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/reachability', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('reachability', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Device Swap
router.post('/device-swap', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/device-swap', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('device-swap', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Location Verification
router.post('/location-verification', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/location-verification', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('location-verification', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Device Location Retrieval
router.post('/device-location', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/device-location', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('device-location', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Quality on Demand (QoD) - Create
router.post('/qod', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/qod', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('qod', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Quality on Demand (QoD) - Get status
router.get('/qod/:id', async (req, res) => {
  try {
    const response = await vonageClient.get(`/qod/${req.params.id}`)
    return res.json(response.data)
  } catch {
    const result = getPollResponse('qod', req.params.id)
    return res.json(result)
  }
})

// Silent Authentication - Start
router.post('/silent-auth', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/silent-auth', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('silent-auth', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Silent Authentication - Check status
router.get('/silent-auth/:id', async (req, res) => {
  try {
    const response = await vonageClient.get(`/silent-auth/${req.params.id}`)
    return res.json(response.data)
  } catch {
    const result = getPollResponse('silent-auth', req.params.id)
    return res.json(result)
  }
})

// Advanced Silent Authentication - Start
router.post('/advanced-silent-auth', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/advanced-silent-auth', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('advanced-silent-auth', req.body.msisdn, req.body.country)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Advanced Silent Authentication - Check status
router.get('/advanced-silent-auth/:id', async (req, res) => {
  try {
    const response = await vonageClient.get(`/advanced-silent-auth/${req.params.id}`)
    return res.json(response.data)
  } catch {
    const result = getPollResponse('advanced-silent-auth', req.params.id)
    return res.json(result)
  }
})

// Auth - Login
router.post('/login', (req, res) => {
  const { pin } = req.body
  if (!pin) {
    return res.status(400).json({ error: 'Pin is required' })
  }
  const result = loginWithPin(pin)
  if (result.success) {
    return res.json({ token: result.token })
  }
  return res.status(401).json({ error: result.error })
})

export default router
