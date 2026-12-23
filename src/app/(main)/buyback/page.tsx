import { buybackSeed } from '@/lib/buyback-catalog';
import BuybackForm from './BuybackForm';

export default function BuybackPage() {
  return <BuybackForm models={buybackSeed} />;
}
