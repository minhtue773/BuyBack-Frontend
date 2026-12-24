import Link from 'next/link';
import { redirect } from 'next/navigation';
import { backendApi } from '@/lib/backend-api';

type Order = {
  id: number;
  order_code: string;
  status: string;
  customer: { name: string | null; phone: string | null };
  device: { name: string | null; storage: string | null; color: string | null; imei: string | null };
  pricing: { quoted_price: number; supported_price: number | null; final_price: number | null };
  creator?: { name: string } | null;
  assignee?: { name: string } | null;
  created_at: string | null;
};
type Query = Record<string, string | string[] | undefined>;

const statuses = [
  ['pending', 'Chờ xử lý'], ['price_supported', 'Đã hỗ trợ giá'], ['waiting_customer', 'Chờ khách phản hồi'],
  ['customer_accepted', 'Khách đồng ý'], ['customer_rejected', 'Khách từ chối'], ['completed', 'Hoàn tất'], ['cancelled', 'Đã hủy'],
];
const statusLabel = (status: string) => statuses.find(([value]) => value === status)?.[1] ?? status;
const money = (value: number | null) => value === null ? '—' : `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
const date = (value: string | null) => value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
const scalar = (value: string | string[] | undefined) => typeof value === 'string' ? value : '';

function pageHref(query: Query, page: number) {
  const params = new URLSearchParams();
  for (const key of ['search', 'status', 'from', 'to', 'employee']) {
    const value = scalar(query[key]);
    if (value) params.set(key, value);
  }
  params.set('page', String(page));
  return `/trade-in-orders?${params.toString()}`;
}

export default async function TradeInOrdersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const filters = Object.fromEntries(['search', 'status', 'from', 'to', 'employee'].flatMap((key) => {
    const value = scalar(query[key]);
    return value ? [[key, value]] : [];
  }));
  const page = Math.max(1, Number(scalar(query.page)) || 1);
  const params = new URLSearchParams({ ...filters, page: String(page), per_page: '20' });
  const result = await backendApi<Order[]>(`/trade-in-orders?${params.toString()}`, { cache: 'no-store' }, { clearSessionOnUnauthorized: false });
  if (result.status === 401) redirect('/login?session=expired');

  const orders = result.data ?? [];
  const pagination = result.pagination;
  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <header>
        <p className="text-sm font-medium text-primary">Quản lý thu máy</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Đơn thu máy</h1>
        <p className="mt-1 text-sm text-muted-foreground">Danh sách được giới hạn theo quyền tài khoản của bạn.</p>
      </header>

      <form action="/trade-in-orders" className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="space-y-1 text-sm lg:col-span-2"><span>Tìm mã đơn, khách hàng, thiết bị, IMEI</span><input name="search" defaultValue={scalar(query.search)} placeholder="Nhập nội dung tìm kiếm" className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Trạng thái</span><select name="status" defaultValue={scalar(query.status)} className="h-10 w-full rounded-md border bg-background px-3"><option value="">Tất cả</option>{statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="space-y-1 text-sm"><span>Từ ngày</span><input type="date" name="from" defaultValue={scalar(query.from)} className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Đến ngày</span><input type="date" name="to" defaultValue={scalar(query.to)} className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Nhân viên tạo / phụ trách</span><input name="employee" defaultValue={scalar(query.employee)} placeholder="Tên nhân viên" className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <div className="flex items-end gap-2 lg:col-span-6"><button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">Lọc đơn</button><Link href="/trade-in-orders" className="inline-flex h-10 items-center rounded-md border px-4 text-sm hover:bg-muted">Xóa lọc</Link></div>
      </form>

      {!result.success ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm"><p className="font-semibold text-destructive">Không tải được danh sách đơn</p><p className="mt-1 text-muted-foreground">{result.error ?? 'Vui lòng thử lại.'}</p><Link href={pageHref(query, page)} className="mt-3 inline-block font-medium underline">Thử tải lại</Link></div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center"><h2 className="font-semibold">Không tìm thấy đơn thu máy</h2><p className="mt-1 text-sm text-muted-foreground">Thử điều chỉnh bộ lọc hoặc tạo phiếu thu máy mới.</p><Link href="/buyback" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Tạo phiếu thu máy</Link></div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3 text-sm"><span className="font-medium">Kết quả</span><span className="text-muted-foreground">{pagination?.total ?? orders.length} đơn</span></div>
            <div className="divide-y">
              {orders.map((order) => <Link key={order.id} href={`/trade-in-orders/${order.id}`} className="grid gap-3 p-4 transition-colors hover:bg-muted/50 md:grid-cols-[1.5fr_1.5fr_1fr_1fr] md:items-center">
                <div className="min-w-0"><p className="font-semibold text-primary">{order.order_code}</p><p className="mt-1 truncate text-sm">{order.device.name ?? 'Chưa có tên máy'} · {[order.device.storage, order.device.color].filter(Boolean).join(' / ') || 'Chưa rõ phiên bản'}</p><p className="truncate text-xs text-muted-foreground">{order.device.imei ? `IMEI ${order.device.imei}` : 'Không có IMEI'}</p></div>
                <div><p className="text-sm font-medium">{order.customer.name || 'Khách chưa cung cấp tên'}</p><p className="text-sm text-muted-foreground">{order.customer.phone || 'Chưa có số điện thoại'}</p></div>
                <div><span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{statusLabel(order.status)}</span><p className="mt-1 text-xs text-muted-foreground">{date(order.created_at)}</p></div>
                <div className="md:text-right"><p className="text-xs text-muted-foreground">Giá PKD</p><p className="font-semibold">{money(order.pricing.quoted_price)}</p><p className="mt-1 text-xs text-muted-foreground">NV: {order.assignee?.name ?? order.creator?.name ?? '—'}</p></div>
              </Link>)}
            </div>
          </div>
          <nav aria-label="Phân trang đơn thu máy" className="flex items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">Trang {pagination?.current_page ?? page} / {pagination?.last_page ?? 1}</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`inline-flex h-10 items-center rounded-md border px-4 ${page <= 1 ? 'pointer-events-none opacity-50' : 'hover:bg-muted'}`} href={pageHref(query, Math.max(1, page - 1))}>Trước</Link><Link aria-disabled={page >= (pagination?.last_page ?? 1)} className={`inline-flex h-10 items-center rounded-md border px-4 ${page >= (pagination?.last_page ?? 1) ? 'pointer-events-none opacity-50' : 'hover:bg-muted'}`} href={pageHref(query, Math.min(pagination?.last_page ?? 1, page + 1))}>Sau</Link></div></nav>
        </>
      )}
    </section>
  );
}
