import axios from 'axios'
import { config } from './config.js'

const BASE_URL = `https://${config.apiHost}/v1`
const REQUEST_TIMEOUT = parseInt(process.env.API_TIMEOUT || '30000')

export const vonageClient = axios.create({
  baseURL: BASE_URL,
  auth: {
    username: config.apikey,
    password: config.apisecret,
  },
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: REQUEST_TIMEOUT,
})
