import type { NewsAdaptation } from '@/entities/news'
import { ResetAdaptationButton } from '@/features/reset-adaptation'
import { Badge, Card, CardHeader, EmptyState } from '@/shared/ui'

const REACTION_LABEL = {
  like: 'интересно',
  dislike: 'не интересно',
} as const

export function AdaptationPanel({
  adaptation,
  interests,
}: {
  adaptation: NewsAdaptation
  interests: string[]
}) {
  const hasSignals = adaptation.reactions.length > 0

  return (
    <Card className='h-full'>
      <CardHeader
        title='Адаптация подборки'
        subtitle='Что именно изменило порядок новостей'
        icon='◎'
        action={<ResetAdaptationButton disabled={!hasSignals} />}
      />

      <div className='mt-4 grid gap-2 sm:grid-cols-3'>
        <div className='rounded-xl bg-surface-muted/60 px-3 py-2'>
          <p className='text-[10px] uppercase tracking-wide text-muted'>
            интересно
          </p>
          <p className='mt-0.5 text-lg font-black text-emerald'>
            {adaptation.likes}
          </p>
        </div>
        <div className='rounded-xl bg-surface-muted/60 px-3 py-2'>
          <p className='text-[10px] uppercase tracking-wide text-muted'>
            не интересно
          </p>
          <p className='mt-0.5 text-lg font-black text-danger'>
            {adaptation.dislikes}
          </p>
        </div>
        <div className='rounded-xl bg-surface-muted/60 px-3 py-2'>
          <p className='text-[10px] uppercase tracking-wide text-muted'>
            интересы профиля
          </p>
          <p className='mt-0.5 text-lg font-black text-accent'>
            {interests.length}
          </p>
        </div>
      </div>

      <div className='mt-4'>
        <p className='text-xs font-semibold text-ink/80'>Сигналы ранжирования</p>
        <ul className='mt-1.5 space-y-1 text-[11px] leading-relaxed text-muted'>
          <li>
            <span className='font-semibold text-ink'>Интересы профиля</span>:
            тема, совпавшая с интересом, получает +3 к рейтингу.
          </li>
          <li>
            <span className='font-semibold text-ink'>Ваши отметки</span>: каждое
            «интересно» даёт +1 к теме, «не интересно» — −0,75.
          </li>
          <li>
            <span className='font-semibold text-ink'>Свежесть</span>: новости до
            6 часов получают +2, до суток — +1.
          </li>
          <li>
            <span className='font-semibold text-ink'>Разнообразие</span>: не
            больше 4 материалов одного источника в выдаче.
          </li>
        </ul>
      </div>

      {hasSignals ? (
        <>
          <div className='mt-4'>
            <p className='text-xs font-semibold text-ink/80'>Веса тем</p>
            <ul className='mt-2 space-y-1.5'>
              {adaptation.topics.map(item => {
                const positive = item.weight >= 0
                const width = Math.min(100, Math.abs(item.weight) * 12)
                return (
                  <li key={item.topic} className='flex items-center gap-2 text-[11px]'>
                    <span className='w-24 shrink-0 truncate text-ink'>
                      {item.topic}
                    </span>
                    <span className='h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted'>
                      <span
                        className={`block h-full rounded-full ${
                          positive ? 'bg-emerald' : 'bg-danger'
                        }`}
                        style={{ width: `${Math.max(width, 4)}%` }}
                      />
                    </span>
                    <span
                      className={`w-12 shrink-0 text-right font-mono text-[10px] ${
                        positive ? 'text-emerald' : 'text-danger'
                      }`}
                    >
                      {item.weight > 0 ? '+' : ''}
                      {item.weight}
                    </span>
                    <span className='w-14 shrink-0 text-right text-[10px] text-muted'>
                      {item.likes}↑ {item.dislikes}↓
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className='mt-4'>
            <p className='text-xs font-semibold text-ink/80'>Последние отметки</p>
            <ul className='mt-2 space-y-1'>
              {adaptation.reactions.slice(0, 4).map(record => (
                <li
                  key={record.articleId}
                  className='flex items-start justify-between gap-2 text-[11px]'
                >
                  <a
                    href={record.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='line-clamp-1 text-ink/80 hover:text-accent'
                  >
                    {record.title}
                  </a>
                  <Badge
                    tone={record.reaction === 'like' ? 'green' : 'neutral'}
                    className='shrink-0'
                  >
                    {REACTION_LABEL[record.reaction]}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>

          <p className='mt-3 text-[10px] leading-relaxed text-muted'>
            Веса и отметки хранятся в SQLite и переживают перезагрузку. Сброс
            удаляет все реакции и возвращает подборку к интересам профиля.
          </p>
        </>
      ) : (
        <EmptyState
          className='mt-4'
          icon='🎛'
          title='Адаптация ещё не накоплена'
          description='Отметьте новости как «интересно» или «не интересно» — здесь появятся веса тем и объяснение изменений.'
        />
      )}
    </Card>
  )
}
