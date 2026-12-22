// src/proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

// Các trang CÔNG KHẢI (Chưa đăng nhập mới vào được)
const authRoutes = ['/login', '/register', '/forgot-password'];
const otpRoute = '/verify-otp';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const isVerified = request.cookies.get('email_verified')?.value === 'true';
  const { pathname } = request.nextUrl;

  const isAuthRoute = authRoutes.includes(pathname);
  const isOtpRoute = pathname === otpRoute;

  // 1. CHƯA ĐĂNG NHẬP (Chưa có token)
  if (!token) {
    // Nếu truy cập trang công khai (/login, /register...) -> Cho qua
    if (isAuthRoute) {
      return NextResponse.next();
    }
    // Tất cả các trang còn lại (bao gồm cả /verify-otp và trang chủ '/') -> Bắt buộc về /login
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. ĐÃ ĐĂNG NHẬP nhưng CHƯA XÁC THỰC EMAIL (email_verified: false)
  if (!isVerified) {
    // Chỉ duy nhất trang /verify-otp được phép truy cập
    if (!isOtpRoute) {
      return NextResponse.redirect(new URL(otpRoute, request.url));
    }
    return NextResponse.next();
  }

  // 3. ĐÃ ĐĂNG NHẬP + ĐÃ XÁC THỰC EMAIL (email_verified: true)
  // Không cho phép quay lại các trang login, register hoặc verify-otp nữa -> Đưa về '/'
  if (isAuthRoute || isOtpRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest|.*\\.webmanifest|.*\\.json|sw\\.js|workbox-.*\\.js).*)',
  ],
};
