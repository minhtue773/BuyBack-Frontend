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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: 'Không đọc được dữ liệu tạo phiếu.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_BASE_URL}/trade-in-orders`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: 'no-store',
      signal: AbortSignal.timeout(45_000),
    });
    const body: unknown = await response.json().catch(() => null);
    if (response.status === 401) {
      cookieStore.delete('token');
      cookieStore.delete('email_verified');
    }
    return NextResponse.json(body ?? { message: 'Laravel trả về phản hồi không hợp lệ.' }, {
      status: response.status,
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return NextResponse.json(
      { message: timedOut ? 'Tạo phiếu mất quá nhiều thời gian. Vui lòng thử lại.' : 'Không kết nối được Laravel API.' },
      { status: timedOut ? 504 : 502 }
    );
  }
}
