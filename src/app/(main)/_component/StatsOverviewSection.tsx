import { getFinanceChart } from '@/actions/check-imei';
import { FinanceBarChart } from './FinanceBarChart';

export default async function StatsOverviewSection() {
  const financeChart = await getFinanceChart();
  return <FinanceBarChart data={financeChart?.data} />;
}
