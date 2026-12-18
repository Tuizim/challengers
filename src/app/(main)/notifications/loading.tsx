import { RowsSkeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton back subtitle={false} />
      <RowsSkeleton rows={6} media={0} />
    </SkeletonScreen>
  );
}
