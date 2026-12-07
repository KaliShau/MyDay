import Link from 'next/link'
import type { UserProfile } from '@/entities/user'
import { LogoutButton } from '@/features/logout'
import { Avatar, Badge } from '@/shared/ui'
import { formatYears } from '@/shared/lib/format-years'

export function AppHeader({ user }: { user: UserProfile }) {
  return (
    <header className='sticky top-0 z-30 border-b border-line/80 bg-background/80 backdrop-blur-xl'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
        <Link href='/' className='flex items-center gap-2.5'>
          <span className='flex size-9 items-center justify-center rounded-2xl bg-ink text-sm font-black text-background shadow-sm'>
            M
          </span>
          <span className='hidden flex-col leading-none sm:flex'>
            <span className='text-sm font-black tracking-tight text-ink'>
              MyDay
            </span>
            <span className='mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted'>
              личный кабинет
            </span>
          </span>
        </Link>

        <div className='flex items-center gap-2 sm:gap-3'>
          <div className='hidden items-center gap-2 rounded-2xl border border-line bg-surface/70 px-2.5 py-1.5 sm:flex'>
            <Avatar name={user.name} size='sm' />
            <div className='leading-tight'>
              <p className='max-w-36 truncate text-xs font-bold text-ink'>
                {user.name}
              </p>
              <p className='max-w-36 truncate text-[10px] text-muted'>
                {user.email}
              </p>
            </div>
          </div>
          <Badge tone='accent' className='hidden md:inline-flex'>
            {formatYears(user.age)} · {user.zodiac.symbol} {user.zodiac.name}
          </Badge>
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
