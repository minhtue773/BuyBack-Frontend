'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';

export type EmployeeRole = { id: number; name: string; label: string };
export type Employee = {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role: EmployeeRole | null;
  telegram?: { linked: boolean; pending: boolean; username: string | null; linked_at: string | null };
  last_login_at?: string | null;
};
type TelegramLinkRequest = {
  id: number;
  telegram_user_id: string;
  username: string | null;
  created_at: string;
  user: { id: number; name: string; email: string; is_active: boolean } | null;
};
type ManagerProps = { employees: Employee[]; roles: EmployeeRole[]; linkRequests: TelegramLinkRequest[]; linkRequestError: string | null; currentUserId: number; canCreate: boolean; canUpdate: boolean };
type ApiResponse = { message?: string; errors?: Record<string, string[]> };

export function EmployeeManager({ employees, roles, linkRequests, linkRequestError, currentUserId, canCreate, canUpdate }: ManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  async function submit(url: string, method: 'POST' | 'PATCH', body: Record<string, unknown>) {
    setError('');
    setNotice('');
    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const payload = await response.json().catch(() => ({})) as ApiResponse;
      if (!response.ok) {
        setError(Object.values(payload.errors ?? {}).flat().join(' ') || payload.message || 'Không thể lưu thay đổi.');
        return false;
      }
      setNotice(payload.message || 'Đã lưu thay đổi.');
      startTransition(() => router.refresh());
      return true;
    } catch {
      setError('Không kết nối được máy chủ. Vui lòng thử lại.');
      return false;
    }
  }

  async function createEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const created = await submit('/api/employees', 'POST', {
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
      password_confirmation: String(form.get('password_confirmation') ?? ''),
      role_id: Number(form.get('role_id')),
      is_active: form.get('is_active') === 'on',
    });
    if (created) setShowCreate(false);
  }

  async function updateEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
    };
    if (editing.id !== currentUserId) body.role_id = Number(form.get('role_id'));
    const password = String(form.get('password') ?? '');
    if (password) {
      body.password = password;
      body.password_confirmation = String(form.get('password_confirmation') ?? '');
    }
    const updated = await submit(`/api/employees/${editing.id}`, 'PATCH', body);
    if (updated) setEditing(null);
  }

  async function toggleActive(employee: Employee) {
    if (!canUpdate || employee.id === currentUserId) return;
    const nextState = !employee.is_active;
    if (!nextState && !window.confirm(`Vô hiệu hóa tài khoản ${employee.name}? Các phiên đăng nhập hiện tại sẽ bị thu hồi.`)) return;
    await submit(`/api/employees/${employee.id}`, 'PATCH', { is_active: nextState });
  }

  async function approveTelegramRequest(request: TelegramLinkRequest) {
    if (!canUpdate || !request.user?.is_active) return;
    const identity = request.username ? `@${request.username} (ID ${request.telegram_user_id})` : `ID ${request.telegram_user_id}`;
    if (!window.confirm(`Bạn đã xác minh ${identity} thuộc về ${request.user.name} qua kênh nội bộ chưa? Chỉ tiếp tục nếu đã xác minh.`)) return;
    await submit(`/api/telegram/link-requests/${request.id}/approve`, 'POST', {});
  }

  return <div className="space-y-4">
    {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}

    {(canUpdate || linkRequests.length > 0 || linkRequestError) && <section className="overflow-hidden rounded-xl border bg-card"><div className="border-b p-4"><h2 className="font-semibold">Yêu cầu liên kết Telegram</h2><p className="mt-1 text-sm text-muted-foreground">Xác minh danh tính nhân viên trước khi duyệt liên kết.</p></div>{linkRequestError ? <p role="alert" className="p-4 text-sm text-destructive">{linkRequestError}</p> : linkRequests.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Không có yêu cầu đang chờ duyệt.</p> : <div className="divide-y">{linkRequests.map((request) => <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="font-semibold">{request.user?.name ?? 'Nhân viên không tồn tại'}{request.user && !request.user.is_active && <span className="ml-2 text-xs font-medium text-destructive">Tài khoản đã vô hiệu hóa</span>}</p><p className="mt-0.5 text-sm text-muted-foreground">{request.user?.email ?? '—'}</p><p className="mt-1 text-sm">Telegram ID: <code className="rounded bg-muted px-1.5 py-0.5">{request.telegram_user_id}</code>{request.username && <span className="ml-2 text-muted-foreground">@{request.username}</span>}</p></div>{canUpdate && <button type="button" disabled={isPending || !request.user?.is_active} onClick={() => void approveTelegramRequest(request)} className="inline-flex min-h-10 items-center rounded-md bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50">Duyệt liên kết</button>}</div>)}</div>}</section>}

    {canCreate && <section className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h2 className="font-semibold">Tài khoản nhân viên</h2><p className="mt-1 text-sm text-muted-foreground">Tạo tài khoản và gán vai trò truy cập.</p></div><button type="button" onClick={() => { setShowCreate((open) => !open); setEditing(null); }} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">{showCreate ? 'Đóng biểu mẫu' : 'Thêm nhân viên'}</button></div>
      {showCreate && <form onSubmit={createEmployee} className="grid gap-3 border-t p-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span>Họ tên</span><input required name="name" maxLength={255} className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Email đăng nhập</span><input required type="email" name="email" maxLength={255} className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Mật khẩu (ít nhất 12 ký tự)</span><input required type="password" name="password" minLength={12} autoComplete="new-password" className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Nhập lại mật khẩu</span><input required type="password" name="password_confirmation" minLength={12} autoComplete="new-password" className="h-10 w-full rounded-md border bg-background px-3" /></label>
        <label className="space-y-1 text-sm"><span>Vai trò</span><select required name="role_id" defaultValue="" className="h-10 w-full rounded-md border bg-background px-3"><option value="" disabled>Chọn vai trò</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}</select></label>
        <label className="flex min-h-10 items-center gap-2 self-end text-sm"><input type="checkbox" name="is_active" defaultChecked className="size-4 accent-primary" />Tài khoản đang hoạt động</label>
        <div className="sm:col-span-2"><button disabled={isPending} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{isPending ? 'Đang tạo…' : 'Tạo tài khoản'}</button></div>
      </form>}
    </section>}

    {editing && <form onSubmit={updateEmployee} className="space-y-4 rounded-xl border border-primary/30 bg-card p-4"><div className="flex items-center justify-between"><h2 className="font-semibold">Sửa nhân viên: {editing.name}</h2><button type="button" onClick={() => setEditing(null)} className="rounded-md px-3 py-2 text-sm hover:bg-muted">Đóng</button></div><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm"><span>Họ tên</span><input required name="name" defaultValue={editing.name} maxLength={255} className="h-10 w-full rounded-md border bg-background px-3" /></label><label className="space-y-1 text-sm"><span>Email</span><input required type="email" name="email" defaultValue={editing.email} maxLength={255} className="h-10 w-full rounded-md border bg-background px-3" /></label>{editing.id !== currentUserId && <label className="space-y-1 text-sm"><span>Vai trò</span><select name="role_id" defaultValue={editing.role?.id ?? ''} className="h-10 w-full rounded-md border bg-background px-3">{roles.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}</select></label>}<label className="space-y-1 text-sm"><span>Mật khẩu mới (để trống nếu giữ nguyên)</span><input type="password" name="password" minLength={12} autoComplete="new-password" className="h-10 w-full rounded-md border bg-background px-3" /></label><label className="space-y-1 text-sm"><span>Nhập lại mật khẩu mới</span><input type="password" name="password_confirmation" minLength={12} autoComplete="new-password" className="h-10 w-full rounded-md border bg-background px-3" /></label></div><button disabled={isPending} className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">Lưu thay đổi</button></form>}

    {employees.length === 0 ? <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center"><h2 className="font-semibold">Chưa có nhân viên phù hợp</h2><p className="mt-1 text-sm text-muted-foreground">Thử tìm theo tên hoặc email khác.</p></div> : <div className="overflow-hidden rounded-xl border bg-card"><div className="hidden grid-cols-[1.5fr_1.3fr_1fr_1fr_auto] gap-4 border-b bg-muted/40 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid"><span>Nhân viên</span><span>Vai trò</span><span>Tài khoản</span><span>Telegram</span><span>Thao tác</span></div><div className="divide-y">{employees.map((employee) => <article key={employee.id} className="grid gap-3 p-4 md:grid-cols-[1.5fr_1.3fr_1fr_1fr_auto] md:items-center md:gap-4"><div className="min-w-0"><p className="truncate font-semibold">{employee.name}{employee.id === currentUserId && <span className="ml-2 text-xs font-normal text-muted-foreground">(bạn)</span>}</p><p className="truncate text-sm text-muted-foreground">{employee.email}</p></div><div><span className="text-xs text-muted-foreground md:hidden">Vai trò · </span><span className="text-sm">{employee.role?.label ?? 'Chưa gán'}</span></div><div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${employee.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{employee.is_active ? 'Đang hoạt động' : 'Đã vô hiệu hóa'}</span></div><div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${employee.telegram?.linked ? 'bg-sky-100 text-sky-800' : employee.telegram?.pending ? 'bg-amber-100 text-amber-900' : 'bg-muted text-muted-foreground'}`}>{employee.telegram?.linked ? 'Đã liên kết' : employee.telegram?.pending ? 'Chờ duyệt' : 'Chưa liên kết'}</span>{employee.telegram?.linked && employee.telegram.username && <p className="mt-1 text-xs text-muted-foreground">@{employee.telegram.username}</p>}</div><div className="flex flex-wrap gap-2">{canUpdate && <><button type="button" onClick={() => { setEditing(employee); setShowCreate(false); setError(''); }} className="inline-flex min-h-9 items-center rounded-md border px-3 text-sm hover:bg-muted">Sửa</button><button type="button" disabled={employee.id === currentUserId || isPending} onClick={() => void toggleActive(employee)} className="inline-flex min-h-9 items-center rounded-md border px-3 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">{employee.is_active ? 'Vô hiệu hóa' : 'Kích hoạt'}</button></>}</div></article>)}</div></div>}
  </div>;
}
