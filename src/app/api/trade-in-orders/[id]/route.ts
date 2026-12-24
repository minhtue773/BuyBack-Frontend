import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ message: 'Mã đơn không hợp lệ.' }, { status: 400 });
  const body = await request.json().catch(() => null) as { internal_note?: unknown } | null;
  if (!body || typeof body.internal_note !== 'string') {
    return NextResponse.json({ message: 'Ghi chú nội bộ không hợp lệ.' }, { status: 422 });
  }

  const result = await backendApi(`/trade-in-orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ internal_note: body.internal_note }),
    cache: 'no-store',
  });
  return NextResponse.json({ data: result.data, message: result.message, errors: result.errors }, { status: result.status ?? (result.success ? 200 : 502) });
}
