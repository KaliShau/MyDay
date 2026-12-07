export function formatYears(years: number, withNumber: boolean = true): string {
  const abs = Math.abs(years)
  const lastTwo = abs % 100
  const lastOne = abs % 10

  let word: string

  if (lastTwo >= 11 && lastTwo <= 14) {
    word = 'лет'
  } else if (lastOne === 1) {
    word = 'год'
  } else if (lastOne >= 2 && lastOne <= 4) {
    word = 'года'
  } else {
    word = 'лет'
  }

  return withNumber ? `${years} ${word}` : word
}
