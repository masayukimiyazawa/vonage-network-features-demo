import dotenv from 'dotenv'
dotenv.config()

export const config = {
  apikey: process.env.VONAGE_API_KEY || '',
  apisecret: process.env.VONAGE_API_SECRET || '',
  apiHost: process.env.VONAGE_API_HOST || 'api-eu.vonage.com',
  serverPort: parseInt(process.env.SERVER_PORT || '3001'),
  pinCode: process.env.VITE_PIN_CODE || '',
}
