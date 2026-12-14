export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-border bg-white p-2.5 animate-pulse">
      <div className="h-36 w-full rounded-lg bg-neutral-100" />
      <div className="mt-2.5 h-2.5 w-16 rounded bg-neutral-200" />
      <div className="mt-1.5 h-3.5 w-full rounded bg-neutral-200" />
      <div className="mt-1 h-3.5 w-3/4 rounded bg-neutral-200" />
      <div className="mt-2.5 h-5 w-20 rounded bg-neutral-200" />
      <div className="mt-2 h-8 w-full rounded-lg bg-neutral-100" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-6 gap-2 2xl:grid-cols-7 xl:grid-cols-6 lg:grid-cols-4 md:grid-cols-3 mobile:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="w-full px-4 py-5 mobile:px-3 animate-pulse">
      <div className="h-4 w-64 rounded bg-neutral-200" />
      <div className="mt-4 grid grid-cols-12 gap-4 mobile:grid-cols-1">
        <div className="col-span-5 mobile:col-span-1">
          <div className="aspect-square w-full rounded-2xl bg-neutral-100" />
        </div>
        <div className="col-span-4 space-y-3 mobile:col-span-1">
          <div className="h-5 w-28 rounded bg-neutral-200" />
          <div className="h-8 w-full rounded bg-neutral-200" />
          <div className="h-8 w-2/3 rounded bg-neutral-200" />
          <div className="h-24 w-full rounded-xl bg-neutral-100" />
        </div>
        <div className="col-span-3 mobile:col-span-1">
          <div className="h-80 w-full rounded-2xl bg-neutral-100" />
        </div>
      </div>
    </div>
  );
}
