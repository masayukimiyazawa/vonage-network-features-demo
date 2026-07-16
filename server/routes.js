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
    return { success: true, token, expiresAt: null }
  }
  const pinHash = crypto.createHash('sha256').update(pin).digest('hex')
  const expectedHash = crypto.createHash('sha256').update(config.pinCode).digest('hex')
  if (pinHash === expectedHash) {
    const token = createToken()
    const expiresAt = Date.now() + TOKEN_TTL_MS
    authTokens.set(token, { expiresAt })
    return { success: true, token, expiresAt }
  }
  return { success: false, error: 'Invalid PIN' }
}

export function logoutToken(token) {
  authTokens.delete(token)
}

export function refreshToken(token) {
  const entry = authTokens.get(token)
  if (!entry) return null
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    authTokens.delete(token)
    return null
  }
  const newToken = createToken()
  authTokens.set(newToken, { expiresAt: Date.now() + TOKEN_TTL_MS })
  authTokens.delete(token)
  return newToken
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
const VIRTUAL_OPERATORS = ['990123400', '990123411', '990123422', '990123433', '990123444', '990123455', '990123466', '990123477', '990123488', '990123499']
const UNKNOWN_NUMBER = '990123499'
const INVALID_MSG = 'Invalid number. Only the following Virtual Operator numbers are allowed: 990123400, 990123411, 990123422, 990123433, 990123444, 990123455, 990123466, 990123477, 990123488, 990123499.'

const deterministicResults = new Map()

const SIM_SWAP_RESPONSES = {
  '990123400': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123411': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123422': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123433': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123444': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123455': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123466': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123477': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123488': { latest_sim_swap_at: '2017-11-14T01:07:28Z', is_swapped: true, status: { code: 'OK', message: 'Success' } },
}

const SUBSCRIBER_MATCH_RESPONSES = {
  '990123400': { given_name_match: 'DATA_UNAVAILABLE', family_name_match: 'DATA_UNAVAILABLE', birthdate_match: 'DATA_UNAVAILABLE', status: { code: 'OK', message: 'Success.' } },
  '990123411': { given_name_match: 'EXACT', family_name_match: 'EXACT', birthdate_match: 'EXACT', status: { code: 'OK', message: 'Success.' } },
  '990123422': { given_name_match: 'HIGH', family_name_match: 'HIGH', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
  '990123433': { given_name_match: 'PARTIAL', family_name_match: 'PARTIAL', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
  '990123444': { given_name_match: 'LOW', family_name_match: 'LOW', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
  '990123455': { given_name_match: 'NONE', family_name_match: 'NONE', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
  '990123466': { given_name_match: 'NONE', family_name_match: 'NONE', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
  '990123477': { given_name_match: 'EXACT', family_name_match: 'EXACT', birthdate_match: 'EXACT', status: { code: 'OK', message: 'Success.' } },
  '990123488': { given_name_match: 'NONE', family_name_match: 'NONE', birthdate_match: 'NONE', status: { code: 'OK', message: 'Success.' } },
}

const LOCATION_VERIFICATION_RESPONSES = {
  '990123400': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'TRUE', status: { code: 'OK', message: 'Success' } },
  '990123411': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'PARTIAL', match_rate: 50, status: { code: 'OK', message: 'Success' } },
  '990123422': { is_verified: 'UNKNOWN', status: { code: 'OK', message: 'The insight was processed successfully.' } },
  '990123433': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'FALSE', status: { code: 'OK', message: 'Success' } },
  '990123444': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'TRUE', status: { code: 'OK', message: 'Success' } },
  '990123455': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'FALSE', status: { code: 'OK', message: 'Success' } },
  '990123466': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'TRUE', status: { code: 'OK', message: 'Success' } },
  '990123477': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'FALSE', status: { code: 'OK', message: 'Success' } },
  '990123488': { latest_location_at: '2023-09-07T10:40:52Z', is_verified: 'TRUE', status: { code: 'OK', message: 'Success' } },
}

