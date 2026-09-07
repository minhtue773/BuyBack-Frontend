import { Skeleton } from '@/components/ui/skeleton';

export default function SkeletonMain({ heightClass = 'h-32' }: { heightClass: string }) {
  return <Skeleton className={`${heightClass} w-full rounded-xl`} />;
}
