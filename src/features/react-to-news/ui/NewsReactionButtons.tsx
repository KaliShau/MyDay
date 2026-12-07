'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { NewsArticle, NewsReaction } from '@/entities/news'
import { cn } from '@/shared/lib/cn'
import { Spinner } from '@/shared/ui'
import { clearNewsReaction, saveNewsReaction } from '../api/news-reaction'

function Thumb({ down }: { down?: boolean }) {
  return (
    <svg
      viewBox='0 0 20 20'
      fill='none'
      className={cn('size-4', down && 'rotate-180')}
      aria-hidden
    >
      <path
        d='M6 9.2 9.4 3c1.5 0 2.3.9 2.3 2.4v1.8h3.6c1.1 0 1.8 1 1.5 2l-1.3 5.2c-.2.8-.9 1.3-1.7 1.3H6V9.2Z'
        stroke='currentColor'
        strokeWidth='1.3'
        strokeLinejoin='round'
      />
      <path d='M6 9v7H3.5V9H6Z' stroke='currentColor' strokeWidth='1.3' />
    </svg>
  )
}

export function NewsReactionButtons({ article }: { article: NewsArticle }) {
  const router = useRouter()
  const [pending, setPending] = useState<NewsReaction | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function react(reaction: NewsReaction) {
    if (pending) return
    setPending(reaction)
    setError(null)

    try {
      if (article.reaction === reaction) {
        await clearNewsReaction(article.id)
      } else {
        await saveNewsReaction(article, reaction)
      }
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Не удалось сохранить реакцию'
      )
    } finally {
      setPending(null)
    }
  }

  return (
    <div className='flex flex-wrap items-center gap-1.5'>
      <button
        type='button'
        onClick={() => react('like')}
        disabled={Boolean(pending)}
        aria-pressed={article.reaction === 'like'}
        title='Интересно — поднять похожие темы в подборке'
        className={cn(
          'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition',
          article.reaction === 'like'
            ? 'border-emerald/30 bg-emerald-soft text-emerald'
            : 'border-line bg-surface text-muted hover:border-emerald/40 hover:text-emerald'
        )}
      >
        {pending === 'like' ? <Spinner className='size-3' /> : <Thumb />}
        Интересно
      </button>
      <button
        type='button'
        onClick={() => react('dislike')}
        disabled={Boolean(pending)}
        aria-pressed={article.reaction === 'dislike'}
        title='Не интересно — реже показывать похожие темы'
        className={cn(
          'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition',
          article.reaction === 'dislike'
            ? 'border-danger/30 bg-danger-soft text-danger'
            : 'border-line bg-surface text-muted hover:border-danger/40 hover:text-danger'
        )}
      >
        {pending === 'dislike' ? <Spinner className='size-3' /> : <Thumb down />}
        Не интересно
      </button>
      {error && <span className='text-[11px] text-danger'>{error}</span>}
    </div>
  )
}
