import type { Metadata } from 'next'
import { JetBrains_Mono, Manrope } from 'next/font/google'
import './globals.css'

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin', 'cyrillic'],
})

export const metadata: Metadata = {
  title: {
    default: 'MyDay — личный календарь и привычки',
    template: '%s · MyDay',
  },
  description:
    'Персональный кабинет с привычками, календарём и профилем. Отмечайте прогресс по дням.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='ru'
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className='min-h-full'>{children}</body>
    </html>
  )
}
