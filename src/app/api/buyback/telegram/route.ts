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
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) {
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
    const telegramHtml = String(form.get('telegram_html') ?? text).trim();
    const photos = form
      .getAll('photos')
      .filter((value): value is File => value instanceof File && value.size > 0);

    if (!text) return Response.json({ error: 'Nội dung phiếu đang trống.' }, { status: 400 });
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

    if (photos.length && text.length > 1024) {
      return Response.json(
        { error: 'Nội dung kèm ảnh vượt giới hạn caption 1.024 ký tự của Telegram.' },
        { status: 400 }
      );
    }

    if (!photos.length) {
      if (text.length > 4096) {
        return Response.json(
          { error: 'Nội dung phiếu vượt giới hạn 4.096 ký tự của Telegram.' },
          { status: 400 }
        );
      }
      const messageForm = new FormData();
      messageForm.set('chat_id', chatId);
      messageForm.set('text', telegramHtml);
      messageForm.set('parse_mode', 'HTML');
      await callTelegram('sendMessage', messageForm);
    } else if (photos.length === 1) {
      const photoForm = new FormData();
      photoForm.set('chat_id', chatId);
      photoForm.set('photo', photos[0], photos[0].name || 'buyback-photo.jpg');
      photoForm.set('caption', telegramHtml);
      photoForm.set('parse_mode', 'HTML');
      await callTelegram('sendPhoto', photoForm);
    } else if (photos.length > 1) {
      const photoForm = new FormData();
      photoForm.set('chat_id', chatId);
      photoForm.set(
        'media',
        JSON.stringify(
          photos.map((photo, index) => ({
            type: 'photo',
            media: `attach://photo${index}`,
            ...(index === 0 ? { caption: telegramHtml, parse_mode: 'HTML' } : {}),
          }))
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
