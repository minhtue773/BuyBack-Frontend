'use client';

import React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

export interface FinancialChartData {
  date: string;
  deposit: number;
  order: number;
}

interface FinanceBarChartProps {
  data: FinancialChartData[];
  title?: string;
  description?: string;
}

// Cấu hình Chart Config theo chuẩn shadcn
const chartConfig = {
  deposit: {
    label: 'Tiền nạp vào',
    color: 'var(--chart-1)',
  },
  order: {
    label: 'Tiền chi tiêu',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig;

export const FinanceBarChart: React.FC<FinanceBarChartProps> = ({
  data,
  title = 'Biến động Nạp tiền & Chi tiêu',
  description = 'So sánh tổng tiền nạp vào và chi tiêu theo ngày',
}) => {
  // Format hiển thị rút gọn trên trục Y
  const formatYAxis = (value: number) => {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
    return value.toString();
  };

  // Format tiền tệ chuẩn VNĐ cho Tooltip
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Đặt min-h bắt buộc theo chuẩn Recharts v3 & shadcn */}
        <ChartContainer config={chartConfig} className="max-h-70 w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} tickFormatter={formatYAxis} width={40} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => (
                    <span className="font-semibold text-foreground">
                      {formatCurrency(Number(value))}
                    </span>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="deposit" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="order" fill="var(--chart-5)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
