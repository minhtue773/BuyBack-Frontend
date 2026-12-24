import { fallbackRawData } from '@/lib/buyback-catalog';
import { loadBuybackRawData } from '@/lib/buyback-data-store';
import { BuybackDataEditor } from '@/components/buyback/BuybackDataEditor';
import { requirePermission } from '@/lib/current-user';

export const dynamic = 'force-dynamic';

export default async function BuybackDataPage() {
  await requirePermission('settings.manage');
  let data = fallbackRawData;
  let loadError = '';
  try {
    data = await loadBuybackRawData();
  } catch (error) {
    loadError = error instanceof Error ? error.message : 'Không đọc được dữ liệu Supabase.';
  }

  return <BuybackDataEditor initialData={data} loadError={loadError} />;
}
