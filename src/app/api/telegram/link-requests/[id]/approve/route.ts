import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ message: 'Mã yêu cầu không hợp lệ.' }, { status: 400 });
  const result = await backendApi(`/telegram/link-requests/${id}/approve`, { method: 'POST', cache: 'no-store' });
  return NextResponse.json({ data: result.data, message: result.message ?? result.error, errors: result.errors }, {
    status: result.status ?? (result.success ? 200 : 502),
  });
}
