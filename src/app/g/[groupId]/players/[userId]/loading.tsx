import { HeroSkeleton, SectionTitleSkeleton, Skeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <div className="pt-2"><HeroSkeleton size={76} /></div>
      <SectionTitleSkeleton />
      <div className="card grid grid-cols-3 gap-y-4 py-5 sm:grid-cols-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton className="h-14 w-14 rounded-full" />
            <Skeleton className="h-3 w-14" />
          </div>
        ))}
      </div>
    </SkeletonScreen>
  );
}
