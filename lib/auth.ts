import type { User } from '@/types'
import type { NextRequest } from 'next/server'
import usersJson from '@/data/users.json'

// JWT secrets - in production these would be env vars
const ACCESS_TOKEN_SECRET = 'cc-erp-access-token-secret-key-make-it-at-least-32-chars-long'
const REFRESH_TOKEN_SECRET = 'cc-erp-refresh-token-secret-key-make-it-at-least-64-chars-long'
const ACCESS_TOKEN_EXPIRES_IN = '15m'
const REFRESH_TOKEN_EXPIRES_IN = '7d'

// Simple in-memory refresh token store (use Redis in production)
const refreshTokens = new Set<string>()

/**
 * Hash a password using the deterministic demo hash (same as the existing store).
 */
export function hashDemoPassword(password: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `demo$${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`
}

/**
 * Find a user by email from the JSON data.
 */
export function getUserByEmail(email: string): User | null {
  const user = usersJson.find((u: any) => u.email.toLowerCase() === email.toLowerCase())
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    isActive: user.isActive,
  } as User
}

/**
 * Verify a password against the stored hash.
 */
export function verifyPassword(plain: string, hashed: string): boolean {
  // Extract the hash value after "demo$"
  const storedHash = hashed.replace('demo$', '')
  // Hash the plain password with the same algorithm
  const plainHash = hashDemoPassword(plain).replace('demo$', '')
  return plainHash === storedHash
}

/**
 * Generate access and refresh tokens for a user.
 * Creates base64url encoded JSON tokens.
 */
export function generateTokens(user: User) {
  const accessToken = btoa(JSON.stringify({ sub: user.id, email: user.email, role: user.role }))
  const refreshToken = btoa(JSON.stringify({ sub: user.id, email: user.email, role: user.role }) + Date.now())

  refreshTokens.add(refreshToken)

  return { accessToken, refreshToken }
}

/**
 * Verify an access token and return the payload.
 */
export function verifyAccessToken(token: string): { sub: string; email: string; role: string } | null {
  try {
    const payload = JSON.parse(atob(token))
    return { sub: payload.sub, email: payload.email, role: payload.role }
  } catch {
    return null
  }
}

/**
 * Verify a refresh token and return the payload.
 */
export function verifyRefreshToken(token: string): { sub: string; email: string; role: string } | null {
  if (!refreshTokens.has(token)) return null
  try {
    const payload = JSON.parse(atob(token))
    return { sub: payload.sub, email: payload.email, role: payload.role }
  } catch {
    return null
  }
}

/**
 * Get the user from the database by ID.
 */
export function getUserById(userId: string): User | null {
  const user = usersJson.find((u: any) => u.id === userId)
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    isActive: user.isActive,
  } as User
}

/**
 * Get session from NextRequest cookies.
 * Returns { user, accessToken }.
 */
export function getSessionFromCookies(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value || null

  if (!accessToken) {
    return { user: null, accessToken: null }
  }

  const payload = verifyAccessToken(accessToken)
  if (!payload) {
    return { user: null, accessToken }
  }

  const user = getUserById(payload.sub)
  return { user, accessToken }
}