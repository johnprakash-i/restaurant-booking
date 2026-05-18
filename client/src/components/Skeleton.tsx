import { cn } from "../utils/cn";

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => (
  <div className={cn("animate-pulseSoft rounded-xl bg-white/10", className)} />
);

