import type { TarotDraw } from '@/entities/extras'
import { TarotDrawButton } from '@/features/draw-tarot'
import { Badge, Card, CardHeader } from '@/shared/ui'

export function TarotPanel({
  date,
  draw,
  rule,
}: {
  date: string
  draw: TarotDraw | null
  rule: string
}) {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Карта Таро'
        subtitle='Появляется только после вашего действия'
        icon='✦'
        action={<Badge tone='neutral'>развлечение</Badge>}
      />

      <TarotDrawButton date={date} initialDraw={draw} rule={rule} />
    </Card>
  )
}
