import { CardListSkeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton back />
      <CardListSkeleton rows={6} media={0} />
    </SkeletonScreen>
  );
}
