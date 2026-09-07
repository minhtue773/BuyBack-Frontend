import { getDashboard } from '@/actions/check-imei';
import { StatsOverview } from './StatsOverview';

export default async function FinanceChartSection() {
  const dashboard = await getDashboard();
  return <StatsOverview stats={dashboard?.data?.stats} totalSpent={dashboard?.data?.total_spent} />;
}
