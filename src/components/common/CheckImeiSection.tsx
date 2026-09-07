'use client';

import { useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Label } from '@/components/ui/label';
import { InputGroup, InputGroupInput, InputGroupButton } from '@/components/ui/input-group';
import { Camera, Loader2, Lock, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ZxingImeiService } from '@/lib/zxingImeiService';
import { toast } from '../ui/toast';
import formatCurrency from '@/lib/formatCurrency';
import { checkImeiAction } from '@/actions/check-imei';

interface CheckImeiSectionProps {
  services: {
    success: boolean;
    data: {
      id: number;
      name: string;
      selling_price: number;
      is_active: boolean;
      description?: string;
    }[];
    message?: string;
  };
}

export default function CheckImeiSection({ services }: CheckImeiSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [resultData, setResultData] = useState<any>();

  const imeiFormSchema = z.object({
    imei: z
      .string()
      .min(1, 'Vui lòng nhập số IMEI/Serial Number')
      .max(15, 'Vui lòng nhập đúng imei/sn'),
    service_id: z.string().min(1, 'Vui lòng chọn dịch vụ'),
  });

  type FormInputs = z.infer<typeof imeiFormSchema>;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormInputs>({
    resolver: zodResolver(imeiFormSchema),
    defaultValues: {
      service_id: '',
      imei: '',
    },
  });

  const handleImageScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanning(true);

    try {
      const imei = await ZxingImeiService.scanFromImageFile(file);
      if (imei) {
        console.log('IMEI quét được từ ảnh:', imei);
        setValue('imei', imei);
      } else {
        toast.add({
          type: 'error',
          description: 'Không tìm thấy IMEI hợp lệ trong ảnh.',
        });
      }
    } catch (error: any) {
      toast.add({
        type: 'error',
        description: `Lỗi khi quét IMEI từ ảnh: ${error?.message || 'Lỗi không xác định'}`,
      });
    } finally {
      setIsScanning(false);
      e.target.value = '';
    }
  };

  const onSubmit = async (data: FormInputs) => {
    setResultData(null);
    try {
      const res = await checkImeiAction(data);
      console.log(res);
      if (!res.success) {
        return toast.add({
          type: 'error',
          description: res.message,
        });
      }
      toast.add({
        type: 'success',
        description: res.message,
      });
      setResultData(res.data);
    } catch (error: any) {
      toast.add({
        type: 'error',
        description: error?.response?.data?.message || 'Có lỗi xảy ra khi kiểm tra',
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl gap-4">
      {/* Input File Ẩn */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleImageScan}
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-lg border bg-card p-8"
      >
        {/* SECTION 1: Chọn Service Card */}
        <div className="space-y-2">
          <Controller
            name="service_id"
            control={control}
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange}>
                <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-4">
                  {services?.data?.map((item) => {
                    const stringId = item.id.toString();
                    const isSelected = field.value === stringId;
                    const isDisabled = !item.is_active;

                    return (
                      <div key={item.id} className="relative">
                        <RadioGroupItem
                          value={stringId}
                          id={`option-${stringId}`}
                          disabled={isDisabled}
                          className="sr-only"
                        />

                        <Label
                          htmlFor={`option-${stringId}`}
                          className={`relative flex min-h-18 flex-col items-center justify-center rounded-md border px-4 py-3.5 text-center font-semibold transition-all ${
                            isDisabled
                              ? 'cursor-not-allowed border-zinc-800 bg-zinc-900 text-zinc-600 opacity-80'
                              : isSelected
                                ? 'border-2 border-primary bg-primary/20 text-primary-foreground shadow-xs'
                                : 'cursor-pointer border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700 active:scale-[0.99]'
                          }`}
                        >
                          <div className="line-clamp-1 w-full text-center text-sm font-medium capitalize">
                            {item.name}
                          </div>

                          <span className="text-xs text-muted-foreground italic">
                            {formatCurrency(item.selling_price)}
                          </span>
                          {isDisabled && (
                            <Lock className="absolute top-2 right-2 h-3.5 w-3.5 text-gray-400" />
                          )}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </RadioGroup>
            )}
          />
          {errors.service_id && (
            <div className="px-1 text-center text-xs font-medium text-destructive">
              {errors.service_id.message}
            </div>
          )}
        </div>

        {/* SECTION 2: Ô Input IMEI + Submit */}
        <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-2">
          <label className="text-sm font-medium text-foreground">Nhập số IMEI hoặc Serial</label>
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
              disabled={isSubmitting || isScanning}
            />

            <InputGroupButton
              type="button"
              variant="ghost"
              disabled={isSubmitting || isScanning}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-2 text-muted-foreground hover:text-foreground"
              title="Chụp hoặc chọn ảnh IMEI"
            >
              {isScanning ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </InputGroupButton>

            <InputGroupButton
              type="submit"
              variant="default"
              disabled={isSubmitting || isScanning}
              className="h-9 cursor-pointer rounded-e-md bg-primary px-3 hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Kiểm tra'}
            </InputGroupButton>
          </InputGroup>

          {errors.imei && (
            <p className="px-1 text-xs font-medium text-destructive">{errors.imei.message}</p>
          )}
        </div>
      </form>

      {/* SECTION 3: Khối Hiển thị Kết quả Trực tiếp (Inline Result) */}
      {resultData && (
        <div className="mt-6 w-full space-y-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
          {/* Header kết quả phụ thuộc vào Status */}
          <div className="flex items-center gap-2 font-semibold">
            {resultData.status === 'completed' ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <span className="text-emerald-400">Kết quả IMEI/Serial: {resultData?.imei}</span>
              </>
            ) : resultData.status === 'pending' ? (
              <>
                <Clock className="h-5 w-5 text-amber-500" />
                <span className="text-amber-500">
                  Đang chờ xử lý IMEI/Serial: {resultData?.imei}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-destructive" />
                <span className="text-destructive">Tra cứu thất bại (Đã hoàn tiền)</span>
              </>
            )}
          </div>

          {/* Dữ liệu JSON hoặc HTML */}
          {resultData.result_json ? (
            <div className="overflow-hidden rounded-lg border bg-background text-sm">
              <div className="divide-y divide-border">
                {Object.entries(resultData.result_json).map(([key, value]) => (
                  <div key={key} className="flex justify-between p-3">
                    <span className="font-medium text-muted-foreground capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <span
                      className={`font-semibold ${
                        value === 'OFF' || value === 'Unlocked' || value === 'Clean'
                          ? 'text-emerald-400'
                          : value === 'ON' || value === 'Locked' || value === 'Blacklisted'
                            ? 'text-destructive'
                            : 'text-foreground'
                      }`}
                    >
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : resultData.result_html ? (
            <div
              className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground [&_b]:font-semibold"
              dangerouslySetInnerHTML={{ __html: resultData.result_html }}
            />
          ) : null}

          {resultData.price && (
            <div className="flex justify-between rounded-md bg-muted/50 p-2.5 text-xs text-muted-foreground">
              <span>
                Phí tra cứu:{' '}
                <strong className="text-foreground">{formatCurrency(resultData.price)}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
