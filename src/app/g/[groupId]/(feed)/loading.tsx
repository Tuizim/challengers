import { PostSkeleton, SkeletonScreen } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <div className="-mx-4 -mt-3">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    </SkeletonScreen>
  );
}
