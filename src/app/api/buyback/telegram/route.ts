import { cookies } from 'next/headers';

export const runtime = 'nodejs';

const MAX_PHOTOS = 6;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;

type TelegramResponse = {
  ok: boolean;
  description?: string;
};

async function callTelegram(method: string, body: FormData) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('Thiếu TELEGRAM_BOT_TOKEN trên máy chủ.');

  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    body,
    cache: 'no-store',
  });
  const result = (await response.json().catch(() => null)) as TelegramResponse | null;

  if (!response.ok || !result?.ok) {
    throw new Error(result?.description || `Telegram ${method} trả về lỗi.`);
  }
}

export async function POST(request: Request) {
  const sessionToken = (await cookies()).get('token')?.value;
  // Auth proxy is currently disabled in this app's local development setup.
  // Keep production protected while allowing the local Buyback UI to exercise the endpoint.
  if (!sessionToken && process.env.NODE_ENV === 'production') {
    return Response.json(
      { error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' },
      { status: 401 }
    );
  }

  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: 'Yêu cầu không hợp lệ.' }, { status: 403 });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return Response.json({ error: 'Thiếu cấu hình Telegram trên máy chủ.' }, { status: 500 });
  }

  try {
    const form = await request.formData();
    const text = String(form.get('text') ?? '').trim();
    const photos = form
      .getAll('photos')
      .filter((value): value is File => value instanceof File && value.size > 0);

    if (!text) return Response.json({ error: 'Nội dung phiếu đang trống.' }, { status: 400 });
    if (text.length > 4096) {
      return Response.json(
        { error: 'Nội dung phiếu vượt giới hạn 4.096 ký tự của Telegram.' },
        { status: 400 }
      );
    }
    if (photos.length > MAX_PHOTOS) {
      return Response.json(
        { error: `Chỉ gửi tối đa ${MAX_PHOTOS} ảnh cho mỗi phiếu.` },
        { status: 400 }
      );
    }
    if (photos.some((photo) => !photo.type.startsWith('image/'))) {
      return Response.json({ error: 'Tệp đính kèm phải là hình ảnh.' }, { status: 400 });
    }
    if (photos.some((photo) => photo.size > MAX_PHOTO_SIZE)) {
      return Response.json({ error: 'Mỗi ảnh cần nhỏ hơn hoặc bằng 10 MB.' }, { status: 400 });
    }

    const messageForm = new FormData();
    messageForm.set('chat_id', chatId);
    messageForm.set('text', text);
    await callTelegram('sendMessage', messageForm);

    if (photos.length === 1) {
      const photoForm = new FormData();
      photoForm.set('chat_id', chatId);
      photoForm.set('photo', photos[0], photos[0].name || 'buyback-photo.jpg');
      await callTelegram('sendPhoto', photoForm);
    } else if (photos.length > 1) {
      const photoForm = new FormData();
      photoForm.set('chat_id', chatId);
      photoForm.set(
        'media',
        JSON.stringify(
          photos.map((photo, index) => ({ type: 'photo', media: `attach://photo${index}` }))
        )
      );
      photos.forEach((photo, index) =>
        photoForm.set(`photo${index}`, photo, photo.name || `buyback-${index + 1}.jpg`)
      );
      await callTelegram('sendMediaGroup', photoForm);
    }

    return Response.json({ ok: true, photoCount: photos.length });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Không thể gửi phiếu tới Telegram.' },
      { status: 502 }
    );
  }
}
