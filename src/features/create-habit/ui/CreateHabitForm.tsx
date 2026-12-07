'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Field, Input } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import { WEEKDAYS_SHORT_RU } from '@/shared/lib/date'
import { createHabit } from '../api/create-habit'

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#0ea5e9']
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

export function CreateHabitForm({ className }: { className?: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [days, setDays] = useState<number[]>(ALL_DAYS)
  const [color, setColor] = useState(COLORS[0])

  function toggleDay(day: number) {
    setDays(current =>
      current.includes(day)
        ? current.filter(item => item !== day)
        : [...current, day].sort()
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (days.length === 0) {
      setError('Выберите хотя бы один день')
      return
    }

    setPending(true)
    setError(null)

    const formData = new FormData(event.currentTarget)

    try {
      await createHabit({
        title: String(formData.get('title') ?? ''),
        daysOfWeek: days,
        color,
      })
      setOpen(false)
      setDays(ALL_DAYS)
      setColor(COLORS[0])
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось создать привычку'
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
          + Привычка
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
          placeholder='Например, 10 минут медитации'
          maxLength={100}
          required
          autoFocus
        />
      </Field>

      <div>
        <p className='mb-1.5 text-xs font-semibold text-ink/80'>Дни недели</p>
        <div className='flex flex-wrap gap-1.5'>
          {WEEKDAYS_SHORT_RU.map((label, day) => (
            <button
              key={day}
              type='button'
              onClick={() => toggleDay(day)}
              className={cn(
                'size-8 rounded-lg text-[11px] font-semibold transition',
                days.includes(day)
                  ? 'bg-accent text-white'
                  : 'bg-surface text-muted hover:text-ink'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className='mb-1.5 text-xs font-semibold text-ink/80'>Цвет</p>
        <div className='flex gap-2'>
          {COLORS.map(item => (
            <button
              key={item}
              type='button'
              aria-label={`Цвет ${item}`}
              onClick={() => setColor(item)}
              className={cn(
                'size-7 rounded-full transition',
                color === item
                  ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface'
                  : 'opacity-70 hover:opacity-100'
              )}
              style={{ backgroundColor: item }}
            />
          ))}
        </div>
      </div>

      {error && <p className='text-xs text-danger'>{error}</p>}

      <div className='flex gap-2'>
        <Button type='submit' size='sm' loading={pending}>
          Сохранить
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
