'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';

type OrderActionsProps = {
  id: number;
  status: string;
  supportedPrice: number | null;
  internalNote: string | null;
  permissions: string[];
};
type ActionResponse = { message?: string; errors?: Record<string, string[]> };

export function OrderActions({ id, status, supportedPrice, internalNote, permissions }: OrderActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const [note, setNote] = useState(internalNote ?? '');
  const [response, setResponse] = useState('accepted');
  const [responseNote, setResponseNote] = useState('');
  const [finalPrice, setFinalPrice] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [error, setError] = useState('');
  const canUpdate = permissions.includes('trade_in.update');
  const canQuote = permissions.includes('trade_in.quote_customer');
  const canRespond = permissions.includes('trade_in.update_customer_response');
  const canComplete = permissions.includes('trade_in.complete');
  const canCancel = permissions.includes('trade_in.cancel');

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

  function handleNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(`/api/trade-in-orders/${id}`, 'PATCH', { internal_note: note });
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

  function handleCancel() {
    if (!cancelReason.trim()) {
      setError('Nhập lý do hủy đơn trước khi tiếp tục.');
      return;
    }
    if (!window.confirm('Bạn xác nhận hủy đơn này? Thao tác sẽ được ghi vào lịch sử.')) return;
    void send(`/api/trade-in-orders/${id}/cancel`, 'POST', { reason: cancelReason.trim() });
  }

  const hasActions = canUpdate || canQuote || canRespond || canComplete || canCancel;
  if (!hasActions) return null;

  return <section className="rounded-xl border bg-card p-5">
    <h2 className="font-semibold">Cập nhật tiến trình</h2>
    <p className="mt-1 text-sm text-muted-foreground">Các thay đổi được kiểm tra lại theo quyền và trạng thái đơn ở backend.</p>
    {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <div className="mt-4 grid gap-5 lg:grid-cols-2">
      {canQuote && supportedPrice !== null && ['price_supported', 'waiting_customer'].includes(status) && <div className="rounded-lg border p-4"><h3 className="text-sm font-semibold">Báo giá khách hàng</h3><p className="mt-1 text-sm text-muted-foreground">Ghi nhận thời điểm báo giá và chuyển đơn sang chờ phản hồi.</p><button type="button" disabled={isSaving || isPending} onClick={handleQuote} className="mt-3 inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Đã báo giá khách'}</button></div>}

      {canRespond && status === 'waiting_customer' && <form onSubmit={handleResponse} className="space-y-3 rounded-lg border p-4"><h3 className="text-sm font-semibold">Cập nhật phản hồi khách</h3><label className="block space-y-1 text-sm"><span>Kết quả</span><select value={response} onChange={(event) => setResponse(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3"><option value="accepted">Đồng ý</option><option value="rejected">Từ chối</option><option value="negotiating">Đang thương lượng</option><option value="no_response">Chưa phản hồi</option></select></label><label className="block space-y-1 text-sm"><span>Ghi chú trao đổi (nếu có)</span><textarea value={responseNote} onChange={(event) => setResponseNote(event.target.value)} maxLength={1000} rows={3} className="w-full rounded-md border bg-background p-3" /></label><button disabled={isSaving || isPending} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Lưu phản hồi'}</button></form>}

      {canUpdate && <form onSubmit={handleNote} className="space-y-3 rounded-lg border p-4"><h3 className="text-sm font-semibold">Ghi chú nội bộ</h3><label className="block space-y-1 text-sm"><span>Trao đổi dành cho nhân viên</span><textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={10000} rows={3} className="w-full rounded-md border bg-background p-3" /></label><button disabled={isSaving || isPending} className="inline-flex min-h-10 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Lưu ghi chú'}</button></form>}

      {canComplete && status === 'customer_accepted' && <form onSubmit={handleComplete} className="space-y-3 rounded-lg border border-emerald-200 p-4"><h3 className="text-sm font-semibold">Hoàn tất đơn</h3><label className="block space-y-1 text-sm"><span>Giá cuối (₫)</span><input required min="1" step="1" type="number" inputMode="numeric" value={finalPrice} onChange={(event) => setFinalPrice(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3" /></label><button disabled={isSaving || isPending} className="inline-flex min-h-10 items-center rounded-md bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Hoàn tất đơn'}</button></form>}

      {canCancel && !['completed', 'cancelled'].includes(status) && <div className="space-y-3 rounded-lg border border-destructive/20 p-4"><h3 className="text-sm font-semibold">Hủy đơn</h3><label className="block space-y-1 text-sm"><span>Lý do hủy (bắt buộc)</span><textarea value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} maxLength={1000} rows={2} className="w-full rounded-md border bg-background p-3" /></label><button type="button" disabled={isSaving || isPending} onClick={handleCancel} className="inline-flex min-h-10 items-center rounded-md border border-destructive/40 px-4 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50">{isSaving ? 'Đang lưu…' : 'Hủy đơn…'}</button></div>}
    </div>
  </section>;
}
