import { cookies } from 'next/headers';

const LARAVEL_API_URL = process.env.API_BACKEND_URL || 'http://localhost:8000/api';

export async function sanctumFetch(endpoint: string, options: RequestInit = {}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  console.log(token);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Nếu có Bearer token thì tự động đính kèm
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${LARAVEL_API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
}
