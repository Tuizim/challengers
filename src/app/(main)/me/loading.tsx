import { Skeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton back />
      <div className="card space-y-5">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <Skeleton key={i} className="aspect-square w-full rounded-2xl" />)}
        </div>
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </SkeletonScreen>
  );
}
