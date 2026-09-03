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

export async function checkImeiAction(data: { imei: string; serviceId: string }) {
  try {
    const res = await sanctumFetch('/mock-check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await res.json();
    console.log(result);
    return result;
  } catch (error) {
    return { success: false, message: 'Lỗi kết nối máy chủ' };
  }
}
