import type { DayView } from '@/entities/calendar'
import type { UserProfile } from '@/entities/user'
import { AppHeader } from '@/widgets/app-header'
import { DaySummary } from '@/widgets/day-summary'
import { DayNavigation } from '@/widgets/day-navigation'
import { HabitsPanel } from '@/widgets/habits-panel'
import { CalendarPanel } from '@/widgets/calendar-panel'
import { ProfilePanel } from '@/widgets/profile-panel'
import { ExtrasPanel } from '@/widgets/extras-panel'

export function DashboardView({
  user,
  day,
}: {
  user: UserProfile
  day: DayView
}) {
  return (
    <div className='min-h-dvh'>
      <AppHeader user={user} />

      <main className='mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8'>
        <DayNavigation date={day.date} isToday={day.isToday} />

        <div className='mt-4'>
          <DaySummary user={user} day={day} />
        </div>

        <div className='mt-4 grid gap-4 lg:grid-cols-12'>
          <div className='lg:col-span-7'>
            <HabitsPanel
              habits={day.habits}
              date={day.date}
              stats={day.stats}
            />
          </div>
          <div className='lg:col-span-5'>
            <CalendarPanel events={day.events} date={day.date} />
          </div>
          <div className='lg:col-span-4'>
            <ProfilePanel user={user} />
          </div>
          <div className='lg:col-span-8'>
            <ExtrasPanel />
          </div>
        </div>

        <footer className='mt-8 flex flex-col items-start justify-between gap-2 border-t border-line pt-5 text-[11px] text-muted sm:flex-row sm:items-center'>
          <p>MyDay · личный кабинет с привычками и календарём</p>
          <p>Данные сохраняются в SQLite и доступны после перезагрузки.</p>
        </footer>
      </main>
    </div>
  )
}