const REACHABILITY_RESPONSES = {
  '990123400': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['DATA', 'SMS'], status: { code: 'OK', message: 'Success' } },
  '990123411': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['DATA'], status: { code: 'OK', message: 'Success' } },
  '990123422': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['SMS'], status: { code: 'OK', message: 'Success' } },
  '990123433': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: false, status: { code: 'OK', message: 'Success' } },
  '990123444': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['DATA', 'SMS'], status: { code: 'OK', message: 'Success' } },
  '990123455': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['DATA'], status: { code: 'OK', message: 'Success' } },
  '990123466': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['SMS'], status: { code: 'OK', message: 'Success' } },
  '990123477': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: false, status: { code: 'OK', message: 'Success' } },
  '990123488': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_reachable: true, connectivity: ['DATA', 'SMS'], status: { code: 'OK', message: 'Success' } },
}

const ROAMING_RESPONSES = {
  '990123400': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, country_codes: ['GB'], status: { code: 'OK', message: 'Success' } },
  '990123411': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, country_codes: ['DE'], status: { code: 'OK', message: 'Success' } },
  '990123422': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, country_codes: ['US'], status: { code: 'OK', message: 'Success' } },
  '990123433': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, country_codes: ['BL,GF,GP,MF,MQ'], status: { code: 'OK', message: 'Success' } },
  '990123444': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, country_codes: ['BR'], status: { code: 'OK', message: 'Success' } },
  '990123455': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, status: { code: 'OK', message: 'Success' } },
  '990123466': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: true, status: { code: 'OK', message: 'Success' } },
  '990123477': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: false, status: { code: 'OK', message: 'Success' } },
  '990123488': { latest_status_at: new Date(Date.now() - 120000).toISOString(), is_roaming: false, status: { code: 'OK', message: 'Success' } },
}

const DEVICE_SWAP_RESPONSES = {
  '990123400': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: true, status: { code: 'OK', message: 'Success' } },
  '990123411': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: true, status: { code: 'OK', message: 'Success' } },
  '990123422': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123433': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123444': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123455': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123466': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123477': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
  '990123488': { latest_device_swap_at: '2017-11-14T01:07:28Z', is_swapped: false, status: { code: 'OK', message: 'Success' } },
}

const FORMAT_RESPONSE = {
  country_code: 'XX',
  country_name: 'Virtual',
  country_prefix: '990',
  offline_location: 'Virtual',
  time_zones: ['UTC'],
  number_international: '+990123411',
  number_national: '123411',
  is_valid_format: true,
  status: { code: 'OK', message: 'Success' }
}

const CARRIER_RESPONSE = {
  name: 'Virtual CSP',
  network_type: 'MOBILE',
  country_code: 'XX',
  network_code: '00101',
  status: { code: 'OK', message: 'Success' }
}

const DEVICE_LOCATION_RESPONSES = {
  '990123400': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.707815, longitude: 7.12874 }, radius: 200 } },
  '990123411': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.722112, longitude: 7.113625 }, radius: 200 } },
  '990123422': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.737057, longitude: 7.101254 }, radius: 200 } },
  '990123433': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.724535, longitude: 7.09315 }, radius: 200 } },
  '990123444': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.701605, longitude: 7.103051 }, radius: 200 } },
  '990123455': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 50.701605, longitude: 7.103051 }, radius: 200 } },
  '990123466': { lastLocationTime: new Date().toISOString(), area: { areaType: 'POLYGON', vertices: [{ latitude: 50.732896, longitude: 7.102896 }, { latitude: 50.731849, longitude: 7.104989 }, { latitude: 50.732545, longitude: 7.105906 }, { latitude: 50.733659, longitude: 7.103809 }] } },
  '990123477': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 28.4256, longitude: -81.46888 }, radius: 200 } },
  '990123488': { lastLocationTime: new Date().toISOString(), area: { areaType: 'CIRCLE', center: { latitude: 39.013607, longitude: -94.537209 }, radius: 200 } },
}

const QOD_RESPONSES = {
  '990123400': { qos_profile: 'LOW_LATENCY', status: 'AVAILABLE', duration: 3600 },
  '990123411': { qos_profile: 'LOW_LATENCY', status: 'AVAILABLE', duration: 3600 },
  '990123422': { qos_profile: 'LOW_LATENCY', status: 'AVAILABLE', duration: 3600 },
  '990123433': { qos_profile: 'LOW_LATENCY', status: 'UNAVAILABLE', statusInfo: 'NETWORK_TERMINATED' },
  '990123444': { qos_profile: 'LOW_LATENCY', status: 'UNAVAILABLE', statusInfo: 'NETWORK_TERMINATED' },
  '990123455': { qos_profile: 'LOW_LATENCY', status: 'AVAILABLE', duration: 3600 },
  '990123466': { qos_profile: 'LOW_LATENCY', status: 'UNAVAILABLE', statusInfo: 'NETWORK_TERMINATED' },
  '990123477': { qos_profile: 'LOW_LATENCY', status: 'UNAVAILABLE', statusInfo: 'NETWORK_TERMINATED' },
  '990123488': { qos_profile: 'LOW_LATENCY', status: 'UNAVAILABLE', statusInfo: 'NETWORK_TERMINATED' },
  '990123499': { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } },
}

