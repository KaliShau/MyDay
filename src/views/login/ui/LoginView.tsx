import { AuthPanel } from '@/features/auth-by-email'
import { Badge } from '@/shared/ui'

const FEATURES = [
  'Привычки с историей по каждому дню',
  'Календарь встреч и событий',
  'Профиль с возрастом и знаком зодиака',
]

export function LoginView() {
  return (
    <main className='grid min-h-dvh lg:grid-cols-[1.05fr_1fr]'>
      <section className='relative hidden overflow-hidden bg-gradient-to-br from-[#4c4cc9] via-[#6549d8] to-[#a24dbf] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14'>
        <div className='pointer-events-none absolute -left-24 top-1/3 size-96 rounded-full bg-white/10 blur-3xl' />
        <div className='pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-fuchsia-300/20 blur-3xl' />

        <div className='relative'>
          <div className='flex items-center gap-3'>
            <span className='flex size-11 items-center justify-center rounded-2xl bg-white text-lg font-black text-accent shadow-lg'>
              M
            </span>
            <div>
              <p className='text-lg font-black tracking-tight'>MyDay</p>
              <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60'>
                личный календарь
              </p>
            </div>
          </div>

          <h1 className='mt-16 max-w-lg text-5xl font-black leading-[1.05] tracking-tight xl:text-6xl'>
            Ваш день.
            <br />
            Ваши привычки.
            <br />
            <span className='text-white/65'>Ваш ритм.</span>
          </h1>

          <p className='mt-5 max-w-md text-sm leading-relaxed text-white/70'>
            Один кабинет вместо десятка приложений: отмечайте привычки,
            планируйте встречи и следите за личным прогрессом.
          </p>

          <ul className='mt-8 space-y-2.5'>
            {FEATURES.map(feature => (
              <li
                key={feature}
                className='flex items-center gap-2.5 text-sm text-white/80'
              >
                <span className='flex size-5 items-center justify-center rounded-full bg-white/15 text-[10px]'>
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className='relative mt-10'>
          <div className='grid max-w-md grid-cols-2 gap-2.5'>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur'>
              <p className='text-[10px] font-semibold uppercase tracking-wider text-white/60'>
                прогресс дня
              </p>
              <p className='mt-1 text-2xl font-black'>68%</p>
              <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-white/15'>
                <div className='h-full w-[68%] rounded-full bg-white' />
              </div>
            </div>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur'>
              <p className='text-[10px] font-semibold uppercase tracking-wider text-white/60'>
                на сегодня
              </p>
              <p className='mt-1 text-2xl font-black'>3 события</p>
              <p className='mt-1 text-[11px] text-white/60'>
                10:00 планёрка · 19:00 встреча
              </p>
            </div>
          </div>

          <p className='mt-6 text-[11px] text-white/45'>
            Гороскоп, Таро и кубик — развлекательные элементы. Новости — из
            реальных источников.
          </p>
        </div>
      </section>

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
