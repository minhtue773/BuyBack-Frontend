'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { type Order } from './ListData';
import { Eye } from 'lucide-react';

interface OrderDetailModalProps {
  order: Order;
}

export function OrderDetailModal({ order }: OrderDetailModalProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline" className="cursor-pointer text-amber-500">
            <Eye />
          </Button>
        }
      />

      <DialogContent className="max-w-3xl! overflow-hidden">
        <DialogHeader>
          <DialogTitle>Chi tiết đơn hàng </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2 text-sm">
          {/* Thông tin chung */}
          <div className="flex flex-col gap-2">
            <div>
              <span className="text-xs text-muted-foreground">IMEI/SN:</span>
              <p className="font-mono font-medium">{order.imei}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Dịch vụ:</span>
              <p className="font-medium">{order.service_name}</p>
            </div>
          </div>

          {/* Kết quả Chi tiết từ JSON */}
          {order.result_json && (
            <div className="space-y-2">
              <span className="font-medium text-muted-foreground">Kết quả chi tiết:</span>
              <div className="max-h-60 overflow-auto rounded-lg border bg-background text-sm">
                <div className="divide-y divide-border">
                  {Object.entries(order.result_json!).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-3 text-sm">
                      <span className="font-medium text-muted-foreground">{key}:</span>
                      <div>{String(value)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {/* {order.result_html && (
            <div className="space-y-2" dangerouslySetInnerHTML={{ __html: order.result_html }} />
          )} */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
