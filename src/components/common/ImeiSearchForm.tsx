'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createWorker } from 'tesseract.js';
import { InputGroup, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, CheckCircle2, Camera } from 'lucide-react';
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
  const [isScanning, setIsScanning] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ImeiFormData>({
    resolver: zodResolver(imeiSchema),
    defaultValues: { imei: '7613287617836' },
  });

  // Hàm trích xuất IMEI / Serial từ văn bản nhận diện được
  const extractImeiOrSerial = (text: string): string | null => {
    // Ưu tiên tìm IMEI 15 số
    const imeiMatch = text.match(/\b\d{15}\b/);
    if (imeiMatch) return imeiMatch[0];

    // Tìm chuỗi chữ & số dài 8-18 ký tự
    const cleanText = text.replace(/[^a-zA-Z0-9\s]/g, ' ');
    const words = cleanText.split(/\s+/);
    const candidate = words.find(
      (w) => w.length >= 8 && w.length <= 18 && /^[a-zA-Z0-9]+$/.test(w)
    );

    return candidate || null;
  };

  // Xử lý khi người dùng chọn/chụp ảnh
  const handleImageScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    toast.add({ type: 'info', description: 'Đang trích xuất IMEI từ hình ảnh...', timeout: 2000 });

    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(file);
      await worker.terminate();

      const scannedText = ret.data.text;
      const extractedCode = extractImeiOrSerial(scannedText);

      if (extractedCode) {
        setValue('imei', extractedCode, { shouldValidate: true });
        toast.add({ type: 'success', description: `Đã tìm thấy: ${extractedCode}`, timeout: 2000 });
      } else {
        toast.add({
          type: 'error',
          description: 'Không tìm thấy IMEI/Serial hợp lệ trong ảnh',
          timeout: 3000,
        });
      }
    } catch (error) {
      toast.add({ type: 'error', description: 'Lỗi khi quét ảnh', timeout: 2000 });
    } finally {
      setIsScanning(false);
      // Reset input file để có thể chọn lại cùng một ảnh nếu muốn
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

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
      {/* Input File Ẩn (Hỗ trợ chụp ảnh trực tiếp trên điện thoại & tải ảnh từ máy) */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleImageScan}
      />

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
            disabled={isSubmitting || isScanning}
          />

          {/* Nút bấm để Mở máy ảnh / Chọn ảnh */}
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
