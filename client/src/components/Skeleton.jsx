export const Skeleton = ({ className = "" }) => <div className={`animate-pulse rounded-md bg-stone-200 dark:bg-zinc-800 ${className}`} />;

export const CardSkeleton = () => (
  <div className="rounded-lg border border-stone-200 p-5 dark:border-zinc-800">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="mt-4 h-6 w-3/4" />
    <Skeleton className="mt-3 h-4 w-full" />
    <Skeleton className="mt-2 h-4 w-2/3" />
  </div>
);
