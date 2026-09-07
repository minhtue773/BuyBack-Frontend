import { Badge } from '@/components/ui/badge';
import { OrderDetailModal } from './OrderDetailModal';
import formatCurrency from '@/lib/formatCurrency';
import { PackageOpen } from 'lucide-react';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';

export interface Order {
  id: number | string;
  imei: string;
  service_name: string;
  price: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  result_json?: Record<string, any>;
  result_html?: string;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Chờ xử lý',
    className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  completed: {
    label: 'Hoàn thành',
    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  failed: {
    label: 'Thất bại',
    className: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  refunded: {
    label: 'Đã hoàn tiền',
    className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
};

export default function ListData({ orders }: { orders: Order[] }) {
  if (!orders || orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <PackageOpen className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-foreground">Không có dữ liệu</h3>
        <p className="mt-1 text-xs text-muted-foreground">Chưa có đơn hàng nào được ghi nhận.</p>
      </div>
    );
  }
  return (
    <ItemGroup className="w-full gap-0 rounded-xl border border-border p-2">
      {orders.map((item, index) => {
        const statusInfo = STATUS_CONFIG[item.status] || {
          label: 'Chưa rõ',
          className: '',
        };
        return (
          <div key={item.id}>
            <Item>
              <ItemContent>
                <ItemTitle className="text-red-500">IMEI/SN: {item.imei}</ItemTitle>
                <ItemDescription>
                  <span className="flex flex-col gap-2 text-xs">
                    <span className="font-semibold">{item.service_name}</span>
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-amber-500">
                        {formatCurrency(item.price)}
                      </span>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </span>
                  </span>
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <OrderDetailModal order={item} />
              </ItemActions>
            </Item>
            {index < orders.length - 1 && <ItemSeparator />}
          </div>
        );
      })}
    </ItemGroup>
  );
}
