import { FormSkeleton, SkeletonScreen, TitleSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen>
      <TitleSkeleton back />
      <FormSkeleton />
    </SkeletonScreen>
  );
}
