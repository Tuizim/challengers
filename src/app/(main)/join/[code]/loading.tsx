import { Skeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <div className="card mt-3 flex flex-col items-center py-8">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="mt-3 h-7 w-48" />
        <Skeleton className="mt-3 h-3.5 w-40" />
        <Skeleton className="mt-6 h-12 w-full rounded-full" />
      </div>
    </SkeletonScreen>
  );
}
