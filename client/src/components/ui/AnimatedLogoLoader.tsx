import { ShimmerSkeleton, ProductCardSkeleton } from "./ShimmerSkeleton";

export function AnimatedLogoLoader({ text }: { text?: string }) {
  return (
    <div
      className="min-h-[75vh] bg-background animate-fade-in"
      aria-busy="true"
      aria-label={text || "Loading content"}
    >
      {/* Top Hero Stage Skeleton */}
      <div className="bg-blue-midnight/95 border-b border-[#1D4ED8]/25">
        <div className="container py-10 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="h-3 w-36 rounded-full bg-white/15 animate-pulse" />
              <div className="h-9 sm:h-12 w-4/5 rounded-2xl bg-white/15 animate-pulse" />
              <div className="h-4 w-2/3 rounded-xl bg-white/10 animate-pulse" />
              <div className="pt-2 flex gap-3">
                <div className="h-11 w-44 rounded-xl bg-white/15 animate-pulse" />
                <div className="h-11 w-32 rounded-xl bg-white/10 animate-pulse" />
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-5">
              <div className="h-44 rounded-3xl border border-white/10 bg-white/[0.06] p-5 flex items-center gap-4">
                <div className="h-32 w-32 rounded-2xl bg-white/10 animate-pulse shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-20 rounded-full bg-white/15 animate-pulse" />
                  <div className="h-5 w-full rounded-lg bg-white/15 animate-pulse" />
                  <div className="h-4 w-24 rounded-lg bg-white/10 animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content & Bento Card Skeleton Grid */}
      <div className="container py-8 space-y-8">
        <div className="flex items-center gap-3 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <ShimmerSkeleton
              key={i}
              className="h-10 w-32 rounded-xl shrink-0"
            />
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
