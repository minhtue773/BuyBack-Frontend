import Link from 'next/link';
import { redirect } from 'next/navigation';
import { backendApi } from '@/lib/backend-api';
import { requirePermission } from '@/lib/current-user';
import { EmployeeManager, type Employee, type EmployeeRole } from './EmployeeManager';

type EmployeeIndex = {
  employees: Employee[];
  roles: EmployeeRole[];
  pagination: { current_page: number; last_page: number; total: number };
};
type TelegramLinkRequest = {
  id: number;
  telegram_user_id: string;
  username: string | null;
  created_at: string;
  user: { id: number; name: string; email: string; is_active: boolean } | null;
};
type Query = Record<string, string | string[] | undefined>;
const scalar = (value: string | string[] | undefined) => typeof value === 'string' ? value : '';

export default async function EmployeesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requirePermission('employee.view');
  const query = await searchParams;
  const search = scalar(query.search).trim();
  const page = Math.max(1, Number(scalar(query.page)) || 1);
  const params = new URLSearchParams({ page: String(page), per_page: '20' });
  if (search) params.set('search', search);
  const [result, linkRequestsResult] = await Promise.all([
    backendApi<EmployeeIndex>(`/employees?${params.toString()}`, { cache: 'no-store' }, { clearSessionOnUnauthorized: false }),
    user.permissions.includes('employee.view')
      ? backendApi<TelegramLinkRequest[]>('/telegram/link-requests', { cache: 'no-store' }, { clearSessionOnUnauthorized: false })
      : Promise.resolve(null),
  ]);
  if (result.status === 401) redirect('/login?session=expired');
  const data = result.data;
  const lastPage = data?.pagination.last_page ?? 1;
  const previousParams = new URLSearchParams(params);
  previousParams.set('page', String(Math.max(1, page - 1)));
  const nextParams = new URLSearchParams(params);
  nextParams.set('page', String(Math.min(lastPage, page + 1)));

  return <section className="mx-auto max-w-6xl space-y-5">
    <header><p className="text-sm font-medium text-primary">Quản trị hệ thống</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Quản lý nhân viên</h1><p className="mt-1 text-sm text-muted-foreground">Tài khoản, vai trò và trạng thái liên kết Telegram.</p></header>
    <form action="/employees" className="flex flex-wrap gap-2 rounded-xl border bg-card p-4"><label className="sr-only" htmlFor="employee-search">Tìm theo tên hoặc email</label><input id="employee-search" name="search" defaultValue={search} placeholder="Tìm theo tên hoặc email" className="h-10 min-w-56 flex-1 rounded-md border bg-background px-3 text-sm" /><button className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Tìm</button><Link href="/employees" className="inline-flex h-10 items-center rounded-md border px-4 text-sm hover:bg-muted">Xóa lọc</Link></form>
    {result.success && data ? <EmployeeManager employees={data.employees} roles={data.roles} linkRequests={linkRequestsResult?.success ? linkRequestsResult.data ?? [] : []} linkRequestError={linkRequestsResult && !linkRequestsResult.success ? linkRequestsResult.error ?? 'Không tải được yêu cầu liên kết.' : null} currentUserId={user.id} canCreate={user.permissions.includes('employee.create')} canUpdate={user.permissions.includes('employee.update')} /> : <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-5"><p className="font-semibold text-destructive">Không tải được danh sách nhân viên</p><p className="mt-1 text-sm text-muted-foreground">{result.error ?? 'Vui lòng thử lại.'}</p></div>}
    {result.success && data && data.employees.length > 0 && <nav aria-label="Phân trang nhân viên" className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{data.pagination.total} nhân viên · Trang {data.pagination.current_page} / {lastPage}</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`inline-flex h-10 items-center rounded-md border px-4 ${page <= 1 ? 'pointer-events-none opacity-50' : 'hover:bg-muted'}`} href={`/employees?${previousParams.toString()}`}>Trước</Link><Link aria-disabled={page >= lastPage} className={`inline-flex h-10 items-center rounded-md border px-4 ${page >= lastPage ? 'pointer-events-none opacity-50' : 'hover:bg-muted'}`} href={`/employees?${nextParams.toString()}`}>Sau</Link></div></nav>}
    {!result.success && <Link href="/employees" className="text-sm font-medium underline">Tải lại trang</Link>}
  </section>;
}
