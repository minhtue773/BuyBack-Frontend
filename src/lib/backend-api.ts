import 'server-only';

import { cookies } from 'next/headers';

export interface ApiResult<T = unknown> {
  success: boolean;
  status?: number;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
  data?: T;
  pagination?: { current_page?: number; last_page?: number; per_page?: number; total?: number };
}

const API_BASE_URL = (process.env.API_BACKEND_URL || 'http://localhost:8000/api').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 12_000;

function validationErrors(value: unknown): Record<string, string[]> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.every(([, messages]) => Array.isArray(messages) && messages.every((item) => typeof item === 'string'))) {
    return undefined;
  }
  return value as Record<string, string[]>;
}

export async function backendApi<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
  settings: { authenticated?: boolean; timeoutMs?: number; clearSessionOnUnauthorized?: boolean } = {}
): Promise<ApiResult<T>> {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const isLoginRequest = path === '/auth/login';
  const cookieStore = await cookies();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body !== undefined && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (settings.authenticated ?? !isLoginRequest) {
    const token = cookieStore.get('token')?.value;
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? AbortSignal.timeout(settings.timeoutMs ?? REQUEST_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    const payload = body && typeof body === 'object' ? body as Record<string, unknown> : {};

    if (!response.ok) {
      if (response.status === 401 && !isLoginRequest && settings.clearSessionOnUnauthorized !== false) {
        cookieStore.delete('token');
        cookieStore.delete('email_verified');
      }
      const fallback = response.status === 401
        ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
        : response.status === 403
          ? 'Bạn không có quyền thực hiện thao tác này.'
          : response.status === 422
            ? 'Dữ liệu gửi lên chưa hợp lệ.'
            : 'Yêu cầu không thành công. Vui lòng thử lại.';

      return {
        success: false,
        status: response.status,
        error: typeof payload.message === 'string' ? payload.message : fallback,
        errors: response.status === 422 ? validationErrors(payload.errors) : undefined,
      };
    }

    return {
      success: true,
      status: response.status,
      message: typeof payload.message === 'string' ? payload.message : undefined,
      data: ('data' in payload ? payload.data : body) as T | undefined,
      pagination: payload.meta && typeof payload.meta === 'object' && !Array.isArray(payload.meta)
        ? payload.meta as ApiResult['pagination']
        : undefined,
    };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return {
      success: false,
      error: timedOut
        ? 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'
        : 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.',
    };
  }
}
