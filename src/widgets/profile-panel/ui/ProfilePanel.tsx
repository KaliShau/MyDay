import type { UserProfile } from '@/entities/user'
import { EditInterestsForm } from '@/features/edit-interests'
import { Avatar, Badge, Card, CardHeader } from '@/shared/ui'
import { formatDateLong } from '@/shared/lib/date'
import { formatYears } from '@/shared/lib/format-years'

export function ProfilePanel({ user }: { user: UserProfile }) {
  return (
    <Card className='h-full'>
      <CardHeader
        title='Профиль'
        subtitle='Возраст и знак зодиака считаются автоматически'
        icon='☺'
        action={
          <Badge tone='accent' className='text-center'>
            {formatYears(user.age)}
          </Badge>
        }
      />

      <div className='mt-5 flex items-center gap-3'>
        <Avatar name={user.name} size='lg' />
        <div className='min-w-0'>
          <p className='truncate text-base font-bold text-ink'>{user.name}</p>
          <p className='truncate text-xs text-muted'>{user.email}</p>
          <p className='mt-1 text-xs font-medium text-ink/70'>
            {user.zodiac.symbol} {user.zodiac.name}
          </p>
        </div>
      </div>
      <dl className='mt-5 space-y-2 text-xs'>
        <div className='flex items-center justify-between gap-3 rounded-xl bg-surface-muted/60 px-3 py-2'>
          <dt className='text-muted'>Дата рождения</dt>
          <dd className='font-medium text-ink'>
            {formatDateLong(user.birthDate)}
          </dd>
        </div>
        <div className='flex items-center justify-between gap-3 rounded-xl bg-surface-muted/60 px-3 py-2'>
          <dt className='text-muted'>Часовой пояс</dt>
          <dd className='max-w-44 truncate font-medium text-ink'>
            {user.timezone}
          </dd>
        </div>
      </dl>
      <div className='mt-5'>
        <p className='text-xs font-semibold text-ink/80'>Интересы</p>
        <EditInterestsForm
          userId={user.id}
          interests={user.interests}
          className='mt-2'
        />

        {user.interests.length > 0 ? (
          <div className='mt-2 flex flex-wrap gap-1.5'>
            {user.interests.map(interest => (
              <Badge key={interest} tone='neutral'>
                {interest}
              </Badge>
            ))}
          </div>
        ) : (
          <p className='mt-2 text-xs text-muted'>
            Добавьте интересы — на следующем этапе они повлияют на подборку
            новостей.
          </p>
        )}
      </div>
    </Card>
  )
}
