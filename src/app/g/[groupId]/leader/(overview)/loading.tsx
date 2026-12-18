import { RowsSkeleton, SectionTitleSkeleton, Skeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <div className="mb-5 flex items-center gap-3">
        <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-28" />
        </div>
      </div>
      <SectionTitleSkeleton />
      <Skeleton className="mb-3 h-12 w-full rounded-xl" />
      <RowsSkeleton rows={4} media={0} />
    </SkeletonScreen>
  );
}
