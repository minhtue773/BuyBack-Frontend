'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { checkImeiAction } from '@/actions/check-imei';
import { toast } from '../ui/toast';

const imeiSchema = z.object({
  imei: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập IMEI hoặc Serial Number')
    .refine((val) => /^[a-zA-Z0-9]+$/.test(val), 'IMEI/Serial chỉ bao gồm chữ cái và chữ số')
    .refine((val) => val.length >= 8 && val.length <= 18, 'Độ dài IMEI/Serial không hợp lệ'),
});

type ImeiFormData = z.infer<typeof imeiSchema>;

interface ImeiResultData {
  status: string;
  service_name: string;
  price: string;
  balance: string;
  result: string;
  parsed?: Record<string, string>;
}

interface ImeiSearchFormProps {
  selectedServiceID: number | string;
}

export function ImeiSearchForm({ selectedServiceID }: ImeiSearchFormProps) {
  const [resultData, setResultData] = useState<ImeiResultData | null>(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ImeiFormData>({
    resolver: zodResolver(imeiSchema),
    defaultValues: { imei: '7613287617836' },
  });

  const onSubmit = async (data: ImeiFormData) => {
    const payload = {
      imei: data.imei,
      serviceId: selectedServiceID.toString(),
    };

    const res = await checkImeiAction(payload);
    if (!res.success) {
      toast.add({
        type: 'error',
        description: res.error || 'Lỗi khi check imei',
        timeout: 2000,
      });
      return;
    }
    setResultData(res);
    setIsOpenModal(true);
  };

  return (
    <div className="w-full max-w-md space-y-1.5">
      <form onSubmit={handleSubmit(onSubmit)}>
        <InputGroup
          className={`overflow-hidden shadow-xs transition-colors focus-within:ring-2 ${
            errors.imei
              ? 'border-destructive focus-within:ring-destructive'
              : 'focus-within:ring-primary'
          }`}
        >
          <InputGroupInput
            {...register('imei')}
            type="text"
            placeholder="Nhập IMEI/Serial No"
            className="border-none pl-3 text-base focus-visible:ring-0"
            disabled={isSubmitting}
          />
          <InputGroupButton
            type="submit"
            variant="default"
            disabled={isSubmitting}
            className="h-9 cursor-pointer rounded-e-md bg-primary px-3 hover:bg-primary/90 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Kiểm tra'}
          </InputGroupButton>
        </InputGroup>
      </form>

      {errors.imei && (
        <p className="px-1 text-xs font-medium text-destructive">{errors.imei.message}</p>
      )}

      {/* Modal Hiển thị Kết quả */}
      <Dialog open={isOpenModal} onOpenChange={setIsOpenModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              <span>{resultData?.service_name}</span>
            </DialogTitle>
          </DialogHeader>

          {resultData && (
            <div className="space-y-4 pt-2">
              {/* Render danh sách Parsed Key-Value */}
              {resultData.parsed ? (
                <div className="overflow-hidden rounded-lg border bg-card text-sm">
                  <div className="divide-y divide-border">
                    {Object.entries(resultData.parsed).map(([key, value]) => (
                      <div key={key} className="flex justify-between p-3">
                        <span className="font-medium text-muted-foreground">{key}:</span>
                        <span
                          className={`font-semibold ${
                            value === 'OFF' || value === 'Unlocked'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : value === 'ON' || value === 'Locked'
                                ? 'text-red-500'
                                : 'text-foreground'
                          }`}
                        >
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Fallback render HTML thô nếu không có object parsed */
                <div
                  className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground [&_b]:font-semibold"
                  dangerouslySetInnerHTML={{ __html: resultData.result }}
                />
              )}

              {/* Thông tin Chi phí & Số dư */}
              <div className="flex justify-between rounded-md bg-muted/50 p-2.5 text-xs text-muted-foreground">
                <span>
                  Phí tra cứu: <strong className="text-foreground">${resultData.price}</strong>
                </span>
                <span>
                  Số dư tài khoản:{' '}
                  <strong className="text-foreground">${resultData.balance}</strong>
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