const SILENT_AUTH_RESPONSES = {
  '990123400': { authentication_status: 'AUTHENTICATED', status: { code: 'OK', message: 'Success' } },
  '990123411': { authentication_status: 'AUTHENTICATED', status: { code: 'OK', message: 'Success' } },
  '990123422': { authentication_status: 'AUTHENTICATED', status: { code: 'OK', message: 'Success' } },
  '990123433': { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } },
  '990123444': { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } },
  '990123455': { authentication_status: 'AUTHENTICATED', status: { code: 'OK', message: 'Success' } },
  '990123466': { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } },
  '990123477': { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } },
  '990123488': { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } },
  '990123499': { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } },
}

function getInsightKey(feature) {
  return feature.replace(/-/g, '_')
}

function getMockResponse(feature, msisdn) {
  const requestId = crypto.randomUUID()

  if (!VIRTUAL_OPERATORS.includes(msisdn)) {
    return { status: { code: 'INVALID_NUMBER_FORMAT', message: INVALID_MSG } }
  }

  const insightKey = getInsightKey(feature)

  if (msisdn === UNKNOWN_NUMBER) {
    const unknownResult = {
      sim_swap: { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } },
      subscriber_match: { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } },
      location_verification: { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } },
      reachability: { status: { code: 'NOT_FOUND', message: 'The phone number could not be found for this Insight' } },
      roaming: { status: { code: 'NOT_FOUND', message: 'The phone number could not be found for this Insight' } },
      device_swap: { status: { code: 'NOT_FOUND', message: 'The phone number could not be found for this Insight.' } },
      device_location: { status: { code: 'NOT_FOUND', message: 'The phone number could not be found for this Insight.' } },
    }

    if (unknownResult[insightKey]) {
      return { request_id: requestId, insights: { [insightKey]: unknownResult[insightKey] } }
    }

    // Format, Original Carrier, Current Carrier always return data even for unknown
    if (feature === 'format') {
      return { request_id: requestId, insights: { format: FORMAT_RESPONSE } }
    }
    if (feature === 'original-carrier' || feature === 'current-carrier') {
      return { request_id: requestId, insights: { [insightKey]: CARRIER_RESPONSE } }
    }

    return { request_id: requestId, insights: { [insightKey]: { status: { code: 'NOT_FOUND', message: 'Unknown phone number.' } } } }
  }

  const responseMap = {
    'sim-swap': SIM_SWAP_RESPONSES,
    'subscriber-match': SUBSCRIBER_MATCH_RESPONSES,
    'location-verification': LOCATION_VERIFICATION_RESPONSES,
    'reachability': REACHABILITY_RESPONSES,
    'roaming': ROAMING_RESPONSES,
    'device-swap': DEVICE_SWAP_RESPONSES,
    'device-location': DEVICE_LOCATION_RESPONSES,
    'qod': QOD_RESPONSES,
    'silent-auth': SILENT_AUTH_RESPONSES,
  }

  if (feature === 'format') {
    return { request_id: requestId, insights: { format: FORMAT_RESPONSE } }
  }

  if (feature === 'original-carrier' || feature === 'current-carrier') {
    return { request_id: requestId, insights: { [insightKey]: CARRIER_RESPONSE } }
  }

  const responseData = responseMap[feature]
  if (responseData) {
    return { request_id: requestId, insights: { [insightKey]: responseData[msisdn] || { status: { code: 'OK', message: 'Success' } } } }
  }

  return { request_id: requestId, insights: { [insightKey]: { status: { code: 'OK', message: 'Success' } } } }
}

function storePollResult(requestId, feature, msisdn) {
  const responseMap = {
    'qod': QOD_RESPONSES,
    'silent-auth': SILENT_AUTH_RESPONSES,
  }
  const responseData = responseMap[feature]
  const result = responseData?.[msisdn] || { status: { code: 'OK', message: 'Success' } }
  
  if (feature === 'qod') {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + (result.duration || 3600) * 1000)
    deterministicResults.set(requestId, {
      request_id: requestId,
      insights: { qod: { ...result, started_at: now.toISOString(), expires_at: expiresAt.toISOString() } },
    })
  } else {
    deterministicResults.set(requestId, {
      request_id: requestId,
      insights: { silent_auth: result },
    })
  }
}

