import { Skeleton } from "./Skeleton";

export const PageLoader = () => (
  <div className="container-app py-10">
    <Skeleton className="mb-5 h-10 w-72" />
    <div className="grid gap-4 md:grid-cols-3">
      <Skeleton className="h-60" />
      <Skeleton className="h-60" />
      <Skeleton className="h-60" />
    </div>
  </div>
);

