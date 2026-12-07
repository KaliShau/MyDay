'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Field, Input } from '@/shared/ui'
import { login } from '../api/auth-api'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const formData = new FormData(event.currentTarget)

    try {
      await login({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      })
      router.replace('/')
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось войти в аккаунт'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-4' noValidate>
      <Field label='Email'>
        <Input
          name='email'
          type='email'
          autoComplete='email'
          placeholder='you@example.com'
          required
          autoFocus
        />
      </Field>

      <Field label='Пароль'>
        <Input
          name='password'
          type='password'
          autoComplete='current-password'
          placeholder='••••••••'
          required
        />
      </Field>

      {error && (
        <p
          role='alert'
          className='rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger'
        >
          {error}
        </p>
      )}

      <Button type='submit' size='lg' loading={pending} className='w-full'>
        Войти в кабинет
      </Button>

      <p className='text-center text-xs text-muted'>
        Демо-доступ:{' '}
        <span className='font-medium text-ink'>demo@myday.local</span> /{' '}
        <span className='font-medium text-ink'>demo12345</span>
      </p>
    </form>
  )
}
