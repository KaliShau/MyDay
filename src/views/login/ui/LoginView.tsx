import { AuthPanel } from '@/features/auth-by-email'
import { Badge } from '@/shared/ui'
import { LeftBar } from './LeftBar'

export function LoginView() {
  return (
    <main className='grid min-h-dvh lg:grid-cols-[1.05fr_1fr]'>
      <LeftBar />
      <section className='flex items-center justify-center px-4 py-8 sm:px-8'>
        <div className='w-full max-w-md'>
          <div className='mb-8 flex items-center gap-2.5 lg:hidden'>
            <span className='flex size-10 items-center justify-center rounded-2xl bg-ink font-black text-background'>
              M
            </span>
            <div>
              <p className='text-base font-black tracking-tight text-ink'>
                MyDay
              </p>
              <p className='text-[10px] uppercase tracking-[0.18em] text-muted'>
                личный кабинет
              </p>
            </div>
          </div>

          <div className='rounded-3xl border border-line bg-surface/90 p-6 shadow-[0_24px_60px_-38px_rgba(20,20,45,0.45)] backdrop-blur-sm sm:p-8'>
            <Badge tone='accent'>вход по email</Badge>
            <h2 className='mt-3 text-2xl font-black tracking-tight text-ink'>
              С возвращением
            </h2>
            <p className='mt-1.5 text-sm leading-relaxed text-muted'>
              Войдите в свой кабинет или создайте новый профиль — данные
              сохранятся в базе.
            </p>

            <div className='mt-6'>
              <AuthPanel />
            </div>
          </div>

          <p className='mt-5 text-center text-[11px] leading-relaxed text-muted'>
            Пароль хранится только в виде scrypt-хэша, сессия — в защищённой
            HttpOnly-cookie.
          </p>
        </div>
      </section>
    </main>
  )
}
