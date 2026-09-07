import { getListOrders, GetOrdersParams } from '@/actions/check-imei';
import ListData from './ListData';
import { AppPagination } from '@/components/common/AppPagination';

export default async function OrdersContainer({ filters }: { filters: GetOrdersParams }) {
  const ordersResponse = await getListOrders(filters);
  return (
    <>
      <ListData orders={ordersResponse.data || []} />
      <AppPagination
        pagination={{
          currentPage: ordersResponse.meta?.current_page || 1,
          totalPages: ordersResponse.meta?.last_page || 1,
        }}
      />
    </>
  );
}
