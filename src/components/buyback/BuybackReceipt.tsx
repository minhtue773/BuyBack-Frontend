'use client';

import { Check, Copy } from 'lucide-react';
import { PriceRow, ReceiptTitleIcon } from './BuybackCommon';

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
  copied,
  sending,
  onCopy,
  onConfirm,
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
  copied: boolean;
  sending: boolean;
  onCopy: () => void;
  onConfirm: () => void;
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
      <div className="grid gap-2 border-t border-slate-100 p-4 sm:grid-cols-2">
        <button
          type="button"
          disabled={!hasModel || sending}
          onClick={onCopy}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Đã sao chép' : 'Sao chép phiếu'}
        </button>
        <button
          type="button"
          disabled={!hasModel || sending}
          onClick={onConfirm}
          className="flex min-h-11 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? 'Đang tạo phiếu…' : 'Xác nhận tạo phiếu'}
        </button>
      </div>
    </section>
  );
}
