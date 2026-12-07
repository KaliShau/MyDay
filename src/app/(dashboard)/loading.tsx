import { Skeleton, TileSkeleton } from '@/shared/ui'

export default function Loading() {
  return (
    <div className='min-h-dvh'>
      <div className='border-b border-line'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
          <Skeleton className='h-9 w-32' />
          <Skeleton className='h-9 w-28' />
        </div>
      </div>

      <main className='mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between'>
          <div>
            <Skeleton className='h-3 w-24' />
            <Skeleton className='mt-2 h-6 w-56' />
          </div>
          <Skeleton className='h-9 w-36' />
        </div>

        <Skeleton className='mt-4 h-56 w-full rounded-3xl' />

        <div className='mt-4 grid gap-4 lg:grid-cols-12'>
          <div className='lg:col-span-7'>
            <TileSkeleton />
          </div>
          <div className='lg:col-span-5'>
            <TileSkeleton />
          </div>
          <div className='lg:col-span-4'>
            <TileSkeleton />
          </div>
          <div className='lg:col-span-8'>
            <TileSkeleton />
          </div>
        </div>
      </main>
    </div>
  )
}
