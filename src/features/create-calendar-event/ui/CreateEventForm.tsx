'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Field, Input } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import { createCalendarEvent } from '../api/create-event'

export function CreateEventForm({
  date,
  className,
}: {
  date: string
  className?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [allDay, setAllDay] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)

    const formData = new FormData(event.currentTarget)

    try {
      await createCalendarEvent({
        title: String(formData.get('title') ?? ''),
        date: String(formData.get('date') ?? date),
        allDay,
        startTime: allDay ? null : String(formData.get('startTime') ?? ''),
        endTime: allDay ? null : String(formData.get('endTime') ?? ''),
        location: String(formData.get('location') ?? ''),
      })
      setOpen(false)
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось создать событие'
      )
    } finally {
      setPending(false)
    }
  }

  if (!open) {
    return (
      <div className={cn('flex justify-end', className)}>
        <Button
          type='button'
          variant='secondary'
          size='sm'
          onClick={() => setOpen(true)}
        >
          + Событие
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'space-y-3 rounded-2xl border border-line bg-surface-muted/60 p-4',
        className
      )}
    >
      <Field label='Название'>
        <Input
          name='title'
          placeholder='Встреча, тренировка, звонок'
          maxLength={120}
          required
          autoFocus
        />
      </Field>

      <div className='grid grid-cols-2 gap-2'>
        <Field label='Дата'>
          <Input name='date' type='date' defaultValue={date} required />
        </Field>
        <Field label='Место'>
          <Input name='location' placeholder='Необязательно' maxLength={200} />
        </Field>
      </div>

      <label className='flex items-center gap-2 text-xs font-medium text-ink/80'>
        <input
          type='checkbox'
          checked={allDay}
          onChange={event => setAllDay(event.target.checked)}
          className='size-4 accent-accent'
        />
        Весь день
      </label>

      {!allDay && (
        <div className='grid grid-cols-2 gap-2'>
          <Field label='Начало'>
            <Input name='startTime' type='time' defaultValue='10:00' required />
          </Field>
          <Field label='Конец'>
            <Input name='endTime' type='time' />
          </Field>
        </div>
      )}

      {error && <p className='text-xs text-danger'>{error}</p>}

      <div className='flex gap-2'>
        <Button type='submit' size='sm' loading={pending}>
          Добавить
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={() => setOpen(false)}
        >
          Отмена
        </Button>
      </div>
    </form>
  )
}
