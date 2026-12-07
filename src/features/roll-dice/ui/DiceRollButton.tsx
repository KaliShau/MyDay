'use client'

import { useState } from 'react'
import type { DiceRoll } from '@/entities/extras'
import { Button } from '@/shared/ui'
import { rollDice } from '../api/roll-dice'

const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'] as const

export function DiceRollButton({
  date,
  initialRolls,
  rule,
}: {
  date: string
  initialRolls: DiceRoll[]
  rule: string
}) {
  const [rolls, setRolls] = useState(initialRolls)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleRoll() {
    if (pending) return
    setPending(true)
    setError(null)

    try {
      const result = await rollDice(date)
      setRolls(result.history.rolls)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось бросить кубик'
      )
    } finally {
      setPending(false)
    }
  }

  const latest = rolls[0]

  return (
    <div className='mt-4'>
      <div className='flex items-center gap-4 rounded-2xl border border-line bg-surface-muted/40 p-4'>
        <div
          className='flex size-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-5xl leading-none text-accent shadow-sm'
          aria-live='polite'
          aria-label={latest ? `Выпало ${latest.value}` : 'Кубик ещё не брошен'}
        >
          {latest ? FACES[latest.value - 1] : '·'}
        </div>
        <div className='min-w-0'>
          <p className='text-sm font-bold text-ink'>
            {latest ? `Выпало: ${latest.value}` : 'Бросок ещё не сделан'}
          </p>
          <p className='mt-0.5 text-[11px] leading-relaxed text-muted'>
            {rolls.length > 0
              ? `Бросков за день: ${rolls.length}. История сохраняется.`
              : 'Результат появится после первого броска.'}
          </p>
        </div>
      </div>

      {rolls.length > 1 && (
        <div className='mt-2 flex flex-wrap gap-1'>
          {rolls.slice(1, 11).map(roll => (
            <span
              key={roll.id}
              className='flex size-7 items-center justify-center rounded-lg bg-surface-muted text-sm text-muted'
              title={new Date(roll.createdAt).toLocaleTimeString('ru-RU')}
            >
              {roll.value}
            </span>
          ))}
          {rolls.length > 11 && (
            <span className='self-center pl-1 text-[10px] text-muted'>
              +{rolls.length - 11}
            </span>
          )}
        </div>
      )}

      <div className='mt-3'>
        <Button type='button' size='sm' onClick={handleRoll} loading={pending}>
          Бросить кубик
        </Button>
      </div>

      {error && <p className='mt-2 text-xs text-danger'>{error}</p>}
      <p className='mt-3 text-[10px] leading-relaxed text-muted'>{rule}</p>
    </div>
  )
}
