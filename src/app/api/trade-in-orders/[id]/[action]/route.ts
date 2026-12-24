import { NextResponse } from 'next/server';
import { backendApi } from '@/lib/backend-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const actions = {
  'quote-customer': { method: 'POST', endpoint: 'quote-customer' },
  'customer-response': { method: 'PUT', endpoint: 'customer-response' },
  cancel: { method: 'POST', endpoint: 'cancel' },
  complete: { method: 'POST', endpoint: 'complete' },
} as const;

export async function POST(request: Request, context: { params: Promise<{ id: string; action: string }> }) {
  return proxyAction(request, context, 'POST');
}

export async function PUT(request: Request, context: { params: Promise<{ id: string; action: string }> }) {
  return proxyAction(request, context, 'PUT');
}

async function proxyAction(request: Request, context: { params: Promise<{ id: string; action: string }> }, method: 'POST' | 'PUT') {
  const { id, action } = await context.params;
  const config = actions[action as keyof typeof actions];
  if (!/^\d+$/.test(id) || !config || config.method !== method) {
    return NextResponse.json({ message: 'Thao tác không hợp lệ.' }, { status: 404 });
  }

  let body: unknown = undefined;
  if (method === 'PUT' || action === 'cancel' || action === 'complete') {
    body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ message: 'Dữ liệu thao tác không hợp lệ.' }, { status: 422 });
    }
  }

  const result = await backendApi(`/trade-in-orders/${id}/${config.endpoint}`, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: 'no-store',
  });
  return NextResponse.json({ data: result.data, message: result.message ?? result.error, errors: result.errors }, { status: result.status ?? (result.success ? 200 : 502) });
}
