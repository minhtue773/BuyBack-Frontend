import { NextResponse } from 'next/server';
import { saveBuybackRawData } from '@/lib/buyback-data-store';
import { buildCatalog, type BuybackRawData } from '@/lib/buyback-catalog';
import { getCurrentUser } from '@/lib/current-user';
import { hasPermission } from '@/lib/auth-types';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: 'Phiên đăng nhập đã hết hạn.', error: 'Phiên đăng nhập đã hết hạn.' },
      { status: 401 }
    );
  }
  if (!hasPermission(user, 'settings.manage')) {
    return NextResponse.json(
      { message: 'Bạn không có quyền cập nhật dữ liệu PKD.', error: 'Bạn không có quyền cập nhật dữ liệu PKD.' },
      { status: 403 }
    );
  }

  let data: BuybackRawData;
  try {
    data = (await request.json()) as BuybackRawData;
  } catch {
    return NextResponse.json(
      { error: 'Nội dung gửi lên không phải JSON hợp lệ.' },
      { status: 400 }
    );
  }
  if (!data?.may?.bg?.sp || !data?.may?.anh || !data?.thuCu?.tc) {
    return NextResponse.json(
      { error: 'JSON chưa đúng cấu trúc. Cần có may.bg.sp, may.anh và thuCu.tc.' },
      { status: 400 }
    );
  }

  try {
    const catalog = buildCatalog(data);
    if (!catalog.priceCatalog.length) {
      return NextResponse.json(
        { error: 'JSON máy không có sản phẩm hợp lệ để tạo bảng giá.' },
        { status: 400 }
      );
    }
    await saveBuybackRawData(data);
    return NextResponse.json({ success: true, message: 'Đã cập nhật dữ liệu Supabase.' });
  } catch (error) {
    console.error('Save buyback data failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Không thể lưu dữ liệu Supabase.' },
      { status: 500 }
    );
  }
}
