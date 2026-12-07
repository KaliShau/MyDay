import type { DiceHistory } from '@/entities/extras'
import { DiceRollButton } from '@/features/roll-dice'
import { Badge, Card, CardHeader } from '@/shared/ui'

export function DicePanel({ dice }: { dice: DiceHistory }) {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Кубик'
        subtitle='Виртуальный бросок для выбранного дня'
        icon='⚄'
        action={<Badge tone='neutral'>развлечение</Badge>}
      />

      <DiceRollButton
        date={dice.date}
        initialRolls={dice.rolls}
        rule={dice.rule}
      />
    </Card>
  )
}
