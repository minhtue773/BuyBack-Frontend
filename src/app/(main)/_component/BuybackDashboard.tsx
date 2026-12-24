import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CircleDollarSign,
  ClipboardList,
  Plus,
  ShieldCheck,
  Smartphone,
  UsersRound,
} from 'lucide-react';
import type { BuybackModel } from '@/lib/buyback-catalog';
import { TelegramLinkCard } from './TelegramLinkCard';

export type DashboardOrder = {
  id: number;
  order_code: string;
  status: string;
  customer: { name: string | null; phone: string | null };
  device: { name: string | null; storage: string | null; color: string | null };
  pricing: { quoted_price: number; supported_price: number | null; final_price: number | null };
  created_at: string | null;
};
export type DashboardSummary = { total: number; counts: Record<string, number>; recent: DashboardOrder[] };

const statuses: Record<string, string> = {
  pending: 'Chờ xử lý',
  price_supported: 'Đã hỗ trợ giá',
  waiting_customer: 'Chờ khách phản hồi',
  customer_accepted: 'Khách đồng ý',
  customer_rejected: 'Khách từ chối',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};
const money = (value: number | null) => value === null ? '—' : `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
const date = (value: string | null) => value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

function getPriceRange(model: BuybackModel) {
  const prices = Object.values(model.priceTable ?? {}).flatMap((storagePrices) => Object.values(storagePrices));
  if (!prices.length) return money(model.basePrice);
  const minimum = Math.min(...prices);
  const maximum = Math.max(...prices);
  return minimum === maximum ? money(minimum) : `${money(minimum)} – ${money(maximum)}`;
}

export function BuybackDashboard({
  models,
  summary,
  summaryError,
  employeeName,
  telegramStatus,
  canCreate,
  canViewOrders,
  canManageEmployees,
}: {
  models: BuybackModel[];
  summary: DashboardSummary | null;
  summaryError: string | null;
  employeeName: string;
  telegramStatus: { linked: boolean; pending: boolean; username: string | null; linked_at: string | null } | null;
  canCreate: boolean;
  canViewOrders: boolean;
  canManageEmployees: boolean;
}) {
  const featuredModels = models.filter((model) => model.priceTable).slice(0, 5);
  const waitingCount = (summary?.counts.waiting_customer ?? 0) + (summary?.counts.customer_accepted ?? 0);
  const metrics = [
    { title: 'Tổng phiếu thu', value: summary?.total, note: 'Trong phạm vi quyền của bạn', icon: ClipboardList, style: 'bg-blue-50 text-blue-700' },
    { title: 'Cần theo dõi', value: waitingCount, note: 'Chờ khách hoặc chờ hoàn tất', icon: ShieldCheck, style: 'bg-amber-50 text-amber-800' },
    { title: 'Đã hoàn tất', value: summary?.counts.completed, note: 'Đơn đã chốt giá cuối', icon: CircleDollarSign, style: 'bg-emerald-50 text-emerald-700' },
  ];

  return <div className="mx-auto max-w-6xl space-y-6 pb-10">
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-2xl"><p className="text-sm font-semibold text-red-700">TỔNG QUAN THU MUA</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Xin chào, {employeeName}</h1><p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">Theo dõi phiếu thu, cập nhật phản hồi khách và quản lý tiến trình ngay trên hệ thống.</p></div>
        {canCreate && <Link href="/buyback" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"><Plus size={18} />Lập phiếu thu<ArrowRight size={16} /></Link>}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-600 sm:px-8"><ShieldCheck size={15} className="text-emerald-700" />Giá tham khảo lấy từ API backend và dữ liệu PKD được cấu hình cho hệ thống.</div>
    </section>

    {canViewOrders ? <section aria-label="Tổng quan phiếu thu" className="grid gap-3 sm:grid-cols-3">{metrics.map(({ title, value, note, icon: Icon, style }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-600">{title}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value === undefined ? '—' : new Intl.NumberFormat('vi-VN').format(value)}</p><p className="mt-1 text-xs text-slate-500">{note}</p></div><span className={`rounded-xl p-3 ${style}`}><Icon size={20} /></span></div></article>)}</section> : <div className="rounded-xl border bg-white p-4 text-sm text-slate-600">Tài khoản của bạn chưa được cấp quyền xem danh sách phiếu thu.</div>}

    <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5"><div><h2 className="font-bold text-slate-950">Phiếu thu gần đây</h2><p className="mt-1 text-sm text-slate-500">Trạng thái và giá PKD của các đơn mới nhất.</p></div>{canViewOrders && <Link href="/trade-in-orders" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Tất cả phiếu <ArrowUpRight size={15} /></Link>}</div>
        {summaryError ? <div role="alert" className="p-5 text-sm text-amber-800">Không tải được dữ liệu phiếu thu: {summaryError}</div> : !summary?.recent.length ? <div className="p-8 text-center"><ClipboardList className="mx-auto size-8 text-slate-400" /><p className="mt-3 text-sm font-medium text-slate-800">Chưa có phiếu thu</p><p className="mt-1 text-sm text-slate-500">Phiếu mới tạo sẽ xuất hiện tại đây.</p></div> : <div className="divide-y divide-slate-100">{summary.recent.map((order) => <Link key={order.id} href={`/trade-in-orders/${order.id}`} className="grid gap-2 px-5 py-4 transition-colors hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-slate-900">{order.order_code}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{statuses[order.status] ?? order.status}</span></div><p className="mt-1 truncate text-sm text-slate-700">{order.device.name ?? 'Chưa có tên máy'} · {[order.device.storage, order.device.color].filter(Boolean).join(' / ') || 'Chưa rõ phiên bản'}</p><p className="mt-1 text-xs text-slate-500">{order.customer.name || 'Khách chưa cung cấp tên'} · {date(order.created_at)}</p></div><div className="sm:text-right"><p className="text-xs text-slate-500">Giá tham khảo PKD</p><p className="text-sm font-bold text-slate-900">{money(order.pricing.quoted_price)}</p></div></Link>)}</div>}
      </article>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-950">Truy cập nhanh</h2><p className="mt-1 text-sm text-slate-500">Mở công cụ theo quyền tài khoản.</p><div className="mt-4 space-y-2">{canCreate && <Link href="/buyback" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm font-medium hover:bg-slate-50"><span className="flex items-center gap-2"><Smartphone size={17} />Lập phiếu thu máy</span><ArrowRight size={15} /> </Link>}{canViewOrders && <Link href="/trade-in-orders" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm font-medium hover:bg-slate-50"><span className="flex items-center gap-2"><ClipboardList size={17} />Quản lý phiếu thu</span><ArrowRight size={15} /></Link>}<Link href="/prices" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm font-medium hover:bg-slate-50"><span className="flex items-center gap-2"><CircleDollarSign size={17} />Tra cứu giá thu</span><ArrowRight size={15} /></Link>{canManageEmployees && <Link href="/employees" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm font-medium hover:bg-slate-50"><span className="flex items-center gap-2"><UsersRound size={17} />Quản lý nhân viên</span><ArrowRight size={15} /></Link>}</div><div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">Telegram nhận thông báo tự động khi tạo đơn. Tiến trình, giá hỗ trợ và phản hồi được lưu trên đơn.</div></article>
    </section>

    <TelegramLinkCard status={telegramStatus} />

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5"><div><h2 className="font-bold text-slate-950">Giá tham khảo PKD</h2><p className="mt-1 text-sm text-slate-500">Một số mẫu đang có trong danh mục thu máy.</p></div><Link href="/prices" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Xem danh mục giá <ArrowRight size={15} /></Link></div>{featuredModels.length ? <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-3">{featuredModels.map((model) => <div key={model.id} className="flex min-w-0 items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{model.name}</p><p className="mt-1 truncate text-xs text-slate-500">{model.storage.join(' · ')}</p></div><p className="shrink-0 text-right text-xs font-bold text-slate-900">{getPriceRange(model)}</p></div>)}</div> : <p className="p-5 text-sm text-slate-500">Chưa có dữ liệu máy để hiển thị.</p>}</section>
  </div>;
}
