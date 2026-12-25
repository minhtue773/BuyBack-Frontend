'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

type CancelTradeInOrderButtonProps = {
  orderId: number;
  status: string;
  permissions: string[];
};
type ActionResponse = { message?: string; errors?: Record<string, string[]> };

export function CancelTradeInOrderButton({ orderId, status, permissions }: CancelTradeInOrderButtonProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const canCancel = permissions.includes('trade_in.cancel') && !['completed', 'cancelled'].includes(status);

  if (!canCancel) return null;

  function openDialog() {
    setError('');
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (isSaving) return;
    dialogRef.current?.close();
    setReason('');
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedReason = reason.trim();
    if (!normalizedReason) {
      setError('Nhập lý do hủy đơn trước khi xác nhận.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      const response = await fetch(`/api/trade-in-orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: normalizedReason }),
      });
      const payload = await response.json().catch(() => ({})) as ActionResponse;
      if (!response.ok) {
        setError(Object.values(payload.errors ?? {}).flat().join(' ') || payload.message || 'Không thể hủy phiếu.');
        return;
      }

      dialogRef.current?.close();
      setReason('');
      router.refresh();
    } catch {
      setError('Không kết nối được máy chủ. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex min-h-10 items-center gap-2 rounded-md border border-destructive/40 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2"
      >
        <AlertTriangle size={16} />
        Hủy đơn
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="cancel-order-title"
        onClose={() => {
          setReason('');
          setError('');
        }}
        onCancel={(event) => {
          if (isSaving) event.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/55"
      >
        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle size={18} />
              </span>
              <div>
                <h2 id="cancel-order-title" className="text-lg font-semibold">Hủy phiếu thu</h2>
                <p className="mt-1 text-sm text-muted-foreground">Thao tác này sẽ ghi lý do vào lịch sử phiếu.</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng hộp thoại"
              disabled={isSaving}
              onClick={closeDialog}
              className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>

          <label className="mt-5 block space-y-2 text-sm">
            <span className="font-medium">Lý do hủy <span className="text-destructive">*</span></span>
            <textarea
              autoFocus
              required
              maxLength={1000}
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              aria-describedby={error ? 'cancel-order-error' : undefined}
              placeholder="Nhập lý do để lưu vào lịch sử phiếu…"
              className="w-full resize-y rounded-lg border bg-background p-3 leading-6 outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          {error && <p id="cancel-order-error" role="alert" className="mt-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={closeDialog}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
            >
              Quay lại
            </button>
            <button
              type="submit"
              disabled={isSaving || !reason.trim()}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-semibold text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? 'Đang hủy…' : 'Xác nhận hủy phiếu'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
