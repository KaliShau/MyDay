/**
 * Минимальные типы для встроенного в Node.js модуля `node:sqlite`
 * (в @types/node@20 его ещё нет). Используется синхронный API DatabaseSync.
 */
declare module 'node:sqlite' {
  export type SQLInputValue = null | number | bigint | string | Uint8Array

  export interface StatementResult {
    changes: number
    lastInsertRowid: number | bigint
  }

  export class StatementSync {
    run(...params: SQLInputValue[]): StatementResult
    get(...params: SQLInputValue[]): Record<string, unknown> | undefined
    all(...params: SQLInputValue[]): Array<Record<string, unknown>>
  }

  export class DatabaseSync {
    constructor(
      path: string,
      options?: {
        open?: boolean
        readOnly?: boolean
        enableForeignKeyConstraints?: boolean
        timeout?: number
      }
    )
    exec(sql: string): void
    prepare(sql: string): StatementSync
    close(): void
  }
}
