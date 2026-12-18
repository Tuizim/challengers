import { CardListSkeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton />
      <CardListSkeleton rows={6} media={48} />
    </SkeletonScreen>
  );
}
