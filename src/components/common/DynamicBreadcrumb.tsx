'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

const routeNameMap: Record<string, string> = {
  '': 'Dashboard',
  'check-imei': 'Check IMEI',
  orders: 'Lịch sử đơn',
  transactions: 'Giao dịch',
  settings: 'Cài đặt',
};

export function DynamicBreadcrumb() {
  const pathname = usePathname();

  // Tách URL thành các đoạn (ví dụ: "/orders/123" -> ["orders", "123"])
  const segments = pathname.split('/').filter(Boolean);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* Item đầu tiên luôn là Trang chủ */}
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/">Dashboard</Link>} />
        </BreadcrumbItem>

        {segments.map((segment, index) => {
          // Tạo URL tích lũy cho từng cấp
          const href = `/${segments.slice(0, index + 1).join('/')}`;
          const isLast = index === segments.length - 1;

          // Lấy tên hiển thị từ Map hoặc viêt hoa chữ cái đầu nếu không có trong Map
          const title = routeNameMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

          return (
            <React.Fragment key={href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  // Cấp cuối cùng (Trang hiện tại)
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                ) : (
                  // Các cấp cha
                  <BreadcrumbLink render={<Link href={href}>{title}</Link>} />
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
