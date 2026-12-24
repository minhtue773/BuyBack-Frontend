export default function BuybackLoading() {
  return (
    <div className="mx-auto max-w-[1180px] space-y-4 pb-10" aria-label="Đang tải danh mục thiết bị">
      <div className="h-24 animate-pulse rounded-2xl border bg-white" />
      <div className="h-14 animate-pulse rounded-2xl border bg-white" />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <div className="space-y-4">
          <div className="h-72 animate-pulse rounded-2xl border bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border bg-white" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl border bg-white" />
      </div>
    </div>
  );
}
