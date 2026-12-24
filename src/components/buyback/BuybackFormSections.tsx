'use client';

import { ImagePlus, X } from 'lucide-react';
import type { RefObject } from 'react';
import { Field, SectionTitle } from './BuybackCommon';

export function DevicePhotoSection({
  photos,
  fileInput,
  onAdd,
  onRemove,
}: {
  photos: string[];
  fileInput: RefObject<HTMLInputElement | null>;
  onAdd: (files: FileList | null) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <SectionTitle
        number="03"
        title="Ảnh tình trạng máy"
        subtitle="Tối đa 6 ảnh · ảnh giúp lưu lại hiện trạng lúc tiếp nhận"
      />
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => onAdd(event.target.files)}
      />
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {photos.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200"
          >
            <img
              src={src}
              alt={`Ảnh tình trạng máy ${index + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              aria-label={`Xóa ảnh ${index + 1}`}
              onClick={() => onRemove(index)}
              className="absolute top-1 right-1 rounded-full bg-white/90 p-1 text-slate-700 opacity-0 shadow transition group-hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {photos.length < 10 && (
          <button
            onClick={() => fileInput.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-700"
          >
            <ImagePlus size={20} />
            <span className="text-[11px] font-medium">Thêm ảnh</span>
          </button>
        )}
      </div>
    </section>
  );
}

export type BuybackCustomer = { name: string; phone: string; imei: string; note: string };

export function CustomerInfoSection({
  employee,
  branch,
  customer,
  onEmployeeChange,
  onBranchChange,
  onCustomerChange,
}: {
  employee: string;
  branch: string;
  customer: BuybackCustomer;
  onEmployeeChange: (value: string) => void;
  onBranchChange: (value: string) => void;
  onCustomerChange: (customer: BuybackCustomer) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <SectionTitle
        number="04"
        title="Thông tin khách hàng"
        subtitle="Để liên hệ và hoàn tất phiếu thu"
      />
      <div className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nhân viên" value={employee} onChange={onEmployeeChange} />
          <Field label="Chi nhánh" value={branch} onChange={onBranchChange} />
        </div>
        <Field
          label="Tên khách hàng · không bắt buộc"
          value={customer.name}
          onChange={(name) => onCustomerChange({ ...customer, name })}
          placeholder="Nguyễn Văn A"
        />
        <Field
          label="Số điện thoại · không bắt buộc"
          value={customer.phone}
          onChange={(phone) => onCustomerChange({ ...customer, phone })}
          placeholder="09xx xxx xxx"
          inputMode="tel"
        />
        <Field
          label="IMEI / Serial · bắt buộc"
          value={customer.imei}
          onChange={(imei) => onCustomerChange({ ...customer, imei })}
          placeholder="Nhập IMEI hoặc serial máy"
        />
        <label className="block text-xs font-semibold text-slate-600">
          Ghi chú thêm
          <textarea
            value={customer.note}
            onChange={(event) => onCustomerChange({ ...customer, note: event.target.value })}
            rows={2}
            placeholder="Tình trạng / phụ kiện / thông tin khác…"
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
          />
        </label>
      </div>
    </section>
  );
}
