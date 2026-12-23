'use client';

import { ChevronDown, FileText } from 'lucide-react';

export function SectionTitle({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-700">
        {number}
      </span>
      <div>
        <h2 className="text-base font-bold">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  suffix,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suffix?: string;
  inputMode?: 'numeric' | 'tel';
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <span className="relative mt-1.5 block">
        <input
          inputMode={inputMode}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-100 ${suffix ? 'pr-10' : ''}`}
        />
        {suffix && (
          <span className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-500">
            {suffix}
          </span>
        )}
      </span>
    </label>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <span className="relative mt-1.5 block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-9 text-sm font-normal text-slate-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
          size={16}
        />
      </span>
    </label>
  );
}

export function PriceRow({
  label,
  amount,
  value,
}: {
  label: string;
  amount?: number;
  value?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 text-sm">
      <span className="text-slate-600">{label}</span>
      <span
        className={`shrink-0 font-semibold ${amount !== undefined && amount < 0 ? 'text-red-600' : 'text-slate-800'}`}
      >
        {value ??
          (amount !== undefined
            ? `${amount < 0 ? '−' : ''}${new Intl.NumberFormat('vi-VN').format(Math.abs(amount))} ₫`
            : '')}
      </span>
    </div>
  );
}

export function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold">{value}</p>
    </div>
  );
}

export function ReceiptTitleIcon() {
  return <FileText size={18} className="text-slate-400" />;
}
