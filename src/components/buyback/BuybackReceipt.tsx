'use client';

import { Check, Copy, FileText, Printer, X } from 'lucide-react';
import { PriceRow, ReceiptRow, ReceiptTitleIcon } from './BuybackCommon';
import type { BuybackCustomer } from './BuybackFormSections';

export function BuybackEstimate({
  modelName,
  storage,
  color,
  startingPrice,
  rate,
  rateAmount,
  sourceLabel,
  priceLabel,
  deviceStatus,
  deductions,
  finalPrice,
  hasModel,
  onPreview,
}: {
  modelName?: string;
  storage: string;
  color: string;
  startingPrice: number;
  rate: number;
  rateAmount: number;
  sourceLabel: string;
  priceLabel: string;
  deviceStatus: string;
  deductions: { label: string; amount: number }[];
  finalPrice: number;
  hasModel: boolean;
  onPreview: () => void;
}) {
  const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(Math.max(0, value))} ₫`;
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Ước tính thu máy</h2>
          <ReceiptTitleIcon />
        </div>
        {modelName ? (
          <p className="mt-1 text-sm text-slate-500">
            {modelName} · {storage} · {color}
          </p>
        ) : (
          <p className="mt-1 text-sm text-slate-500">Chọn model để xem chi tiết giá</p>
        )}
      </div>
      <div className="space-y-3 p-5">
        <PriceRow label={priceLabel} amount={startingPrice} />
        <PriceRow label="Tình trạng giá máy" value={deviceStatus} />
        <PriceRow label={`Tỷ lệ thu · ${sourceLabel}`} value={`${Math.round(rate * 100)}%`} />
        <PriceRow label="Giá thu theo nguồn máy" amount={rateAmount} />
        {deductions.length > 0 && (
          <div className="border-t border-dashed border-slate-200 pt-3">
            <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Các khoản khấu trừ
            </p>
            {deductions.map((item) => (
              <PriceRow key={item.label} label={item.label} amount={-item.amount} />
            ))}
          </div>
        )}
        <div className="rounded-xl bg-red-50 p-4">
          <p className="text-xs font-semibold text-red-800">GIÁ THU DỰ KIẾN</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-red-700">
            {hasModel ? money(finalPrice) : '—'}
          </p>
          <p className="mt-1 text-xs text-red-700/80">Giá cuối cùng cần được kỹ thuật xác nhận.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-4">
        <button
          disabled={!hasModel}
          onClick={onPreview}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FileText size={16} />
          Xem phiếu
        </button>
        <button
          disabled={!hasModel}
          onClick={onPreview}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Printer size={16} />
          In phiếu
        </button>
      </div>
    </section>
  );
}

export function ReceiptPreviewDialog({
  open,
  copied,
  sending,
  employee,
  branch,
  customer,
  modelName,
  storage,
  color,
  sourceLabel,
  priceLabel,
  deviceStatus,
  battery,
  startingPrice,
  rate,
  rateAmount,
  deductions,
  finalPrice,
  photos,
  onClose,
  onCopy,
  onPrint,
  onConfirm,
}: {
  open: boolean;
  copied: boolean;
  sending: boolean;
  employee: string;
  branch: string;
  customer: BuybackCustomer;
  modelName?: string;
  storage: string;
  color: string;
  sourceLabel: string;
  priceLabel: string;
  deviceStatus: string;
  battery: string;
  startingPrice: number;
  rate: number;
  rateAmount: number;
  deductions: { label: string; amount: number }[];
  finalPrice: number;
  photos: string[];
  onClose: () => void;
  onCopy: () => void;
  onPrint: () => void;
  onConfirm: () => void;
}) {
  const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(Math.max(0, value))} ₫`;
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl print:my-0 print:max-w-none print:rounded-none print:shadow-none">
        <div className="mb-5 flex items-start justify-between print:hidden">
          <div>
            <p className="text-xs font-bold tracking-widest text-red-600 uppercase">
              PKD · BIÊN NHẬN DỰ KIẾN
            </p>
            <h2 id="receipt-title" className="mt-1 text-xl font-bold">
              Phiếu thu máy
            </h2>
          </div>
          <span className="mr-2 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            Phiếu mới
          </span>
          <button
            aria-label="Đóng xem trước"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex items-center gap-4 border-b-2 border-slate-900 pb-4">
          <img
            src="/images/minh-tuan-mobie-logo.png"
            alt="Logo Minh Tuấn Mobie"
            className="h-14 w-14 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-extrabold tracking-tight text-slate-900">MINH TUẤN MOBIE</p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Hotline: 1800 3355 · 0838 335 577
            </p>
            <h2 className="mt-3 text-2xl font-bold">PHIẾU THU MÁY</h2>
            <p className="mt-1 text-sm text-slate-500">
              Bản xem trước · giá và tình trạng cần xác nhận
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-5 text-sm">
          <ReceiptRow label="Nhân viên" value={employee || '—'} />
          <ReceiptRow label="Chi nhánh" value={branch || '—'} />
          <ReceiptRow label="Tên khách hàng" value={customer.name || 'Chưa nhập'} />
          <ReceiptRow label="Số điện thoại" value={customer.phone || 'Chưa nhập'} />
          <ReceiptRow label="IMEI / Serial" value={customer.imei || 'Chưa nhập'} />
          <ReceiptRow label="Thiết bị" value={modelName ?? 'Chưa chọn'} />
          <ReceiptRow label="Dung lượng / màu" value={`${storage || '—'} · ${color || '—'}`} />
          <ReceiptRow label="Nguồn máy" value={sourceLabel} />
          <ReceiptRow label="Tình trạng bảng giá" value={deviceStatus} />
          <ReceiptRow label="Pin thực tế" value={battery ? `${battery}%` : 'Chưa báo'} />
        </div>
        {(!customer.name || !customer.phone || !customer.imei) && (
          <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
            <b>Cần bổ sung trước khi chốt:</b>
            {!customer.name && ' tên khách hàng;'}
            {!customer.phone && ' số điện thoại;'}
            {!customer.imei && ' IMEI / Serial.'}
          </div>
        )}
        <div className="border-t border-slate-200 py-3">
          <PriceRow label={priceLabel} amount={startingPrice} />
          <PriceRow
            label={`Giá thu (${Math.round(rate * 100)}% × ${money(startingPrice)})`}
            amount={rateAmount}
          />
          {battery && Number(battery) >= 90 && (
            <PriceRow label="Pin từ 90% trở lên" value="Không trừ" />
          )}
        </div>
        <div className="border-t border-slate-200 py-4">
          <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">Chi tiết khấu trừ</p>
          {deductions.length ? (
            deductions.map((item) => (
              <PriceRow key={item.label} label={item.label} amount={-item.amount} />
            ))
          ) : (
            <p className="text-sm text-slate-500">Chưa ghi nhận khoản khấu trừ.</p>
          )}
        </div>
        {customer.note && (
          <p className="border-t border-slate-200 py-3 text-sm">
            <b>Ghi chú:</b> {customer.note}
          </p>
        )}
        {photos.length > 0 && (
          <div className="border-t border-slate-200 py-3">
            <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">
              Ảnh máy đính kèm · {photos.length}
            </p>
            <div className="grid grid-cols-6 gap-2">
              {photos.map((photo, index) => (
                <img
                  key={photo}
                  src={photo}
                  alt={`Ảnh máy ${index + 1}`}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between border-t-2 border-slate-900 pt-4">
          <span className="font-semibold">Giá thu dự kiến</span>
          <b className="text-xl text-red-700">{modelName ? money(finalPrice) : '—'}</b>
        </div>
        <div className="mt-3 flex items-end gap-2 border-b border-dashed border-slate-300 pb-2 text-sm">
          <span className="shrink-0 font-semibold text-slate-700">Giá hỗ trợ khách hàng:</span>
          <span aria-hidden="true" className="min-w-24 flex-1 border-b border-slate-500" />
          <span className="text-slate-600">₫</span>
        </div>
        <div className="mt-10 grid grid-cols-2 text-center text-sm">
          <div>
            <b>Khách hàng</b>
            <p className="mt-16 text-slate-500">Ký và ghi rõ họ tên</p>
          </div>
          <div>
            <b>Nhân viên tiếp nhận</b>
            <p className="mt-16 text-slate-500">Ký và ghi rõ họ tên</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2 print:hidden">
          <button
            onClick={onClose}
            className="min-h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold"
          >
            Đóng
          </button>
          <button
            onClick={onCopy}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Đã chép' : 'Chép nội dung'}
          </button>
          <button
            onClick={onPrint}
            className="flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white"
          >
            <Printer size={16} />
            In phiếu
          </button>
        </div>
        <div className="mt-2 flex flex-wrap justify-end gap-2 print:hidden">
          <button
            onClick={onConfirm}
            disabled={sending}
            className="min-h-10 rounded-xl bg-red-600 px-3 text-xs font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {sending ? 'Đang tạo phiếu…' : 'Xác nhận tạo phiếu'}
          </button>
        </div>
      </div>
    </div>
  );
}
