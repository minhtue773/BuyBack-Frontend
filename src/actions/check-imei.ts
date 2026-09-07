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

export interface GetOrdersParams {
  search?: string;
  status?: string;
  page?: string;
}
export async function getListOrders(filters: GetOrdersParams) {
  try {
    const params = new URLSearchParams();

    if (filters.search?.trim()) params.set('filter[search]', filters.search.trim());
    if (filters.status?.trim()) params.set('filter[status]', filters.status.trim());
    if (filters.page) params.set('page', filters.page);

    const queryString = params.toString();
    const endpoint = `/orders${queryString ? `?${queryString}` : ''}`;

    const res = await sanctumFetch(endpoint, {
      method: 'GET',
    });

    if (!res.ok) throw new Error('Failed to fetch orders');

    return await res.json();
  } catch (error) {
    return { data: [], meta: { total: 0, current_page: 1, last_page: 1 } };
  }
}

export interface GetTransactionParams {
  type?: string;
  page?: string;
}

export async function getListTransactions(filters: GetTransactionParams) {
  try {
    const params = new URLSearchParams();

    if (filters.type?.trim()) params.set('filter[type]', filters.type.trim());
    if (filters.page) params.set('page', filters.page);

    const queryString = params.toString();
    const endpoint = `/transactions${queryString ? `?${queryString}` : ''}`;

    const res = await sanctumFetch(endpoint, {
      method: 'GET',
    });

    if (!res.ok) throw new Error('Failed to fetch transactions');
    return await res.json();
  } catch (error) {
    return { data: [], meta: { total: 0, current_page: 1, last_page: 1 } };
  }
}

export async function getDashboard() {
  try {
    const res = await sanctumFetch('/dashboard', {
      method: 'GET',
    });

    if (!res.ok) throw new Error('Failed to fetch transactions');
    return await res.json();
  } catch (error) {
    return { data: [], meta: { total: 0, current_page: 1, last_page: 1 } };
  }
}

export async function getFinanceChart() {
  try {
    const res = await sanctumFetch('/dashboard/financeChart', {
      method: 'GET',
    });

    if (!res.ok) throw new Error('Failed to fetch transactions');
    return await res.json();
  } catch (error) {
    return { data: [], meta: { total: 0, current_page: 1, last_page: 1 } };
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
