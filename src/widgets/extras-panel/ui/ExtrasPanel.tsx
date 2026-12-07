import { Badge, Card, CardHeader } from '@/shared/ui'

const TILES = [
  {
    icon: '📰',
    title: 'Новости',
    description:
      'Реальные источники, подборка по интересам и объяснение, почему новость оказалась выше.',
    badge: 'следующий этап',
    tone: 'accent' as const,
  },
  {
    icon: '✨',
    title: 'Гороскоп и установка',
    description:
      'Настроение дня для выбранной даты и вашего знака зодиака.',
    badge: 'развлечение',
    tone: 'amber' as const,
  },
  {
    icon: '🃏',
    title: 'Карта Таро',
    description:
      'Карта появится после действия. Повторная вытяжка — по понятному правилу.',
    badge: 'развлечение',
    tone: 'neutral' as const,
  },
  {
    icon: '🎲',
    title: 'Кубик',
    description:
      'Виртуальный бросок для выбранного дня, с историей результатов.',
    badge: 'развлечение',
    tone: 'neutral' as const,
  },
]

export function ExtrasPanel() {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Развлечения и новости'
        subtitle='Плитки следующего этапа уже заложены в интерфейс'
        icon='✦'
        action={<Badge tone='amber'>в разработке</Badge>}
      />

      <div className='mt-4 grid gap-2.5 sm:grid-cols-2'>
        {TILES.map(tile => (
          <div
            key={tile.title}
            className='rounded-2xl border border-line bg-surface-muted/40 p-3.5'
          >
            <div className='flex items-start justify-between gap-2'>
              <span className='text-xl'>{tile.icon}</span>
              <Badge tone={tile.tone}>{tile.badge}</Badge>
            </div>
            <p className='mt-2 text-sm font-semibold text-ink'>{tile.title}</p>
            <p className='mt-1 text-[11px] leading-relaxed text-muted'>
              {tile.description}
            </p>
          </div>
        ))}
      </div>

      <p className='mt-4 text-[11px] leading-relaxed text-muted'>
        Гороскоп, Таро и кубик — развлекательный контент, а не предсказание.
        Новости будут помечены источником и ссылкой.
      </p>
    </Card>
  )
}
