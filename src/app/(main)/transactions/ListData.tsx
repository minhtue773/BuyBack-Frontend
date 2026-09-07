import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';
import formatCurrency from '@/lib/formatCurrency';
import { PackageOpen } from 'lucide-react';

export interface Transaction {
  id: number | string;
  user: {
    id: string | number;
    name: string;
    email: string;
  };
  amount: number;
  type: 'deposit' | 'order' | 'refund';
  balance_before: number;
  balance_after: number;
  description: string;
  created_at: string;
}

const TYPE_CONFIG: Record<string, { label: string; className: string }> = {
  deposit: {
    label: 'Nạp tiền',
    className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  order: {
    label: 'Đơn hàng',
    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  refund: {
    label: 'Hoàn tiền',
    className: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
};

export default function ListData({ transactions }: { transactions: Transaction[] }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <PackageOpen className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-foreground">Không có dữ liệu</h3>
        <p className="mt-1 text-xs text-muted-foreground">Chưa có giao dịch nào được ghi nhận.</p>
      </div>
    );
  }
  return (
    <ItemGroup className="w-full gap-0 rounded-xl border border-border p-2">
      {transactions?.map((item, index) => {
        const typeInfo = TYPE_CONFIG[item.type] || {
          label: 'Chưa rõ',
          className: '',
        };
        return (
          <div key={item.id}>
            <Item>
              <ItemContent>
                <ItemTitle className="text-red-500">{formatCurrency(item.amount)}</ItemTitle>
                <ItemDescription>
                  <span className="flex flex-col gap-1 text-xs">
                    <span className="line-clamp-1 block text-muted-foreground">
                      {item.description}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span>Số dư:</span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(item.balance_before)}
                      </span>
                      <span className="font-bold text-amber-500">➔</span>
                      <span className="font-semibold text-amber-500">
                        {formatCurrency(item.balance_after)}
                      </span>
                    </span>
                  </span>
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge className={typeInfo.className}>{typeInfo.label}</Badge>
              </ItemActions>
            </Item>
            {index < transactions.length - 1 && <ItemSeparator />}
          </div>
        );
      })}
    </ItemGroup>
  );
}
