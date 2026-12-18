import { RowsSkeleton, SectionTitleSkeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton />
      <RowsSkeleton rows={5} media={36} />
      <SectionTitleSkeleton />
      <RowsSkeleton rows={3} media={30} />
    </SkeletonScreen>
  );
}
