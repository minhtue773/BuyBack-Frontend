import { BuybackDashboard } from './_component/BuybackDashboard';
import { getLiveBuybackCatalog } from '@/lib/buyback-data-store';
import { backendApi } from '@/lib/backend-api';
import { requirePermission } from '@/lib/current-user';
import { hasPermission } from '@/lib/auth-types';
import type { DashboardSummary } from './_component/BuybackDashboard';

export default async function Page() {
  const user = await requirePermission('dashboard.view');
  const canViewOrders = hasPermission(user, 'trade_in.view') || hasPermission(user, 'trade_in.view_all');
  const [catalog, orderSummary] = await Promise.all([
    getLiveBuybackCatalog(),
    canViewOrders
      ? backendApi<DashboardSummary>('/trade-in-orders/summary', { cache: 'no-store' }, { clearSessionOnUnauthorized: false })
      : Promise.resolve(null),
  ]);
  const summary = orderSummary?.success ? orderSummary.data ?? null : null;
  return <BuybackDashboard
    models={catalog.buybackSeed}
    summary={summary}
    summaryError={orderSummary && !orderSummary.success ? orderSummary.error ?? 'Vui lòng thử lại.' : null}
    employeeName={user.name}
    telegramStatus={user.telegram ?? null}
    canCreate={hasPermission(user, 'trade_in.create')}
    canViewOrders={canViewOrders}
    canManageEmployees={hasPermission(user, 'employee.view')}
  />;
}
