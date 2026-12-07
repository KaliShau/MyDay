import type { Metadata } from 'next'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/server/auth'
import { LoginView } from '@/views/login'

export const metadata: Metadata = {
  title: 'Вход',
}

export const instant = false

export default async function LoginPage() {
  await connection()

  const user = await getCurrentUser()
  if (user) redirect('/')

  return <LoginView />
}
