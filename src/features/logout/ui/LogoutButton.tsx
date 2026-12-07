'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/shared/ui'
import { logout } from '../api/logout'

export function LogoutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleLogout() {
    setPending(true)
    try {
      await logout()
      router.replace('/login')
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type='button'
      variant='ghost'
      size='sm'
      loading={pending}
      onClick={handleLogout}
      title='Выйти из аккаунта'
    >
      Выйти
    </Button>
  )
}
