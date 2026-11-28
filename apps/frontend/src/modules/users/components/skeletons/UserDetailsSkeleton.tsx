import { Skeleton } from '@/components/ui/skeleton'

export function UserDetailsSkeleton() {
  return <div className="grid gap-4" aria-hidden="true">
    {[0, 1, 2, 3].map((item) => <div key={item} className="grid gap-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-40" /></div>)}
  </div>
}
