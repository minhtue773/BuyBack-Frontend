import { getLiveBuybackCatalog } from '@/lib/buyback-data-store';
import BuybackForm from './BuybackForm';

export default async function BuybackPage() {
  const { buybackSeed } = await getLiveBuybackCatalog();
  return <BuybackForm models={buybackSeed} />;
}
