'use client';

import { useState, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from '@/components/ui/toast';
import { Spinner } from '@/components/ui/spinner';
import { resendOtpAction, verifyOtpAction } from '@/actions/auth';
import { GravityStarsBackground } from '@/components/animate-ui/components/backgrounds/gravity-stars';

export default function VerifyOTP() {
  const [value, setValue] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [isPending, startTransition] = useTransition();

  // Xử lý đếm ngược thời gian gửi lại mã
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (value.length < 6) return;

    startTransition(async () => {
      const res = await verifyOtpAction({ otp: value });
      if (!res.success) {
        toast.add({
          type: 'error',
          description: res.error || 'Lỗi khi xác thực',
          timeout: 2000,
        });
        return;
      }
      toast.add({
        type: 'success',
        description: 'Xác thực email thành công!',
        timeout: 2000,
      });

      window.location.href = '/';
    });
  };

  const handleResendOTP = () => {
    if (countdown > 0) return;

    startTransition(async () => {
      const res = await resendOtpAction();

      if (!res.success) {
        toast.add({
          type: 'error',
          description: res.error || 'Lỗi khi gửi lại mã OTP',
          timeout: 2000,
        });
        return;
      }

      toast.add({
        type: 'success',
        description: 'Mã OTP mới đã được gửi vào Email của bạn!',
        timeout: 2000,
      });

      setCountdown(60);
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <GravityStarsBackground
        starsCount={200}
        className="absolute inset-0 flex items-center justify-center rounded-xl"
      />
      <section className="flex w-full justify-center px-6 md:px-8">
        <div className="flex w-full max-w-md flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-8 text-card-foreground shadow-sm">
          <h2 className="text-xl font-semibold">Xác thực mã OTP</h2>

          <p className="text-center text-sm text-muted-foreground">
            Nhập mã OTP gồm 6 chữ số đã được gửi về email đăng ký của bạn.
          </p>

          <InputOTP maxLength={6} value={value} onChange={(val) => setValue(val)}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>

          <Button
            className="mt-2 w-full rounded-md py-3"
            disabled={value.length < 6 || isPending}
            onClick={handleVerify}
          >
            Xác nhận
            {isPending ? <Spinner data-icon="inline-start" /> : ''}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            Chưa nhận được mã?
            {countdown > 0 ? (
              <span className="font-medium text-foreground">Gửi lại sau {countdown}s</span>
            ) : (
              <Button
                variant="link"
                onClick={handleResendOTP}
                disabled={isPending}
                className="cursor-pointer font-medium text-red-500 underline transition-colors hover:text-red-500/80"
              >
                Gửi lại mã
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
