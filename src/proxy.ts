import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'myday_session'

/**
 * Быстрый редирект до рендера: без cookie сессии кабинет не показываем.
 * Действительность сессии проверяется уже в Server Component.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.get(SESSION_COOKIE)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.search = ''
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/'],
}
