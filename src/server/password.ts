import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const N = 16384
const R = 8
const P = 1
const KEY_LENGTH = 64

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N, r: R, p: P }, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

/** Формат: scrypt$N$r$p$salt$hash */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const key = await deriveKey(password, salt)
  return `scrypt$${N}$${R}$${P}$${salt}$${key.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [algorithm, n, r, p, salt, hash] = storedHash.split('$')

  if (algorithm !== 'scrypt' || !salt || !hash) return false

  try {
    const key = await new Promise<Buffer>((resolve, reject) => {
      scrypt(
        password,
        salt,
        hash.length / 2,
        { N: Number(n), r: Number(r), p: Number(p) },
        (error, derived) => {
          if (error) reject(error)
          else resolve(derived)
        }
      )
    })

    const expected = Buffer.from(hash, 'hex')
    return expected.length === key.length && timingSafeEqual(expected, key)
  } catch {
    return false
  }
}
