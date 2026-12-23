import { BuybackDashboard } from './_component/BuybackDashboard';
import { getLiveBuybackCatalog } from '@/lib/buyback-data-store';

export default async function Page() {
  const { buybackSeed } = await getLiveBuybackCatalog();
  return <BuybackDashboard models={buybackSeed} />;
}
