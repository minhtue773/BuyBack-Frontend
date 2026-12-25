'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';

type OrderActionsProps = {
  id: number;
  status: string;
  supportedPrice: number | null;
  permissions: string[];
};
type ActionResponse = { message?: string; errors?: Record<string, string[]> };

export function OrderActions({ id, status, supportedPrice, permissions }: OrderActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const [response, setResponse] = useState('accepted');
  const [responseNote, setResponseNote] = useState('');
  const [finalPrice, setFinalPrice] = useState('');
  const [error, setError] = useState('');
  const canQuote = permissions.includes('trade_in.quote_customer');
  const canRespond = permissions.includes('trade_in.update_customer_response');
  const canComplete = permissions.includes('trade_in.complete');

  async function send(path: string, method: 'PATCH' | 'POST' | 'PUT', body?: Record<string, unknown>) {
    setError('');
    setIsSaving(true);
    try {
      const result = await fetch(path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = await result.json().catch(() => ({})) as ActionResponse;
      if (!result.ok) {
        setError(Object.values(payload.errors ?? {}).flat().join(' ') || payload.message || 'Không thể cập nhật đơn.');
        return false;
      }
      startTransition(() => router.refresh());
      return true;
    } catch {
      setError('Không kết nối được máy chủ. Vui lòng thử lại.');
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  function handleQuote() {
    void send(`/api/trade-in-orders/${id}/quote-customer`, 'POST');
  }

  function handleResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(`/api/trade-in-orders/${id}/customer-response`, 'PUT', { response, note: responseNote || null });
  }

  function handleComplete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(finalPrice);
    if (!Number.isSafeInteger(price) || price < 1) {
      setError('Nhập giá cuối là số nguyên lớn hơn 0.');
      return;
    }
    if (!window.confirm(`Xác nhận hoàn tất đơn với giá cuối ${new Intl.NumberFormat('vi-VN').format(price)} ₫?`)) return;
    void send(`/api/trade-in-orders/${id}/complete`, 'POST', { final_price: price });
  }

  const hasActions = (canQuote && supportedPrice !== null && ['price_supported', 'waiting_customer'].includes(status))
    || (canRespond && status === 'waiting_customer')
    || (canComplete && status === 'customer_accepted');
  if (!hasActions) return null;

  return <section className="rounded-xl border bg-card p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="font-semibold">Cập nhật tiến trình</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Chọn thao tác cho trạng thái hiện tại</p>
      </div>
    </div>
    {error && <p role="alert" className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <div className="mt-3 grid gap-3 lg:grid-cols-2">
      {canQuote && supportedPrice !== null && ['price_supported', 'waiting_customer'].includes(status) && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 p-3 sm:p-4"><div><h3 className="text-sm font-semibold">Báo giá khách hàng</h3><p className="mt-0.5 text-xs text-muted-foreground">Chuyển phiếu sang chờ phản hồi</p></div><button type="button" disabled={isSaving || isPending} onClick={handleQuote} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Đã báo giá khách'}</button></div>}

      {canRespond && status === 'waiting_customer' && <form onSubmit={handleResponse} className="space-y-3 rounded-lg border bg-muted/20 p-3 sm:p-4"><div><h3 className="text-sm font-semibold">Phản hồi khách hàng</h3><p className="mt-0.5 text-xs text-muted-foreground">Ghi nhận kết quả trao đổi</p></div><div className="grid gap-3 sm:grid-cols-2"><label className="block space-y-1.5 text-sm"><span className="font-medium">Kết quả</span><select value={response} onChange={(event) => setResponse(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3"><option value="accepted">Đồng ý</option><option value="rejected">Từ chối</option><option value="negotiating">Đang thương lượng</option><option value="no_response">Chưa phản hồi</option></select></label><label className="block space-y-1.5 text-sm"><span className="font-medium">Nội dung <span className="font-normal text-muted-foreground">(không bắt buộc)</span></span><textarea value={responseNote} onChange={(event) => setResponseNote(event.target.value)} maxLength={1000} rows={2} className="min-h-10 w-full resize-y rounded-md border bg-background p-2.5" /></label></div><button disabled={isSaving || isPending} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Lưu phản hồi'}</button></form>}

      {canComplete && status === 'customer_accepted' && <form onSubmit={handleComplete} className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 sm:p-4"><div><h3 className="text-sm font-semibold">Hoàn tất đơn</h3><p className="mt-0.5 text-xs text-muted-foreground">Nhập giá thu mua cuối cùng bằng VND</p></div><label className="block space-y-1.5 text-sm"><span className="font-medium">Giá thu cuối cùng</span><div className="relative"><input required type="text" inputMode="numeric" autoComplete="off" maxLength={16} value={finalPrice ? new Intl.NumberFormat('vi-VN').format(Number(finalPrice)) : ''} onChange={(event) => setFinalPrice(event.target.value.replace(/\D/g, '').slice(0, 16))} aria-describedby="final-price-hint" placeholder="Ví dụ: 12.500.000" className="h-12 w-full rounded-md border bg-background py-2 pl-3 pr-12 text-right text-lg font-semibold tabular-nums placeholder:text-sm placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" /><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-medium text-muted-foreground">₫</span></div><span id="final-price-hint" className="block text-xs text-muted-foreground">Số tiền sẽ được tự động thêm dấu phân cách hàng nghìn.</span></label><button disabled={isSaving || isPending} className="inline-flex min-h-10 items-center rounded-md bg-emerald-700 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Hoàn tất đơn'}</button></form>}
    </div>
  </section>;
}
