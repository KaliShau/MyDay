'use client'

import { useState } from 'react'
import type { TarotDraw } from '@/entities/extras'
import { Badge, Button, Spinner } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import { drawTarot } from '../api/draw-tarot'

export function TarotDrawButton({
  date,
  initialDraw,
  rule,
}: {
  date: string
  initialDraw: TarotDraw | null
  rule: string
}) {
  const [draw, setDraw] = useState<TarotDraw | null>(initialDraw)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDraw() {
    if (draw || pending) return
    setPending(true)
    setError(null)

    try {
      const result = await drawTarot(date)
      setDraw(result.draw)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось вытянуть карту'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className='mt-4'>
      {draw ? (
        <div
          key={draw.card.key}
          className='relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-[#211b45] via-[#2d2358] to-[#4a2e6e] p-4 text-white'
        >
          <div className='pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-fuchsia-400/20 blur-2xl' />
          <div className='pointer-events-none absolute -bottom-10 -left-6 size-28 rounded-full bg-indigo-300/15 blur-2xl' />

          <div className='relative flex items-start justify-between gap-2'>
            <span className='font-mono text-[10px] uppercase tracking-[0.24em] text-white/50'>
              {draw.reversed ? 'перевёрнутая' : 'прямая'} · карта дня
            </span>
            <Badge className='bg-white/10 text-white/80'>
              {draw.card.symbol}
            </Badge>
          </div>

          <div className='relative mt-3 flex items-center gap-3'>
            <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-xl font-black'>
              {draw.card.symbol}
            </span>
            <div>
              <p className='text-base font-black tracking-tight'>
                {draw.card.name}
              </p>
              <p className='text-[11px] text-white/60'>
                {draw.reversed ? 'значение перевёрнутой карты' : 'прямое значение'}
              </p>
            </div>
          </div>

          <p className='relative mt-3 text-xs leading-relaxed text-white/80'>
            {draw.meaning}
          </p>
        </div>
      ) : (
        <div className='relative overflow-hidden rounded-2xl border border-dashed border-accent/30 bg-accent-soft/40 p-4 text-center'>
          <div className='mx-auto flex size-16 items-center justify-center rounded-2xl border border-accent/25 bg-gradient-to-br from-[#2d2358] to-[#4a2e6e] text-2xl text-white shadow-sm'>
            🂠
          </div>
          <p className='mt-2 text-xs font-semibold text-ink'>Карта ещё не открыта</p>
          <p className='mt-1 text-[11px] leading-relaxed text-muted'>
            Нажмите кнопку — карта появится после действия.
          </p>
        </div>
      )}

      <div className='mt-3 flex items-center gap-2'>
        <Button
          type='button'
          size='sm'
          variant={draw ? 'secondary' : 'primary'}
          onClick={handleDraw}
          disabled={Boolean(draw) || pending}
          className={cn(draw && 'opacity-70')}
        >
          {pending && <Spinner className='size-3.5' />}
          {draw ? 'Карта дня уже вытянута' : 'Вытянуть карту'}
        </Button>
        {draw && (
          <span className='text-[10px] text-muted'>
            повтор в этот день вернёт ту же карту
          </span>
        )}
      </div>

      {error && <p className='mt-2 text-xs text-danger'>{error}</p>}
      <p className='mt-3 text-[10px] leading-relaxed text-muted'>{rule}</p>
    </div>
  )
}
