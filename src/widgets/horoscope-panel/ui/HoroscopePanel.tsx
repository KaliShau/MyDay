import type { Horoscope } from '@/entities/extras'
import { Badge, Card, CardHeader } from '@/shared/ui'
import { formatDateLong } from '@/shared/lib/date'

function Energy({ value }: { value: number }) {
  return (
    <span className='inline-flex items-center gap-0.5' aria-label={`Энергия ${value} из 5`}>
      {[1, 2, 3, 4, 5].map(step => (
        <span
          key={step}
          className={`size-1.5 rounded-full ${
            step <= value ? 'bg-accent' : 'bg-line'
          }`}
        />
      ))}
    </span>
  )
}

export function HoroscopePanel({ horoscope }: { horoscope: Horoscope }) {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Гороскоп дня'
        subtitle={formatDateLong(horoscope.date)}
        icon={horoscope.zodiac.symbol}
        action={
          <Badge tone='amber'>
            {horoscope.zodiac.name}
          </Badge>
        }
      />

      <div className='mt-4 flex items-center justify-between rounded-xl bg-accent-soft/50 px-3 py-2'>
        <span className='text-[11px] font-semibold text-ink/80'>Энергия дня</span>
        <Energy value={horoscope.energy} />
      </div>

      <p className='mt-3 text-xs leading-relaxed text-ink/85'>
        {horoscope.general}
      </p>

      <div className='mt-3 rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5'>
        <p className='text-[10px] font-semibold uppercase tracking-wide text-muted'>
          Совет
        </p>
        <p className='mt-1 text-[11px] leading-relaxed text-ink/80'>
          {horoscope.advice}
        </p>
      </div>

      <blockquote className='mt-3 border-l-2 border-accent/40 pl-3 text-[11px] italic leading-relaxed text-muted'>
        «{horoscope.affirmation}»
      </blockquote>

      <div className='mt-4 flex flex-wrap gap-1.5'>
        <Badge tone='neutral'>число дня: {horoscope.luckyNumber}</Badge>
        <Badge tone='neutral'>цвет: {horoscope.luckyColor}</Badge>
      </div>

      <p className='mt-3 text-[10px] leading-relaxed text-muted'>
        {horoscope.disclaimer}
      </p>
    </Card>
  )
}
