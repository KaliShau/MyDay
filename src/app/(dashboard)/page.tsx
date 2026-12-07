import type { Metadata } from 'next'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getDayView } from '@/server/calendar'
import { getCurrentUser } from '@/server/auth'
import { getExtrasView } from '@/server/extras'
import { getNewsFeed } from '@/server/news'
import { isDateOnly, todayDateOnly } from '@/shared/lib/date'
import { DashboardView } from '@/views/dashboard'

export const metadata: Metadata = {
  title: 'Кабинет',
}

export const instant = false

interface HomePageProps {
  searchParams: Promise<{ date?: string | string[] }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  // Страница зависит от cookie и текущей даты — рендерим только по запросу.
  await connection()

  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const requested = Array.isArray(params.date) ? params.date[0] : params.date
  const date = requested && isDateOnly(requested) ? requested : todayDateOnly()
  const day = getDayView(user.id, date)
  const extras = getExtrasView(user.id, date)
  const news = await getNewsFeed(user.id, { date })

  return <DashboardView user={user} day={day} news={news} extras={extras} />
}
