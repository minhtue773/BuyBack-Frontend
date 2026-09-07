import React from 'react';
import { ShoppingBag, CreditCard, CheckCircle2, Clock, Link } from 'lucide-react';
import formatCurrency from '@/lib/formatCurrency';
import { Button } from '@/components/ui/button';

interface StatsData {
  total: number;
  completed: number;
}

interface StatsOverviewProps {
  stats: StatsData;
  totalSpent: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats, totalSpent }) => {
  // Format số nguyên
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const statCards = [
    {
      title: 'Tổng đơn hàng',
      value: formatNumber(stats?.total),
      icon: ShoppingBag,
      description: 'Tất cả đơn đã tạo',
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Tổng chi tiêu',
      value: formatCurrency(totalSpent),
      icon: CreditCard,
      description: 'Chi tiêu thành công',
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Đơn hoàn thành',
      value: formatNumber(stats?.completed),
      icon: CheckCircle2,
      description: 'Đã có kết quả',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex flex-col items-center justify-between gap-2">
              <div className={`rounded-lg p-2.5 ${card.iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
              <div className="flex flex-col items-center justify-center gap-1">
                <h3 className="text-2xl font-bold tracking-tight">{card.value}</h3>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </div>
            </div>
          </div>
        );
      })}
      <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-all hover:shadow-md">
        <div className="flex flex-col items-center justify-between gap-2">
          <div className="rounded-lg bg-amber-500/10 p-2.5 text-amber-600 dark:text-amber-400">
            <Link className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">Pass Telegram</p>
          <div className="flex flex-col justify-center gap-1">
            <Button className="cursor-pointer rounded-sm bg-amber-600 hover:bg-amber-700">
              Làm mới
            </Button>
            <p className="text-sm text-amber-500">12786371863</p>
          </div>
        </div>
      </div>
    </div>
  );
};
