'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/shared/ui'
import { resetNewsAdaptation } from '../api/reset-adaptation'

export function ResetAdaptationButton({
  disabled,
}: {
  disabled?: boolean
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleReset() {
    if (
      pending ||
      !window.confirm(
        'Сбросить адаптацию? Все отметки «интересно» и «не интересно» будут удалены, подборка вернётся к интересам профиля.'
      )
    ) {
      return
    }

    setPending(true)
    setError(null)

    try {
      await resetNewsAdaptation()
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось сбросить адаптацию'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className='flex flex-col items-end gap-1'>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        loading={pending}
        disabled={disabled || pending}
        onClick={handleReset}
      >
        Сбросить адаптацию
      </Button>
      {error && <span className='text-[10px] text-danger'>{error}</span>}
    </div>
  )
}
