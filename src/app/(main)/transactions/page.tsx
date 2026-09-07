import { Suspense } from 'react';
import ListSkeleton from '../../../components/common/ListSkeleton';
import { GetTransactionParams } from '@/actions/check-imei';
import TransactionContainer from './TransactionContainer';
import { StatusFilter } from './StatusFilter';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<GetTransactionParams>;
}) {
  const filters = await searchParams;

  return (
    <section className="w-full space-y-6">
      <h1 className="text-center text-2xl font-bold">Lịch sử giao dịch</h1>
      <div className="mx-auto max-w-5xl space-y-4 px-4 md:px-8">
        <StatusFilter />
        <Suspense key={JSON.stringify(filters)} fallback={<ListSkeleton />}>
          <TransactionContainer filters={filters} />
        </Suspense>
      </div>
    </section>
  );
}
