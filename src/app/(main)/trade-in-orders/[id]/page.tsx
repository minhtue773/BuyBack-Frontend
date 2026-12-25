import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { backendApi } from '@/lib/backend-api';
import { getCurrentUser } from '@/lib/current-user';
import { CancelTradeInOrderButton } from './CancelTradeInOrderButton';
import { OrderActions } from './OrderActions';
import { PrintReceiptButton } from './PrintReceiptButton';
import { TradeInReceiptDocument } from './TradeInReceiptDocument';
import { TradeInOrderRealtime } from './TradeInOrderRealtime';

type HistoryItem = { id: number; from_status?: string | null; to_status?: string; note?: string | null; created_at?: string | null; supported_at?: string | null; quoted_price?: number; supported_price?: number; support_note?: string | null; actor?: { name: string } | null; supporter?: { name: string } | null };
type TradeInOrder = {
  id: number; order_code: string; status: string;
  customer: { name: string | null; phone: string | null };
  device: { name: string | null; variant_name?: string | null; storage: string | null; color: string | null; imei: string | null; serial_number?: string | null; snapshot?: Record<string, unknown> | null };
  pricing: { quoted_price: number; quoted_at?: string | null; supported_price: number | null; support_note?: string | null; supported_at?: string | null; final_price: number | null };
  receipt?: {
    source_label?: string | null;
    price_label?: string | null;
    branch_name?: string | null;
    starting_price?: number | null;
    rate?: number | null;
    rate_amount?: number | null;
    battery?: number | null;
    battery_upgrade_threshold?: number | null;
    customer_note?: string | null;
    final_price?: number | null;
    deductions?: { label: string; amount: number }[];
  } | null;
  customer_follow_up?: { quoted_at?: string | null; response: string | null; response_note: string | null; responded_at: string | null };
  cancellation_reason?: string | null;
  creator?: { name: string } | null; assignee?: { name: string } | null; supporter?: { name: string } | null;
  price_support_history?: HistoryItem[]; status_history?: HistoryItem[];
  created_at: string | null; completed_at?: string | null; cancelled_at?: string | null;
};

