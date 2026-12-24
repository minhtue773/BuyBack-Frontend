import 'server-only';

import { buildCatalog, fallbackRawData, type BuybackRawData } from '@/lib/buyback-catalog';
import { backendApi } from '@/lib/backend-api';

type StoredSeedRow = { key: 'may' | 'thu-cu'; payload: unknown };

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ''), key };
}

async function supabaseRequest(path: string, init: RequestInit = {}) {
  const config = getSupabaseConfig();
  if (!config) throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY trên máy chủ.');
  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase trả lỗi ${response.status}: ${detail.slice(0, 300)}`);
  }
  return response;
}

export function hasSupabaseConfig() {
  return !!getSupabaseConfig();
}

export async function getBackendBuybackCatalog() {
  const [catalogResult, rulesResult] = await Promise.all([
    backendApi<BuybackRawData['may']>(
      '/pkd/catalog',
      { method: 'GET', cache: 'no-store' },
      { authenticated: false, clearSessionOnUnauthorized: false }
    ),
    backendApi<BuybackRawData['thuCu']>(
      '/pkd/trade-in-rules',
      { method: 'GET', cache: 'no-store' },
      { authenticated: false, clearSessionOnUnauthorized: false }
    ),
  ]);

  if (!catalogResult.success || !catalogResult.data) {
    throw new Error(catalogResult.error || 'Không tải được danh mục thiết bị từ Laravel.');
  }
  if (!rulesResult.success || !rulesResult.data) {
    throw new Error(rulesResult.error || 'Không tải được quy tắc thu mua từ Laravel.');
  }

  return buildCatalog({ may: catalogResult.data, thuCu: rulesResult.data });
}

export async function loadBuybackRawData(): Promise<BuybackRawData> {
  if (!hasSupabaseConfig()) return fallbackRawData;
  const response = await supabaseRequest('buyback_seed_data?select=key,payload');
  const rows = (await response.json()) as StoredSeedRow[];
  const may = rows.find((row) => row.key === 'may')?.payload;
  const thuCu = rows.find((row) => row.key === 'thu-cu')?.payload;
  if (!may || !thuCu) return fallbackRawData;
  return { may: may as BuybackRawData['may'], thuCu: thuCu as BuybackRawData['thuCu'] };
}

export async function saveBuybackRawData(data: BuybackRawData) {
  await supabaseRequest('buyback_seed_data?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([
      { key: 'may', payload: data.may, updated_at: new Date().toISOString() },
      { key: 'thu-cu', payload: data.thuCu, updated_at: new Date().toISOString() },
    ]),
  });
}

export async function getLiveBuybackCatalog() {
  try {
    return buildCatalog(await loadBuybackRawData());
  } catch (error) {
    console.error('Could not load Supabase buyback data; using bundled seed:', error);
    return buildCatalog(fallbackRawData);
  }
}
