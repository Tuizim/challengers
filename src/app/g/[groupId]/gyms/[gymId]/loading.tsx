import { HeroSkeleton, Skeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <Skeleton className="mb-2 h-10 w-24 rounded-full" />
      <HeroSkeleton size={88} />
      <Skeleton className="mt-8 h-6 w-64 max-w-full" />
      <Skeleton className="mt-3 h-[52px] w-full rounded-xl" />
      <Skeleton className="mt-4 h-10 w-full" />
      <Skeleton className="mt-4 h-12 w-full rounded-full" />
    </SkeletonScreen>
  );
}
