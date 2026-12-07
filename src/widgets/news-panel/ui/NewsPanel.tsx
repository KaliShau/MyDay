import type { NewsFeed } from '@/entities/news'
import { NewsReactionButtons } from '@/features/react-to-news'
import { Badge, Card, CardHeader, EmptyState } from '@/shared/ui'
import { formatPublishedAt } from '@/shared/lib/date'

function SourceDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-block size-1.5 rounded-full ${
        ok ? 'bg-emerald' : 'bg-amber'
      }`}
      aria-hidden
    />
  )
}

export function NewsPanel({ feed }: { feed: NewsFeed }) {
  const failed = feed.sources.filter(source => !source.ok)

  return (
    <Card className='h-full'>
      <CardHeader
        title='Новости'
        subtitle='Реальные RSS-источники. Порядок зависит от интересов и ваших отметок'
        icon='◫'
        action={
          <Badge tone={feed.unavailable ? 'amber' : 'green'}>
            {feed.articles.length} материалов
          </Badge>
        }
      />

      {feed.message && (
        <p
          className={`mt-3 rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
            feed.unavailable
              ? 'bg-danger-soft text-danger'
              : 'bg-amber-soft text-amber'
          }`}
        >
          {feed.message}
        </p>
      )}

      <div className='mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted'>
        {feed.sources.map(source => (
          <span key={source.sourceId} className='inline-flex items-center gap-1'>
            <SourceDot ok={source.ok} />
            {source.name}
            {source.cached && ' · кэш'}
          </span>
        ))}
        <span className='ml-auto'>
          обновлено {formatPublishedAt(feed.generatedAt)}
        </span>
      </div>

      {feed.unavailable ? (
        <EmptyState
          className='mt-4'
          icon='📡'
          title='Источники недоступны'
          description='Новости не подменяются вымышленными материалами. Проверьте интернет или попробуйте обновить страницу позже.'
        />
      ) : (
        <ul className='mt-4 grid gap-2.5 sm:grid-cols-2'>
          {feed.articles.map(article => (
            <li
              key={article.id}
              className='flex flex-col rounded-2xl border border-line bg-surface p-3.5 transition hover:border-accent/30 hover:shadow-sm'
            >
              <div className='flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted'>
                <span className='truncate'>{article.source}</span>
                <span className='shrink-0 normal-case tracking-normal'>
                  {formatPublishedAt(article.publishedAt)}
                </span>
              </div>

              <a
                href={article.url}
                target='_blank'
                rel='noopener noreferrer'
                className='mt-1.5 text-sm font-bold leading-snug text-ink transition hover:text-accent'
              >
                {article.title}
              </a>

              {article.summary && (
                <p className='mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-muted'>
                  {article.summary}
                </p>
              )}

              <div className='mt-2 flex flex-wrap gap-1'>
                {article.topics.map(topic => (
                  <Badge key={topic} tone='accent'>
                    {topic}
                  </Badge>
                ))}
              </div>

              <ul className='mt-2 space-y-0.5 text-[10px] leading-relaxed text-muted'>
                {article.reasons.slice(0, 3).map(reason => (
                  <li key={reason} className='flex gap-1'>
                    <span className='text-accent'>•</span>
                    {reason}
                  </li>
                ))}
              </ul>

              <div className='mt-auto pt-2.5'>
                <NewsReactionButtons article={article} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {failed.length > 0 && !feed.unavailable && (
        <p className='mt-3 text-[10px] leading-relaxed text-muted'>
          Не ответили: {failed.map(item => item.name).join(', ')}. Для них
          показаны последние сохранённые материалы, если они были.
        </p>
      )}
    </Card>
  )
}
