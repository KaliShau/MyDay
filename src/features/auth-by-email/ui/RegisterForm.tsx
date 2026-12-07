'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Field, Input } from '@/shared/ui'
import { todayDateOnly } from '@/shared/lib/date'
import { register } from '../api/auth-api'

export function RegisterForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const today = todayDateOnly()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') ?? '')
    const passwordRepeat = String(formData.get('passwordRepeat') ?? '')

    if (password !== passwordRepeat) {
      setError('Пароли не совпадают')
      setPending(false)
      return
    }

    const interests = String(formData.get('interests') ?? '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    try {
      await register({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        password,
        birthDate: String(formData.get('birthDate') ?? ''),
        interests,
      })
      router.replace('/')
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Не удалось создать аккаунт'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-3.5' noValidate>
      <div className='grid gap-3.5 sm:grid-cols-2'>
        <Field label='Имя'>
          <Input name='name' placeholder='Как вас зовут?' maxLength={80} required />
        </Field>
        <Field label='Дата рождения'>
          <Input name='birthDate' type='date' max={today} required />
        </Field>
      </div>

      <Field label='Email'>
        <Input
          name='email'
          type='email'
          autoComplete='email'
          placeholder='you@example.com'
          required
        />
      </Field>

      <div className='grid gap-3.5 sm:grid-cols-2'>
        <Field label='Пароль' hint='Минимум 8 символов'>
          <Input
            name='password'
            type='password'
            autoComplete='new-password'
            placeholder='••••••••'
            minLength={8}
            required
          />
        </Field>
        <Field label='Повторите пароль'>
          <Input
            name='passwordRepeat'
            type='password'
            autoComplete='new-password'
            placeholder='••••••••'
            minLength={8}
            required
          />
        </Field>
      </div>

      <Field
        label='Интересы'
        hint='Через запятую: технологии, кино, путешествия'
      >
        <Input name='interests' placeholder='технологии, наука, кино' />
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
        Создать аккаунт
      </Button>
    </form>
  )
}