function getPollResponse(requestId) {
  const cached = deterministicResults.get(requestId)
  if (cached) {
    return cached
  }
  return { request_id: requestId, insights: { status: { code: 'UNKNOWN', message: 'Request not found' } } }
}

// SIM Swap
router.post('/sim-swap', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/sim-swap', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('sim-swap', req.body.msisdn)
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
      const result = getMockResponse('subscriber-match', req.body.msisdn)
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
      const result = getMockResponse('roaming', req.body.msisdn)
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
      const result = getMockResponse('reachability', req.body.msisdn)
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
      const result = getMockResponse('device-swap', req.body.msisdn)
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
      const result = getMockResponse('location-verification', req.body.msisdn)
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
      const result = getMockResponse('device-location', req.body.msisdn)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Format
router.post('/format', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/format', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('format', req.body.msisdn)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Original Carrier
router.post('/original-carrier', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/original-carrier', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('original-carrier', req.body.msisdn)
      return res.json(result)
    }
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
  }
})

// Current Carrier
router.post('/current-carrier', async (req, res) => {
  try {
    const validation = validateBody(req, res)
    if (validation) return

    try {
      const response = await vonageClient.post('/insights/current-carrier', {
        msisdn: req.body.msisdn,
        country: req.body.country.toUpperCase(),
      })
      return res.json(response.data)
    } catch {
      const result = getMockResponse('current-carrier', req.body.msisdn)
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
      const sessionId = crypto.randomUUID()
      storePollResult(sessionId, 'qod', req.body.msisdn)
      const result = getPollResponse(sessionId)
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
    const result = getPollResponse(req.params.id)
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
      const requestId = crypto.randomUUID()
      const normalizedMsisdn = req.body.msisdn?.replace(/^\+/, '') || ''
      const mappedResponse = SILENT_AUTH_RESPONSES[normalizedMsisdn] || { authentication_status: 'FAILED', status: { code: 'OK', message: 'Success' } }
      return res.json({ request_id: requestId, insights: { silent_auth: mappedResponse } })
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
    const result = getPollResponse(req.params.id)
    return res.json(result)
  }
})

// Silent Authentication - Verify code
router.post('/silent-auth/:id/verify', async (req, res) => {
  try {
    const { code, msisdn } = req.body
    if (!code) {
      return res.status(400).json({ error: 'code is required' })
    }
    
    const requestId = req.params.id
    const normalizedMsisdn = msisdn?.replace(/^\+/, '') || ''
    
    // Check SILENT_AUTH_RESPONSES map first
    const mappedResponse = SILENT_AUTH_RESPONSES[normalizedMsisdn]
    let authentication_status
    if (mappedResponse) {
      authentication_status = mappedResponse.authentication_status
    } else {
      // Fall back to Virtual Operator logic for unmapped numbers
      const lastTwoDigits = normalizedMsisdn.slice(-2)
      const lastDigit = parseInt(normalizedMsisdn.slice(-1) || '0')
      
      if (lastTwoDigits === '99') {
        authentication_status = 'FAILED'
      } else if (lastDigit % 2 === 0) {
        authentication_status = 'AUTHENTICATED'
      } else {
        authentication_status = 'FAILED'
      }
    }
    
    return res.json({ 
      request_id: requestId, 
      insights: { silent_auth: { authentication_status, status: { code: 'OK', message: 'Success' } } }
    })
  } catch (error) {
    const { status, data } = safeError(error)
    res.status(status).json(data)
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
    return res.json({ token: result.token, expiresAt: result.expiresAt })
  }
  return res.status(401).json({ error: result.error })
})

// Auth - Refresh Token
router.post('/token/refresh', (req, res) => {
  const token = req.headers.authorization
  if (!token) {
    return res.status(401).json({ error: 'Token is required' })
  }
  const newToken = refreshToken(token)
  if (newToken) {
    return res.json({ token: newToken, expiresAt: Date.now() + TOKEN_TTL_MS })
  }
  return res.status(401).json({ error: 'Invalid or expired token' })
})

export default router
