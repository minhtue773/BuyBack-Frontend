# MTBuyback frontend

Frontend dùng Next.js App Router, React Query cho state phía client, React Hook Form + Zod cho form, và các component UI nội bộ theo shadcn/Base UI và Tailwind CSS. Mã nguồn route nằm trong `src/app`; route group `(auth)` và `(main)` tổ chức trang mà không thêm segment URL. Dữ liệu danh mục mua bán hiện có Next.js server route và Supabase server-side; trình duyệt không gọi PKD.

## Chạy local

1. Cài Node.js tương thích với phiên bản Next.js trong `package.json`.
2. Chạy `npm ci`.
3. Sao chép `.env.example` thành `.env.local` và điền URL/backend secrets cần thiết.
4. Chạy Laravel API riêng. URL mặc định local là `http://localhost:8000/api`.
5. Chạy `npm run dev`.

`API_BACKEND_URL` là biến server-only; đặt thành URL Laravel kèm `/api`, ví dụ `https://api.example.com/api`. API client trung tâm ở `src/lib/backend-api.ts` thêm bearer token từ HttpOnly cookie, timeout 12 giây, chuẩn hóa lỗi 422/401/403 và xóa cookie phiên khi Laravel trả 401. Không đưa `API_BACKEND_URL`, Telegram bot token hay khóa PKD/Supabase vào biến `NEXT_PUBLIC_*`.

## Kiểm tra

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Triển khai

Deploy như ứng dụng Next.js Node.js trên nền tảng hỗ trợ Next.js App Router. Cấu hình các biến trong `.env.example` ở môi trường server của nền tảng và trỏ `API_BACKEND_URL` đến Laravel có thể truy cập từ server Next.js. Chưa có cấu hình hosting/CI cụ thể trong repository; cần thiết lập biến môi trường và lệnh build/start tương ứng trên nền tảng được chọn.
