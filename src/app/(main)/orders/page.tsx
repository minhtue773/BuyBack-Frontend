import { Suspense } from 'react';
import InputSearch from '@/components/common/InputSearch';
import { StatusFilter } from '@/app/(main)/orders/StatusFilter';
import { GetOrdersParams } from '@/actions/check-imei';
import OrdersContainer from './OrdersContainer';
import ListSkeleton from '@/components/common/ListSkeleton';

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<GetOrdersParams>;
}) {
  const filters = await searchParams;

  return (
    <section className="w-full space-y-6">
      <h1 className="text-center text-2xl font-bold">Lịch sử đơn hàng</h1>
      <div className="mx-auto max-w-5xl space-y-4 px-4 md:px-8">
        <div className="flex items-center justify-between">
          <InputSearch />
          <StatusFilter />
        </div>
        <Suspense key={JSON.stringify(filters)} fallback={<ListSkeleton />}>
          <OrdersContainer filters={filters} />
        </Suspense>
      </div>
    </section>
  );
}
