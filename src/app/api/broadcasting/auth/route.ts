import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const API_BASE_URL = (process.env.API_BACKEND_URL || 'http://localhost:8000/api').replace(/\/+$/, '');

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Phiên đăng nhập đã hết hạn.' }, { status: 401 });
  }

  const contentType = request.headers.get('content-type') || 'application/x-www-form-urlencoded';

  try {
    const response = await fetch(`${API_BASE_URL}/broadcasting/auth`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': contentType,
      },
      body: await request.text(),
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    });

    if (response.status === 401) {
      cookieStore.delete('token');
      cookieStore.delete('email_verified');
    }

    return new NextResponse(await response.arrayBuffer(), {
      status: response.status,
      headers: { 'Content-Type': response.headers.get('content-type') || 'application/json' },
    });
  } catch {
    return NextResponse.json({ message: 'Không kết nối được máy chủ realtime.' }, { status: 502 });
  }
}
