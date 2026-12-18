import { RowsSkeleton, Skeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton back />
      <Skeleton className="mb-4 h-12 w-full rounded-xl" />
      <RowsSkeleton rows={5} media={0} />
    </SkeletonScreen>
  );
}
