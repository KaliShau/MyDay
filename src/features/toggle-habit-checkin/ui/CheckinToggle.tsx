'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Spinner } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import {
  removeHabitCheckin,
  setHabitCheckin,
} from '../api/checkin-api'

export function CheckinToggle({
  habitId,
  date,
  completed,
  color,
  title,
}: {
  habitId: string
  date: string
  completed: boolean
  color: string
  title: string
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function toggle() {
    if (pending) return
    setPending(true)

    try {
      if (completed) {
        await removeHabitCheckin(habitId, date)
      } else {
        await setHabitCheckin(habitId, date, true)
      }
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type='button'
      onClick={toggle}
      disabled={pending}
      aria-pressed={completed}
      aria-label={
        completed
          ? `Снять отметку «${title}» за ${date}`
          : `Отметить «${title}» за ${date}`
      }
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition',
        completed
          ? 'border-transparent text-white shadow-sm'
          : 'border-line bg-surface text-transparent hover:border-accent/60',
        pending && 'opacity-60'
      )}
      style={completed ? { backgroundColor: color } : undefined}
    >
      {pending ? (
        <Spinner className='size-3.5 text-muted' />
      ) : (
        <svg
          viewBox='0 0 16 16'
          fill='none'
          className='size-4'
          aria-hidden
        >
          <path
            d='M3 8.5 6.2 11.5 13 4.5'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      )}
    </button>
  )
}
