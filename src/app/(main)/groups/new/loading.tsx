import { Skeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <Skeleton className="h-10 w-32 rounded-full" />
      <Skeleton className="mx-auto mt-6 h-8 w-40" />
      <Skeleton className="mt-8 h-10 w-full" />
      <Skeleton className="mx-auto mt-12 h-24 w-full max-w-xs" />
      <Skeleton className="mt-8 h-12 w-full" />
      <Skeleton className="mt-6 h-12 w-full rounded-full" />
    </SkeletonScreen>
  );
}
