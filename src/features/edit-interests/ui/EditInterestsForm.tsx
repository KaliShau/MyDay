'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Field, Input } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import { updateInterests } from '../api/update-interests'

export function EditInterestsForm({
  userId,
  interests,
  className,
}: {
  userId: string
  interests: string[]
  className?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)

    const formData = new FormData(event.currentTarget)
    const next = String(formData.get('interests') ?? '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    try {
      await updateInterests(userId, next)
      setOpen(false)
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось обновить интересы'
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
          variant='soft'
          size='sm'
          onClick={() => setOpen(true)}
        >
          Изменить
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('space-y-3', className)}
    >
      <Field
        label='Интересы'
        hint='Через запятую. Они повлияют на подборку новостей на следующем этапе.'
      >
        <Input
          name='interests'
          defaultValue={interests.join(', ')}
          placeholder='технологии, кино, путешествия'
          autoFocus
        />
      </Field>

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
