export default function ShopLoading() {
  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-12 lg:py-16">
      <div className="lux-container space-y-8">
        <div className="h-28 rounded-2xl border border-border-subtle bg-bg-charcoal animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[3/4] rounded-xl border border-border-subtle bg-bg-charcoal animate-pulse"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