const statuses: Record<string, string> = { pending: 'Chờ xử lý', price_supported: 'Đã hỗ trợ giá', waiting_customer: 'Chờ khách phản hồi', customer_accepted: 'Khách đồng ý', customer_rejected: 'Khách từ chối', completed: 'Hoàn tất', cancelled: 'Đã hủy' };
const responses: Record<string, string> = { accepted: 'Đồng ý', rejected: 'Từ chối', negotiating: 'Đang thương lượng', no_response: 'Chưa phản hồi', pending: 'Chưa phản hồi' };
const label = (value?: string | null) => value ? statuses[value] ?? responses[value] ?? value : '—';
const money = (value: number | null | undefined) => value == null ? 'Chưa có' : `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
const date = (value?: string | null) => value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-xl border bg-card p-5"><h2 className="font-semibold">{title}</h2><div className="mt-4">{children}</div></section>; }
function Field({ label: title, value }: { label: string; value: React.ReactNode }) { return <div><dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</dt><dd className="mt-1 break-words text-sm">{value || '—'}</dd></div>; }

export default async function TradeInOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect('/login?session=expired');
  const result = await backendApi<TradeInOrder>(`/trade-in-orders/${id}`, { method: 'GET', cache: 'no-store' }, { clearSessionOnUnauthorized: false });
  if (result.status === 401) redirect('/login?session=expired');
  if (result.status === 404) notFound();
  if (!result.success || !result.data) return <section role="alert" className="mx-auto max-w-4xl rounded-xl border border-destructive/30 bg-destructive/5 p-6"><h1 className="font-semibold text-destructive">Không tải được chi tiết đơn</h1><p className="mt-2 text-sm text-muted-foreground">{result.error ?? 'Vui lòng thử lại sau.'}</p><Link href="/trade-in-orders" className="mt-4 inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted">Quay lại danh sách</Link></section>;

  const order = result.data;
  const snapshot = order.device.snapshot && typeof order.device.snapshot === 'object' ? order.device.snapshot : {};
  const snapshotEntries = Object.entries(snapshot).filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value));
  return <section className="mx-auto max-w-6xl space-y-5">
    <TradeInOrderRealtime orderId={order.id} />
    <Link href="/trade-in-orders" className="inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted">← Danh sách đơn</Link>
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5"><div><p className="text-sm font-medium text-primary">Chi tiết phiếu thu máy</p><h1 className="mt-1 text-2xl font-bold tracking-tight">{order.order_code}</h1><p className="mt-1 text-sm text-muted-foreground">Tạo lúc {date(order.created_at)}</p></div><div className="flex flex-wrap items-center gap-2"><span className="mr-1 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold">{label(order.status)}</span><CancelTradeInOrderButton orderId={order.id} status={order.status} permissions={user.permissions} /><PrintReceiptButton /></div></header>
    <div className="grid gap-5 lg:grid-cols-2">
      <Section title="Snapshot thiết bị"><dl className="grid gap-4 sm:grid-cols-2"><Field label="Thiết bị" value={order.device.name} /><Field label="Phiên bản" value={order.device.variant_name} /><Field label="Dung lượng" value={order.device.storage} /><Field label="Màu sắc" value={order.device.color} /><Field label="IMEI" value={order.device.imei} /><Field label="Serial" value={order.device.serial_number} />{snapshotEntries.map(([key, value]) => <Field key={key} label={key.replaceAll('_', ' ')} value={String(value)} />)}</dl></Section>
      <Section title="Khách hàng & phụ trách"><dl className="grid gap-4 sm:grid-cols-2"><Field label="Khách hàng" value={order.customer.name || 'Chưa nhập tên'} /><Field label="Điện thoại" value={order.customer.phone || 'Chưa nhập số điện thoại'} /><Field label="Nhân viên tạo" value={order.creator?.name} /><Field label="Nhân viên phụ trách" value={order.assignee?.name} /></dl></Section>
    </div>
    <Section title="Thông tin giá"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Giá tham khảo PKD</p><p className="mt-2 text-lg font-bold text-blue-950">{money(order.pricing.quoted_price)}</p><p className="mt-1 text-xs text-blue-800">Thời điểm: {date(order.pricing.quoted_at)}</p></div><div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-amber-900">Giá hỗ trợ</p><p className="mt-2 text-lg font-bold text-amber-950">{money(order.pricing.supported_price)}</p><p className="mt-1 text-xs text-amber-900">Người hỗ trợ: {order.supporter?.name ?? 'Chưa có'}</p><p className="mt-1 text-xs text-amber-900">Lúc: {date(order.pricing.supported_at)}</p>{order.pricing.support_note && <p className="mt-2 border-t border-amber-200 pt-2 text-sm text-amber-950">Ghi chú: {order.pricing.support_note}</p>}</div><div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Giá thu dự kiến</p><p className="mt-2 text-xl font-bold tabular-nums text-emerald-950">{money(order.receipt?.final_price)}</p><p className="mt-1 text-xs text-emerald-800">Sau khi trừ các khoản theo tình trạng máy</p></div><div className="rounded-lg border bg-muted/40 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Giá thu cuối cùng</p><p className="mt-2 text-lg font-bold tabular-nums">{money(order.pricing.final_price)}</p><p className="mt-1 text-xs text-muted-foreground">Cập nhật khi hoàn tất đơn</p></div></div>
      {order.receipt && <div className="mt-5 rounded-lg border bg-muted/20 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-semibold">Chi tiết giá thu dự kiến</h3><p className="mt-1 text-xs text-muted-foreground">{order.receipt.price_label || 'Giá máy theo bảng'}{order.receipt.source_label ? ` · ${order.receipt.source_label}` : ''}</p></div><span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">Ước tính lúc tạo phiếu</span></div><dl className="mt-4 grid gap-3 sm:grid-cols-3"><Field label="Giá máy tham khảo" value={money(order.receipt.starting_price)} /><Field label="Tỷ lệ thu" value={order.receipt.rate == null ? '—' : `${Math.round(order.receipt.rate * 100)}%`} /><Field label="Giá thu theo tỷ lệ" value={money(order.receipt.rate_amount)} /></dl><div className="mt-4 border-t pt-3"><h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Khấu trừ theo tình trạng máy</h4>{order.receipt.deductions?.length ? <ul className="mt-2 divide-y">{order.receipt.deductions.map((item, index) => <li key={`${item.label}-${index}`} className="flex items-center justify-between gap-3 py-2 text-sm"><span>{item.label}</span><span className="shrink-0 font-medium tabular-nums text-destructive">−{money(item.amount)}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Không có khoản khấu trừ.</p>}</div><div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-emerald-100/70 px-3 py-3"><span className="text-sm font-semibold text-emerald-950">Giá thu dự kiến sau khấu trừ</span><span className="text-lg font-bold tabular-nums text-emerald-950">{money(order.receipt.final_price)}</span></div></div>}
      {(order.price_support_history?.length ?? 0) > 0 && <div className="mt-5 border-t pt-4"><h3 className="text-sm font-semibold">Lịch sử hỗ trợ giá</h3><div className="mt-3 divide-y">{order.price_support_history?.map((item) => <div key={item.id} className="py-3 text-sm"><p><b>{item.supporter?.name ?? 'Không rõ người hỗ trợ'}</b> · {date(item.supported_at)}</p><p className="mt-1 text-muted-foreground">Giá PKD {money(item.quoted_price)} → giá hỗ trợ <b className="text-foreground">{money(item.supported_price)}</b></p>{item.support_note && <p className="mt-1 text-muted-foreground">{item.support_note}</p>}</div>)}</div></div>}</Section>
    <OrderActions id={order.id} status={order.status} supportedPrice={order.pricing.supported_price} permissions={user.permissions} />
    <Section title="Phản hồi khách hàng"><dl className="grid gap-4 sm:grid-cols-3"><Field label="Đã báo giá lúc" value={date(order.customer_follow_up?.quoted_at)} /><Field label="Phản hồi" value={label(order.customer_follow_up?.response)} /><Field label="Phản hồi lúc" value={date(order.customer_follow_up?.responded_at)} /></dl>{order.customer_follow_up?.response_note && <p className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">Ghi chú phản hồi: {order.customer_follow_up.response_note}</p>}{order.cancellation_reason && <p className="mt-3 rounded-lg bg-destructive/5 p-3 text-sm">Lý do hủy: {order.cancellation_reason}</p>}</Section>
    <Section title="Lịch sử trạng thái">{order.status_history?.length ? <ol>{order.status_history.map((item) => <li key={item.id} className="relative border-l pb-5 pl-5 last:border-transparent last:pb-0"><span className="absolute -left-1.5 top-1 size-3 rounded-full border-2 border-primary bg-background" /><p className="text-sm font-semibold">{label(item.to_status)}</p><p className="mt-1 text-xs text-muted-foreground">{date(item.created_at)} · {item.actor?.name ?? 'Hệ thống'}{item.from_status ? ` · Từ ${label(item.from_status)}` : ''}</p>{item.note && <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>}</li>)}</ol> : <p className="text-sm text-muted-foreground">Chưa có lịch sử trạng thái.</p>}</Section>
    <TradeInReceiptDocument
      orderCode={order.order_code}
      createdAt={order.created_at}
      employeeName={order.creator?.name}
      customer={order.customer}
      device={{
        name: order.device.name,
        storage: order.device.storage,
        color: order.device.color,
        imei: order.device.imei,
        serialNumber: order.device.serial_number,
      }}
      receipt={order.receipt ? {
        branchName: order.receipt.branch_name,
        priceLabel: order.receipt.price_label,
        sourceLabel: order.receipt.source_label,
        startingPrice: order.receipt.starting_price,
        rate: order.receipt.rate,
        rateAmount: order.receipt.rate_amount,
        battery: order.receipt.battery,
        batteryUpgradeThreshold: order.receipt.battery_upgrade_threshold,
        customerNote: order.receipt.customer_note,
        deductions: order.receipt.deductions,
        finalPrice: order.receipt.final_price,
      } : null}
      finalPrice={order.pricing.final_price}
    />
  </section>;
}
