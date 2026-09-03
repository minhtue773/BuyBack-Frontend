'use client';

import { useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { InputGroup, InputGroupInput, InputGroupButton } from '@/components/ui/input-group';
import { Camera, Loader2, Lock, CheckCircle2 } from 'lucide-react';

interface FormInputs {
  service_id: string;
  imei: string;
}

export default function CheckImeiSection({ options }: { options: any[] }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormInputs>({
    defaultValues: {
      service_id: options.find((opt) => !opt.block)?.id?.toString() || '',
      imei: '',
    },
  });

  const handleImageScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // Logic quét ảnh IMEI của bạn
  };

  const onSubmit = async (data: FormInputs) => {
    setResultData(null); // Reset kết quả cũ
    
    // Gọi API Check IMEI
    // const res = await checkImeiAction(data.service_id, data.imei);
    // setResultData(res.data);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      {/* Input File Ẩn */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleImageScan}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* SECTION 1: Chọn Service Card */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            1. Chọn dịch vụ tra cứu:
          </label>
          <Controller
            name="service_id"
            control={control}
            rules={{ required: 'Vui lòng chọn dịch vụ' }}
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
              >
                <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-4">
                  {options.map((item) => {
                    const stringId = item.id.toString();
                    const isSelected = field.value === stringId;
                    return (
                      <div key={item.id} className="relative">
                        <RadioGroupItem
                          value={stringId}
                          id={`option-${stringId}`}
                          disabled={item.block}
                          className="sr-only"
                        />

                        <Label
                          htmlFor={`option-${stringId}`}
                          className={`relative flex h-full cursor-pointer flex-col items-center justify-center rounded-md border px-4 py-3.5 text-center font-semibold transition-all ${
                            item.block
                              ? 'cursor-not-allowed border-gray-200 bg-gray-100/50 text-gray-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600'
                              : isSelected
                                ? 'border-primary bg-primary/10 text-primary shadow-xs dark:bg-primary/20'
                                : 'border-gray-200 bg-gray-100/80 text-gray-800 hover:bg-gray-200 active:scale-[0.99] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700'
                          }`}
                        >
                          {item.block && (
                            <div className="absolute inset-0 z-10 rounded-lg backdrop-blur-md" />
                          )}

                          <div
                            className={`flex flex-col items-center transition-opacity ${item.block ? 'opacity-80' : ''}`}
                          >
                            <span>{item.title}</span>
                          </div>

                          {item.block && (
                            <div className="absolute inset-0 z-20 flex items-center justify-center">
                              <Lock className="h-4 w-4 text-gray-500" />
                            </div>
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
            <p className="px-1 text-xs font-medium text-destructive">
              {errors.service_id.message}
            </p>
          )}
        </div>

        {/* SECTION 2: Ô Input IMEI + Submit */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            2. Nhập số IMEI hoặc Serial:
          </label>
          <InputGroup
            className={`overflow-hidden shadow-xs transition-colors focus-within:ring-2 ${
              errors.imei
                ? 'border-destructive focus-within:ring-destructive'
                : 'focus-within:ring-primary'
            }`}
          >
            <InputGroupInput
              {...register('imei', { required: 'Vui lòng nhập IMEI/Serial' })}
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
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Kiểm tra'
              )}
            </InputGroupButton>
          </InputGroup>

          {errors.imei && (
            <p className="px-1 text-xs font-medium text-destructive">
              {errors.imei.message}
            </p>
          )}
        </div>
      </form>

      {/* SECTION 3: Khối Hiển thị Kết quả Trực tiếp (Inline Result) */}
      {resultData && (
        <div className="space-y-4 rounded-xl border bg-card p-4 text-card-foreground shadow-sm">
          <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <span>{resultData?.service_name}</span>
          </div>

          {resultData.parsed ? (
            <div className="overflow-hidden rounded-lg border bg-background text-sm">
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
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground [&_b]:font-semibold"
              dangerouslySetInnerHTML={{ __html: resultData.result }}
            />
          )}

          <div className="flex justify-between rounded-md bg-muted/50 p-2.5 text-xs text-muted-foreground">
            <span>
              Phí tra cứu: <strong className="text-foreground">${resultData.price}</strong>
            </span>
            <span>
              Số dư tài khoản: <strong className="text-foreground">${resultData.balance}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
