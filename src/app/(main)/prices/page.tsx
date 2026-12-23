import { priceCatalog } from '@/lib/buyback-catalog';
import { TradeInPricePage } from '@/components/buyback/TradeInPricePage';

export default function PricesPage() {
  return <TradeInPricePage items={priceCatalog} />;
}
