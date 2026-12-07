'use client'

import { Button } from '@/shared/ui'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className='grid min-h-dvh place-items-center px-4'>
      <div className='w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center shadow-lg'>
        <span className='text-3xl'>😵‍💫</span>
        <h1 className='mt-3 text-xl font-black text-ink'>
          Что-то пошло не так
        </h1>
        <p className='mt-2 text-sm leading-relaxed text-muted'>
          Не удалось загрузить кабинет. Попробуйте ещё раз — данные в базе не
          пострадали.
        </p>
        {error.digest && (
          <p className='mt-2 font-mono text-[10px] text-muted'>
            digest: {error.digest}
          </p>
        )}
        <Button onClick={reset} className='mt-5'>
          Повторить
        </Button>
      </div>
    </main>
  )
}
