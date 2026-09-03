import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType, Exception } from '@zxing/library';

// 1. Tạo Cấu hình Hints: Chỉ quét mã vạch 1D thường dùng cho IMEI
const hints = new Map();
hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.CODE_128, BarcodeFormat.CODE_39]);

// Helper kiểm tra chuỗi có đúng chuẩn 15 chữ số IMEI không
export const isValidImei = (imei: string): boolean => {
  return /^\d{15}$/.test(imei.trim());
};

export class ZxingImeiService {
  private static reader = new BrowserMultiFormatReader(hints);

  /**
   * Trích xuất 15 số IMEI từ một File Ảnh (Upload từ máy / Chụp từ Input)
   */
  static async scanFromImageFile(file: File): Promise<string | null> {
    const imageUrl = URL.createObjectURL(file);

    try {
      const result = await this.reader.decodeFromImageUrl(imageUrl);
      URL.revokeObjectURL(imageUrl);

      const rawText = result.getText().trim();

      // Nếu quét được mã vạch chuẩn 15 số IMEI
      if (isValidImei(rawText)) {
        return rawText;
      }

      console.warn('Mã vạch quét được không phải IMEI 15 số:', rawText);
      return null;
    } catch (error) {
      URL.revokeObjectURL(imageUrl);
      // ZXing sẽ throw Exception nếu không tìm thấy mã vạch trong ảnh
      if (error instanceof Exception) {
        console.warn('Không tìm thấy mã vạch hợp lệ trong ảnh');
      } else {
        console.error('Lỗi khi xử lý ảnh:', error);
      }
      return null;
    }
  }

  /**
   * Mở Live Camera để quét liên tục 15 số IMEI
   * @param videoElement Thẻ <video> để hiển thị khung hình Camera
   * @param onSuccess Callback trả về kết quả chuỗi 15 số IMEI khi tìm thấy
   * @param onError Callback báo lỗi (VD: Không cấp quyền camera)
   */
  static startLiveCameraScan(
    videoElement: HTMLVideoElement,
    onSuccess: (imei: string) => void,
    onError?: (error: any) => void
  ) {
    // Reset reader trước khi bắt đầu stream mới
    this.reader.reset();

    this.reader
      .decodeFromVideoDevice(
        undefined, // undefined: Tự động chọn camera mặt sau (nếu có)
        videoElement,
        (result, error) => {
          if (result) {
            const rawText = result.getText().trim();

            if (isValidImei(rawText)) {
              // Khi tìm thấy IMEI hợp lệ, dừng Camera và trả kết quả
              this.stopCameraScan();
              onSuccess(rawText);
            }
          }
          if (error && !(error instanceof Exception)) {
            console.error('Lỗi trong quá trình stream video:', error);
          }
        }
      )
      .catch((err) => {
        console.error('Không thể truy cập Camera:', err);
        if (onError) onError(err);
      });
  }

  /**
   * Tắt Camera và giải phóng tài nguyên
   */
  static stopCameraScan() {
    this.reader.reset();
  }
}
