'use client'

import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'

type Mode = 'login' | 'register'

export function AuthPanel() {
  const [mode, setMode] = useState<Mode>('login')

  return (
    <div>
      <div className='mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-surface-muted p-1'>
        {(
          [
            ['login', 'Вход'],
            ['register', 'Регистрация'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type='button'
            onClick={() => setMode(value)}
            className={cn(
              'h-9 rounded-xl text-sm font-semibold transition',
              mode === value
                ? 'bg-surface text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'login' ? <LoginForm /> : <RegisterForm />}
    </div>
  )
}
