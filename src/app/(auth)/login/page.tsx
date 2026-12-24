'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { GravityStarsBackground } from '@/components/animate-ui/components/backgrounds/gravity-stars';
import { useTransition } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/actions/auth';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';
import { canAccessPath, firstAuthorizedPath } from '@/lib/auth-types';

const formSchema = z.object({
  email: z.email(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

const Login = () => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('session') === 'expired') {
      toast.add({
        type: 'error',
        description: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        timeout: 4000,
      });
      params.delete('session');
    }
    if (params.get('forbidden') === '1') {
      toast.add({
        type: 'error',
        description: 'Tài khoản chưa được cấp quyền truy cập màn hình nào.',
        timeout: 4000,
      });
      params.delete('forbidden');
    }
    const query = params.toString();
    window.history.replaceState(null, '', query ? `/login?${query}` : '/login');
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(formSchema),
    mode: 'onTouched',
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      const res = await loginAction(data);
      if (!res.success) {
        const emailError = res.errors?.email?.[0];
        const passwordError = res.errors?.password?.[0];
        if (emailError) form.setError('email', { type: 'server', message: emailError });
        if (passwordError) form.setError('password', { type: 'server', message: passwordError });
        toast.add({
          type: 'error',
          description: res.error || 'Lỗi khi đăng nhập',
          timeout: 2000,
        });
        return;
      }
      const user = res.data?.user;
      if (!user) {
        toast.add({
          type: 'error',
          description: 'Máy chủ không trả về thông tin nhân viên.',
          timeout: 4000,
        });
        return;
      }

      const requestedPath = new URLSearchParams(window.location.search).get('next');
      let destination: string | null = null;
      if (requestedPath?.startsWith('/') && !requestedPath.startsWith('//')) {
        const url = new URL(requestedPath, window.location.origin);
        if (url.origin === window.location.origin && canAccessPath(user, url.pathname)) {
          destination = `${url.pathname}${url.search}`;
        }
      }
      destination ??= firstAuthorizedPath(user);
      if (!destination) {
        toast.add({
          type: 'error',
          description: 'Tài khoản chưa được cấp quyền truy cập màn hình nào.',
          timeout: 4000,
        });
        return;
      }

      toast.add({
        type: 'success',
        description: 'Đăng nhập thành công!',
        timeout: 2000,
      });

      router.replace(destination);
      router.refresh();
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <GravityStarsBackground
        starsCount={200}
        className="absolute inset-0 flex items-center justify-center"
      />
      <div className="relative w-full max-w-sm overflow-hidden rounded-xl border bg-linear-to-b from-muted/50 to-card px-8 py-8 dark:from-transparent">
        <div
          className="absolute inset-0 -top-px -left-px z-0"
          style={{
            backgroundImage: `
        linear-gradient(to right, color-mix(in srgb, var(--card-foreground) 8%, transparent) 1px, transparent 1px),
        linear-gradient(to bottom, color-mix(in srgb, var(--card-foreground) 8%, transparent) 1px, transparent 1px)
      `,
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 0',
            maskImage: `
        repeating-linear-gradient(
              to right,
              black 0px,
              black 3px,
              transparent 3px,
              transparent 8px
            ),
            repeating-linear-gradient(
              to bottom,
              black 0px,
              black 3px,
              transparent 3px,
              transparent 8px
            ),
            radial-gradient(ellipse 70% 50% at 50% 0%, #000 60%, transparent 100%)
      `,
            WebkitMaskImage: `
 repeating-linear-gradient(
              to right,
              black 0px,
              black 3px,
              transparent 3px,
              transparent 8px
            ),
            repeating-linear-gradient(
              to bottom,
              black 0px,
              black 3px,
              transparent 3px,
              transparent 8px
            ),
            radial-gradient(ellipse 70% 50% at 50% 0%, #000 60%, transparent 100%)
      `,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        />

        <div className="relative isolate flex flex-col items-center">
          <h2>LOGO</h2>
          <p className="mt-4 text-xl font-medium">Đăng nhập cho IMEICHECK</p>
          <div className="my-7 flex w-full items-center justify-center overflow-hidden">
            <Separator />
            <span className="px-2 text-sm">OR</span>
            <Separator />
          </div>
          <form className="w-full space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Email</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                    placeholder="Email"
                    type="email"
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Mật khẩu</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                    placeholder="Password"
                    type="password"
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Button className="mt-4 w-full" type="submit" disabled={isPending}>
              Đăng nhập
              {isPending ? <Spinner data-icon="inline-start" /> : ''}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
