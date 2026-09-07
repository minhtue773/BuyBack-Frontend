'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const TYPE_OPTIONS = [
  { label: 'Tất cả loại', value: 'all' },
  { label: 'Nạp tiền', value: 'deposit' },
  { label: 'Đơn hàng', value: 'order' },
  { label: 'Hoàn tiền', value: 'refund' },
];

export function StatusFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [_, startTransition] = useTransition();

  const currentStatus = searchParams.get('type') || 'all';

  const handleStatusChange = (value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set('type', value);
    } else {
      params.delete('type');
    }
    params.delete('page');
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <Select items={TYPE_OPTIONS} value={currentStatus} onValueChange={handleStatusChange}>
      <SelectTrigger className="w-full max-w-45">
        <SelectValue placeholder="Trạng thái" />
      </SelectTrigger>
      <SelectContent>
        {TYPE_OPTIONS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
