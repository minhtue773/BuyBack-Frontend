'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Send, ShieldCheck } from 'lucide-react';

type TelegramStatus = { linked: boolean; pending: boolean; username: string | null; linked_at: string | null } | null;
type ApiResponse = { message?: string; errors?: Record<string, string[]> };

export function TelegramLinkCard({ status }: { status?: TelegramStatus }) {
  const router = useRouter();
  const [telegramId, setTelegramId] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/telegram/link-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegram_user_id: telegramId.trim(), username: username.trim() }),
      });
      const result = await response.json().catch(() => ({})) as ApiResponse;
      if (!response.ok) {
        setError(Object.values(result.errors ?? {}).flat().join(' ') || result.message || 'Không gửi được yêu cầu liên kết.');
        return;
      }
      setSubmitted(true);
      router.refresh();
    } catch {
      setError('Không kết nối được máy chủ. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const linked = status?.linked;
  const pending = status?.pending || submitted;
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-sky-50 p-2.5 text-sky-700"><Send size={19} /></span><div><h2 className="font-bold text-slate-950">Liên kết Telegram</h2><p className="mt-1 text-sm leading-5 text-slate-500">Dùng tài khoản Telegram cá nhân để nhận quyền thao tác Telegram theo vai trò.</p></div></div>
    {linked ? <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3"><p className="flex items-center gap-2 text-sm font-semibold text-emerald-900"><ShieldCheck size={17} />Tài khoản Telegram đã liên kết</p>{status?.username && <p className="mt-1 text-sm text-emerald-800">@{status.username}</p>}{status?.linked_at && <p className="mt-1 text-xs text-emerald-800">Liên kết lúc {new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(status.linked_at))}</p>}</div> : pending ? <div role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3"><p className="text-sm font-semibold text-amber-950">Yêu cầu đã gửi, đang chờ admin xác minh và duyệt.</p><p className="mt-1 text-xs leading-5 text-amber-900">Admin sẽ xác nhận Telegram user ID thuộc đúng nhân viên trước khi liên kết.</p></div> : <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <label className="block space-y-1 text-sm"><span>Telegram user ID <b className="text-destructive">*</b></span><input required inputMode="numeric" pattern="[1-9][0-9]{0,19}" maxLength={20} value={telegramId} onChange={(event) => setTelegramId(event.target.value.replace(/\D/g, ''))} placeholder="Ví dụ: 123456789" className="h-10 w-full rounded-md border bg-background px-3" /><span className="block text-xs text-muted-foreground">Nhập ID cá nhân dạng số, không nhập ID nhóm.</span></label>
      <label className="block space-y-1 text-sm"><span>Username Telegram (không bắt buộc)</span><input value={username} onChange={(event) => setUsername(event.target.value)} maxLength={255} placeholder="@username" className="h-10 w-full rounded-md border bg-background px-3" /></label>
      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-2.5 text-sm text-destructive">{error}</p>}
      <button disabled={isSubmitting} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50">{isSubmitting ? 'Đang gửi…' : 'Gửi yêu cầu liên kết'}<Send size={15} /></button>
      <p className="text-xs leading-5 text-muted-foreground">Yêu cầu chỉ có hiệu lực sau khi admin xác minh và duyệt.</p>
    </form>}
  </section>;
}
