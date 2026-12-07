'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Spinner } from '@/shared/ui'
import { deleteCalendarEvent } from '../api/delete-event'

export function DeleteEventButton({
  eventId,
  title,
}: {
  eventId: string
  title: string
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    if (
      !window.confirm(`Удалить событие «${title}»?`) ||
      pending
    ) {
      return
    }

    setPending(true)
    try {
      await deleteCalendarEvent(eventId)
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type='button'
      onClick={handleDelete}
      disabled={pending}
      title='Удалить событие'
      aria-label={`Удалить событие «${title}»`}
      className='flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger disabled:opacity-50'
    >
      {pending ? (
        <Spinner className='size-3.5' />
      ) : (
        <svg viewBox='0 0 16 16' fill='none' className='size-3.5' aria-hidden>
          <path
            d='M3.5 4.5h9M6 4.5V3h4v1.5M5 4.5l.5 8h5l.5-8'
            stroke='currentColor'
            strokeWidth='1.4'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      )}
    </button>
  )
}
