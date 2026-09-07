import { getListTransactions, GetTransactionParams } from '@/actions/check-imei';
import ListData from './ListData';
import { AppPagination } from '@/components/common/AppPagination';

export default async function TransactionContainer({ filters }: { filters: GetTransactionParams }) {
  const transactionsResponse = await getListTransactions(filters);
  return (
    <>
      <ListData transactions={transactionsResponse.data || []} />
      <AppPagination
        pagination={{
          currentPage: transactionsResponse.meta?.current_page || 1,
          totalPages: transactionsResponse.meta?.last_page || 1,
        }}
      />
    </>
  );
}
