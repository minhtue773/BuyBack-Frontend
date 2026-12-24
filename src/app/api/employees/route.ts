import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ message: 'Dữ liệu nhân viên không hợp lệ.' }, { status: 422 });
  }
  const result = await backendApi('/employees', {
    method: 'POST', body: JSON.stringify(body), cache: 'no-store',
  });
  return NextResponse.json({ data: result.data, message: result.message ?? result.error, errors: result.errors }, { status: result.status ?? (result.success ? 200 : 502) });
}
