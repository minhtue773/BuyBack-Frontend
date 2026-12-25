import Image from 'next/image';

type ReceiptDocumentProps = {
  orderCode: string;
  createdAt: string | null;
  employeeName?: string | null;
  customer: { name: string | null; phone: string | null };
  device: {
    name: string | null;
    storage: string | null;
    color: string | null;
    imei: string | null;
    serialNumber?: string | null;
  };
  receipt?: {
    branchName?: string | null;
    priceLabel?: string | null;
    sourceLabel?: string | null;
    startingPrice?: number | null;
    rate?: number | null;
    rateAmount?: number | null;
    battery?: number | null;
    batteryUpgradeThreshold?: number | null;
    customerNote?: string | null;
    deductions?: { label: string; amount: number }[];
    finalPrice?: number | null;
  } | null;
  finalPrice: number | null;
};

const money = (value: number | null | undefined) =>
  value == null ? '' : new Intl.NumberFormat('vi-VN').format(value);

const receiptDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '—';

export function TradeInReceiptDocument({
  orderCode,
  createdAt,
  employeeName,
  customer,
  device,
  receipt,
  finalPrice,
}: ReceiptDocumentProps) {
  const startingPrice = receipt?.startingPrice;
  const rateAmount = receipt?.rateAmount;
  const deductions = receipt?.deductions ?? [];
  const hasBatteryNoDeduction =
    receipt?.battery != null &&
    receipt.batteryUpgradeThreshold != null &&
    receipt.battery >= receipt.batteryUpgradeThreshold &&
    !deductions.some((item) => item.label.toLowerCase().includes('pin'));

  return (
    <article className="receipt-print-document" aria-label="Phiếu thu máy để in">
      <header className="receipt-print-header">
        <div>
          <h1>PHIẾU THU MÁY</h1>
          <p>Ngày {receiptDate(createdAt)}</p>
          <p className="receipt-print-code">Mã phiếu: {orderCode}</p>
        </div>
        <Image
          src="/images/minh-tuan-mobie-logo.png"
          alt="Minh Tuấn Mobile"
          width={236}
          height={70}
          priority
          unoptimized
        />
      </header>

      <div className="receipt-print-meta">
        <p><strong>Nhân viên:</strong> {employeeName || '—'}</p>
        <p><strong>Chi nhánh:</strong> {receipt?.branchName || 'Phòng kỹ thuật'}</p>
      </div>
      <div className="receipt-print-row">
        <strong>Tên khách hàng:</strong><span>{customer.name || '—'}</span>
        <strong>SĐT:</strong><span>{customer.phone || '—'}</span>
      </div>
      <div className="receipt-print-row">
        <strong>Thông tin máy</strong>
        <span>{[device.name, device.storage, device.color].filter(Boolean).join(' ') || '—'}</span>
      </div>
      <div className="receipt-print-row">
        <strong>SN / IMEI</strong>
        <span>{device.serialNumber || device.imei || '—'}</span>
      </div>
      <div className="receipt-print-row">
        <strong>{receipt?.priceLabel || 'Giá máy'}</strong>
        <span>{money(startingPrice)}</span>
      </div>
      <div className="receipt-print-row">
        <strong>
          {receipt?.rate == null
            ? 'Giá thu theo nguồn máy'
            : `Giá thu (${Math.round(receipt.rate * 100)}% × ${money(startingPrice)})`}
        </strong>
        <span>{money(rateAmount)}</span>
      </div>

      {deductions.map((item, index) => (
        <div className="receipt-print-row receipt-print-deduction" key={`${item.label}-${index}`}>
          <span>• {item.label}</span>
          <span>−{money(item.amount)}</span>
        </div>
      ))}
      {hasBatteryNoDeduction && (
        <div className="receipt-print-row receipt-print-deduction">
          <span>• Pin từ {receipt?.batteryUpgradeThreshold}% trở lên</span>
          <span>Không trừ</span>
        </div>
      )}

      <div className="receipt-print-estimate">
        <strong>• Giá tạm tính</strong>
        <strong>{money(receipt?.finalPrice)}</strong>
      </div>
      <div className="receipt-print-note">
        <strong>Ghi chú:</strong>
        <p>{receipt?.customerNote || 'Lỗi khác (nếu có)'}</p>
      </div>
      <div className="receipt-print-final">
        <strong>• Giá thu cuối:</strong>
        <span>{finalPrice == null ? '' : money(finalPrice)}</span>
      </div>

      <div className="receipt-print-signatures">
        <div>
          <strong>Khách hàng</strong>
          <em>(ký, ghi rõ họ tên)</em>
        </div>
        <div>
          <strong>Nhân viên thu máy</strong>
          <em>(ký, ghi rõ họ tên)</em>
          <span>{employeeName || ''}</span>
        </div>
      </div>
      <p className="receipt-print-thanks">
        Cảm ơn quý khách đã cho Minh Tuấn Mobile cơ hội được phục vụ!
      </p>
    </article>
  );
}
