import { getBackendBuybackCatalog } from '@/lib/buyback-data-store';
import BuybackForm from './BuybackForm';
import { requirePermission } from '@/lib/current-user';

export default async function BuybackPage() {
  const user = await requirePermission('trade_in.create');
  let buybackSeed: Awaited<ReturnType<typeof getBackendBuybackCatalog>>['buybackSeed'] = [];
  let catalogError: string | undefined;
  try {
    ({ buybackSeed } = await getBackendBuybackCatalog());
  } catch (error) {
    catalogError = error instanceof Error ? error.message : 'Không tải được dữ liệu từ Laravel.';
  }
  return <BuybackForm models={buybackSeed} employeeName={user.name} catalogError={catalogError} />;
}
