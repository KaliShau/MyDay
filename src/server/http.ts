export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }

  static badRequest(code: string, message: string, details?: unknown) {
    return new ApiError(400, code, message, details)
  }

  static notFound(message = 'Ресурс не найден', details?: unknown) {
    return new ApiError(404, 'NOT_FOUND', message, details)
  }

  static conflict(code: string, message: string, details?: unknown) {
    return new ApiError(409, code, message, details)
  }
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' }

export function json<T>(data: T, status = 200): Response {
  return Response.json({ data }, { status, headers: NO_STORE_HEADERS })
}

export function created<T>(data: T): Response {
  return json(data, 201)
}

export function noContent(): Response {
  return new Response(null, { status: 204, headers: NO_STORE_HEADERS })
}

function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details === undefined ? {} : { details: error.details }),
        },
      },
      { status: error.status, headers: NO_STORE_HEADERS }
    )
  }

  console.error('[api] Unhandled error:', error)
  return Response.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Внутренняя ошибка сервера',
      },
    },
    { status: 500, headers: NO_STORE_HEADERS }
  )
}

/**
 * Next.js использует исключения с digest NEXT_* для управления рендерингом
 * (например, NEXT_PRERENDER_INTERRUPTED). Их нельзя превращать в 500.
 */
function isFrameworkError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    typeof (error as { digest?: unknown }).digest === 'string' &&
    (error as { digest: string }).digest.startsWith('NEXT_')
  )
}

/** Оборачивает обработчик, превращая ApiError в аккуратный JSON-ответ. */
export async function handleApi(
  handler: () => Promise<Response> | Response
): Promise<Response> {
  try {
    return await handler()
  } catch (error) {
    if (isFrameworkError(error)) throw error
    return errorResponse(error)
  }
}

export async function readJsonBody(
  request: Request
): Promise<Record<string, unknown>> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw ApiError.badRequest('INVALID_JSON', 'Тело запроса должно быть JSON')
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw ApiError.badRequest('INVALID_BODY', 'Тело запроса должно быть объектом')
  }

  return body as Record<string, unknown>
}
