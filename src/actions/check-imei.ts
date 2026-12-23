'use server';

import { sanctumFetch } from '@/lib/sanctum-client';

export async function getListServices() {
  try {
    const res = await sanctumFetch('/services', {
      method: 'GET',
    });
    const result = await res.json();
    return result;
  } catch (error) {
    return { success: false, message: 'Lỗi kết nối máy chủ' };
  }
}

export async function checkImeiAction(data: { imei: string; service_id: string }) {
  try {
    const res = await sanctumFetch('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await res.json();
    return result;
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Lỗi kết nối máy chủ' };
  }
}
