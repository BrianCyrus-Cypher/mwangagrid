import { cn } from "@/lib/utils";

interface ShimmerSkeletonProps extends React.ComponentProps<"div"> {
  variant?: "text" | "circular" | "rectangular" | "card" | "avatar";
}

export function ShimmerSkeleton({
  className,
  variant = "text",
  ...props
}: ShimmerSkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative overflow-hidden rounded-lg bg-[#98B8DF]/80 isolate",
        variant === "circular" && "rounded-full",
        variant === "avatar" && "rounded-full size-10",
        variant === "card" && "rounded-2xl",
        variant === "rectangular" && "rounded-xl",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 animate-shimmer" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl sm:rounded-3xl border border-[#89ADDB] bg-[#C9DEF5] overflow-hidden shadow-xs">
      {/* Dark Studio Stage Pedestal Silhouette */}
      <div className="relative h-36 sm:h-44 m-2 sm:m-2.5 rounded-xl sm:rounded-2xl bg-[#0D1D36] overflow-hidden flex items-center justify-center">
        <div className="w-20 h-20 rounded-2xl bg-[#1C3A6B]/80 animate-pulse border border-[#3B82F6]/20" />
      </div>

      {/* Spec + Pricing Silhouette */}
      <div className="px-3 sm:px-4 pb-3.5 sm:pb-4 pt-1 space-y-2.5">
        <ShimmerSkeleton className="h-3 w-20" />
        <ShimmerSkeleton className="h-4 w-4/5" />
        <ShimmerSkeleton className="h-3 w-full" />
        <div className="pt-2 flex items-center justify-between border-t border-[#89ADDB]/70">
          <ShimmerSkeleton className="h-5 w-20" />
          <div className="flex gap-1.5">
            <ShimmerSkeleton className="h-8 w-12 rounded-xl" />
            <ShimmerSkeleton className="h-8 w-14 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpotlightCardSkeleton() {
  return (
    <div className="rounded-3xl border border-[#1D4ED8]/35 bg-blue-midnight overflow-hidden shadow-md">
      <div className="h-44 sm:h-48 bg-[#0D1D36] animate-pulse" />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="h-3 w-28 rounded-full bg-white/15 animate-pulse" />
        <div className="h-5 w-4/5 rounded-xl bg-white/15 animate-pulse" />
        <div className="h-3.5 w-2/3 rounded-lg bg-white/10 animate-pulse" />
        <div className="pt-2 flex items-center justify-between border-t border-white/10">
          <div className="h-6 w-28 rounded-lg bg-white/15 animate-pulse" />
          <div className="h-9 w-24 rounded-xl bg-white/15 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] overflow-hidden shadow-xs">
      <div className="relative h-36 bg-[#0D1D36] overflow-hidden">
        <div className="absolute bottom-3 left-4 space-y-1.5">
          <div className="h-2.5 w-16 rounded-full bg-white/20 animate-pulse" />
          <div className="h-4 w-36 rounded-lg bg-white/20 animate-pulse" />
        </div>
      </div>
      <div className="p-5 space-y-3">
        <ShimmerSkeleton className="h-7 w-32" />
        <div className="space-y-2 pt-2 border-t border-[#89ADDB]/60">
          <ShimmerSkeleton className="h-3.5 w-full" />
          <ShimmerSkeleton className="h-3.5 w-5/6" />
          <ShimmerSkeleton className="h-3.5 w-4/6" />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <ShimmerSkeleton className="h-10 rounded-xl" />
          <ShimmerSkeleton className="h-10 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DashboardLayoutSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden md:block w-[260px] border-r border-[#89ADDB] bg-[#ACC8E8] p-4 space-y-6">
        <div className="flex items-center gap-3 px-2">
          <ShimmerSkeleton variant="avatar" />
          <ShimmerSkeleton className="h-4 w-28" />
        </div>
        <div className="space-y-2 px-1">
          <ShimmerSkeleton className="h-10 w-full rounded-xl" />
          <ShimmerSkeleton className="h-10 w-full rounded-xl" />
          <ShimmerSkeleton className="h-10 w-full rounded-xl" />
          <ShimmerSkeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
      <div className="flex-1 p-5 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <ShimmerSkeleton className="h-9 w-56 rounded-xl" />
          <ShimmerSkeleton className="h-9 w-32 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ShimmerSkeleton className="h-28 rounded-2xl" />
          <ShimmerSkeleton className="h-28 rounded-2xl" />
          <ShimmerSkeleton className="h-28 rounded-2xl" />
          <ShimmerSkeleton className="h-28 rounded-2xl" />
        </div>
        <ShimmerSkeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-4 p-6 bg-[#C9DEF5] rounded-2xl border border-[#89ADDB]">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <ShimmerSkeleton className="h-4 w-24" />
          <ShimmerSkeleton className="h-11 w-full rounded-xl" />
        </div>
      ))}
      <ShimmerSkeleton className="h-11 w-full rounded-xl mt-4" />
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-[#89ADDB] bg-[#C9DEF5] p-4">
      <div className="flex gap-4 pb-2.5 border-b border-[#89ADDB]">
        {Array.from({ length: cols }).map((_, i) => (
          <ShimmerSkeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 py-2">
          {Array.from({ length: cols }).map((_, colIndex) => (
            <ShimmerSkeleton key={colIndex} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
