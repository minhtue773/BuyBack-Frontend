import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { telegram_user_id?: unknown; username?: unknown } | null;
  if (!body || typeof body.telegram_user_id !== 'string') {
    return NextResponse.json({ message: 'Nhập Telegram user ID dạng số.' }, { status: 422 });
  }

  const result = await backendApi('/telegram/link-requests', {
    method: 'POST',
    body: JSON.stringify({
      telegram_user_id: body.telegram_user_id.trim(),
      username: typeof body.username === 'string' ? body.username.trim().replace(/^@/, '') || null : null,
    }),
    cache: 'no-store',
  });

  return NextResponse.json({ data: result.data, message: result.message ?? result.error, errors: result.errors }, {
    status: result.status ?? (result.success ? 202 : 502),
  });
}
