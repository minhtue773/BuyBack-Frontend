import { getLiveBuybackCatalog } from '@/lib/buyback-data-store';
import { TradeInPricePage } from '@/components/buyback/TradeInPricePage';

export default async function PricesPage() {
  const { priceCatalog } = await getLiveBuybackCatalog();
  return <TradeInPricePage items={priceCatalog} />;
}
