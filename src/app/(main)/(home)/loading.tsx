import { CardListSkeleton, Skeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton />
      <CardListSkeleton rows={3} gap="space-y-3" />
      <Skeleton className="mt-6 h-12 w-full rounded-full" />
    </SkeletonScreen>
  );
}
