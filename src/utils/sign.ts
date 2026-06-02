import { v4 as uuidv4 } from 'uuid'

const SECRET = 'erp-secret-key-2024'

export function generateNonce(): string {
  return uuidv4()
}

export function generateTimestamp(): string {
  return Date.now().toString()
}

async function hmacSha256(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const keyData = encoder.encode(secret)
  const messageData = encoder.encode(message)
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData)
  
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function sign(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  body?: unknown
): Promise<string> {
  const bodyStr = body ? JSON.stringify(body) : ''
  const message = `${method.toUpperCase()}${path}${timestamp}${nonce}${bodyStr}`
  return hmacSha256(message, SECRET)
}

export interface SignHeaders {
  'X-Timestamp': string
  'X-Nonce': string
  'X-Sign': string
}

export async function generateSignHeaders(
  method: string,
  path: string,
  body?: unknown
): Promise<SignHeaders> {
  const timestamp = generateTimestamp()
  const nonce = generateNonce()
  const signature = await sign(method, path, timestamp, nonce, body)
  return {
    'X-Timestamp': timestamp,
    'X-Nonce': nonce,
    'X-Sign': signature
  }
}
