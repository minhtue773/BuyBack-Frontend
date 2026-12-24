'use server';

import { cookies } from 'next/headers';
import { backendApi, type ApiResult } from '@/lib/backend-api';
import { getCurrentUser } from '@/lib/current-user';
import type { AuthenticatedUser } from '@/lib/auth-types';

// 1. CHUẨN HÓA TYPE KHÓA DỮ LIỆU TRẢ VỀ CHO CLIENT
export type ActionResult<T = unknown> = ApiResult<T>;

type AuthResponse = { access_token?: string; user?: AuthenticatedUser };

async function storeAuthCookies(data: AuthResponse): Promise<void> {
  if (!data.access_token) return;
  const cookieStore = await cookies();
  const commonOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
  cookieStore.set('token', data.access_token, commonOptions);
}

function withoutAccessToken(result: ActionResult<AuthResponse>): ActionResult<{ user?: AuthenticatedUser }> {
  if (!result.success || !result.data) return result;
  return { ...result, data: { user: result.data.user } };
}

// 2. CÁC ACTIONS CHI TIẾT TƯƠNG ỨNG VỚI AUTH CONTROLLER

/**
 * 1. Đăng ký tài khoản (POST /api/auth/register)
 */
export async function registerAction(payload: Record<string, unknown>): Promise<ActionResult> {
  const result = await backendApi<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (result.success && result.data) await storeAuthCookies(result.data);
  return withoutAccessToken(result);
}

/**
 * 2. Đăng nhập (POST /api/auth/login)
 */
export async function loginAction(
  payload: Record<string, unknown>
): Promise<ActionResult<{ user?: AuthenticatedUser }>> {
  const result = await backendApi<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (result.success && result.data) await storeAuthCookies(result.data);
  return withoutAccessToken(result);
}

/**
 * 3. Đăng xuất (POST /api/auth/logout)
 */
export async function logoutAction(): Promise<ActionResult> {
  const result = await backendApi('/auth/logout', {
    method: 'POST',
  });

  // Luôn luôn xóa token ở Cookie phía Next.js kể cả backend có lỗi
  const cookieStore = await cookies();
  cookieStore.delete('token');
  cookieStore.delete('email_verified');

  return result;
}

/**
 * 4. Yêu cầu gửi mail Quên Mật Khẩu (POST /api/auth/password/forgot)
 */
export async function forgotPasswordAction(payload: { email: string }): Promise<ActionResult> {
  return backendApi('/auth/password/forgot', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * 5. Đặt lại Mật Khẩu (POST /api/auth/password/reset)
 */
export async function resetPasswordAction(payload: Record<string, unknown>): Promise<ActionResult> {
  return backendApi('/auth/password/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * 6. Gửi lại mã OTP xác thực Email (POST /api/auth/email/resend-otp)
 */
export async function resendOtpAction(): Promise<ActionResult> {
  return backendApi('/auth/email/resend-otp', {
    method: 'POST',
  });
}

/**
 * 7. Xác thực mã OTP (POST /api/auth/email/verify-otp)
 */
export async function verifyOtpAction(payload: { otp: string }): Promise<ActionResult> {
  const result = await backendApi('/auth/email/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (result.success) {
    const cookieStore = await cookies();
    // Đổi trạng thái email_verified thành true
    cookieStore.set('email_verified', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }

  return result;
}

/**
 * 8. Lấy thông tin User hiện tại (GET /api/auth/me)
 */
export async function getMeAction(): Promise<AuthenticatedUser | null> {
  return getCurrentUser();
}
