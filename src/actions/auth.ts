'use server';

import { cookies } from 'next/headers';

const API_URL = process.env.API_BACKEND_URL || 'http://localhost:8000/api';

// 1. CHUẨN HÓA TYPE KHÓA DỮ LIỆU TRẢ VỀ CHO CLIENT
export interface ActionResult<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>; // Cho lỗi 422 Validation
  data?: T;
}

// Helper xử lý fetch API dùng chung
async function fetchServerApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ActionResult<T>> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const responseData = await res.json().catch(() => null);

    // Xử lý lỗi từ Laravel
    if (!res.ok) {
      // TH 1: Lỗi Validation 422
      if (res.status === 422) {
        return {
          success: false,
          error: responseData?.message || 'Dữ liệu nhập vào không hợp lệ',
          errors: responseData?.errors,
        };
      }

      // TH 2: Lỗi 401 Unauthenticated (Hết hạn token) -> Tự động xoá cookie
      if (res.status === 401 && endpoint !== '/auth/login') {
        cookieStore.delete('token');
      }

      // TH 3: Lỗi nghiệp vụ khác (400, 401, 429...)
      return {
        success: false,
        error: responseData?.message || responseData?.error || 'Đã có lỗi xảy ra',
      };
    }

    // Trả về kết quả thành công từ trait ApiResponse
    return {
      success: true,
      message: responseData?.message,
      data: responseData?.data as T,
    };
  } catch (error) {
    console.error(`[API Error] ${endpoint}:`, error);
    return {
      success: false,
      error: 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau!',
    };
  }
}

// 2. CÁC ACTIONS CHI TIẾT TƯƠNG ỨNG VỚI AUTH CONTROLLER

/**
 * 1. Đăng ký tài khoản (POST /api/auth/register)
 */
export async function registerAction(payload: Record<string, any>): Promise<ActionResult> {
  const result = await fetchServerApi<any>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  // Tự động lưu Token nếu đăng ký thành công
  if (result.success && result.data?.access_token) {
    const cookieStore = await cookies();

    // 1. Lưu token
    cookieStore.set('token', result.data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    // 2. Lưu trạng thái email_verified
    cookieStore.set('email_verified', String(result.data.email_verified), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }

  return result;
}

/**
 * 2. Đăng nhập (POST /api/auth/login)
 */
export async function loginAction(payload: Record<string, any>): Promise<ActionResult> {
  const result = await fetchServerApi<any>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  // Lưu token vào Cookie
  if (result.success && result.data?.access_token) {
    const cookieStore = await cookies();

    // 1. Lưu token
    cookieStore.set('token', result.data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    // 2. Lưu trạng thái email_verified
    cookieStore.set('email_verified', String(result.data.email_verified), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }
  return result;
}

/**
 * 3. Đăng xuất (POST /api/auth/logout)
 */
export async function logoutAction(): Promise<ActionResult> {
  const result = await fetchServerApi('/auth/logout', {
    method: 'POST',
  });

  // Luôn luôn xóa token ở Cookie phía Next.js kể cả backend có lỗi
  const cookieStore = await cookies();
  cookieStore.delete('token');

  return result;
}

/**
 * 4. Yêu cầu gửi mail Quên Mật Khẩu (POST /api/auth/password/forgot)
 */
export async function forgotPasswordAction(payload: { email: string }): Promise<ActionResult> {
  return fetchServerApi('/auth/password/forgot', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * 5. Đặt lại Mật Khẩu (POST /api/auth/password/reset)
 */
export async function resetPasswordAction(payload: Record<string, any>): Promise<ActionResult> {
  return fetchServerApi('/auth/password/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * 6. Gửi lại mã OTP xác thực Email (POST /api/auth/email/resend-otp)
 */
export async function resendOtpAction(): Promise<ActionResult> {
  return fetchServerApi('/auth/email/resend-otp', {
    method: 'POST',
  });
}

/**
 * 7. Xác thực mã OTP (POST /api/auth/email/verify-otp)
 */
export async function verifyOtpAction(payload: { otp: string }): Promise<ActionResult> {
  const result = await fetchServerApi('/auth/email/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  console.log(result);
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
export async function getMeAction(): Promise<any | null> {
  const result = await fetchServerApi<{ user: any }>('/auth/me', {
    method: 'GET',
    cache: 'no-store', // Không lưu cache để luôn lấy thông tin mới nhất
  });

  if (!result.success || !result.data) {
    return null;
  }

  return result.data.user;
}
