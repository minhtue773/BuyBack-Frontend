import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ message: 'Mã nhân viên không hợp lệ.' }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ message: 'Dữ liệu cập nhật không hợp lệ.' }, { status: 422 });
  }
  const result = await backendApi(`/employees/${id}`, {
    method: 'PATCH', body: JSON.stringify(body), cache: 'no-store',
  });
  return NextResponse.json({ data: result.data, message: result.message ?? result.error, errors: result.errors }, { status: result.status ?? (result.success ? 200 : 502) });
}
