import { getLiveBuybackCatalog } from '@/lib/buyback-data-store';
import { TradeInPricePage } from '@/components/buyback/TradeInPricePage';
import { getCurrentUser } from '@/lib/current-user';
import { redirect } from 'next/navigation';
import { firstAuthorizedPath, hasPermission } from '@/lib/auth-types';

export default async function PricesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?session=expired');
  if (!hasPermission(user, 'trade_in.view') && !hasPermission(user, 'trade_in.create')) {
    redirect(firstAuthorizedPath(user) ?? '/login?forbidden=1');
  }
  const { priceCatalog } = await getLiveBuybackCatalog();
  return <TradeInPricePage items={priceCatalog} />;
}
