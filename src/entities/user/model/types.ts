import type { ZodiacSign } from '@/shared/lib/date'

export interface UserProfile {
  id: string
  name: string
  email: string | null
  birthDate: string
  timezone: string
  locale: string
  interests: string[]
  age: number
  zodiac: ZodiacSign
  createdAt: string
  updatedAt: string
}
