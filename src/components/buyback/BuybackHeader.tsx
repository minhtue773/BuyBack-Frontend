'use client';

import {
  Check,
  ChevronDown,
  CircleHelp,
  Laptop,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Watch,
} from 'lucide-react';
import type { BuybackCategory } from '@/lib/buyback-types';
import type { BuybackModel } from '@/lib/buyback-catalog';
import { SectionTitle, SelectField } from './BuybackCommon';

const categories: { name: BuybackCategory; icon: typeof Smartphone }[] = [
  { name: 'iPhone', icon: Smartphone },
  { name: 'Máy new', icon: Smartphone },
  { name: 'iPad', icon: Tablet },
  { name: 'MacBook', icon: Laptop },
  { name: 'Watch', icon: Watch },
  { name: 'Phụ kiện', icon: Smartphone },
  { name: 'Android', icon: Smartphone },
];

export function BuybackIntro() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Smartphone size={27} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">Thu máy</h1>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="mr-1 inline" size={13} /> Quy trình thu máy
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Chọn thiết bị, ghi nhận tình trạng và xem giá thu dự kiến. Hoàn tất phiếu thu để khách xác
          nhận.
        </p>
      </div>
      <div className="hidden rounded-xl bg-slate-50 px-4 py-3 text-right md:block">
        <p className="text-xs text-slate-500">BẢNG GIÁ THU</p>
      </div>
    </section>
  );
}

export function BuybackCategoryTabs({
  active,
  counts,
  onChange,
}: {
  active: BuybackCategory;
  counts: Partial<Record<BuybackCategory, number>>;
  onChange: (category: BuybackCategory) => void;
}) {
  return (
    <nav
      aria-label="Danh mục thiết bị"
      className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
    >
      {categories
        .filter(({ name }) => (counts[name] ?? 0) > 0)
        .map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => onChange(name)}
            className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${active === name ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Icon aria-hidden="true" size={16} strokeWidth={2.2} />
            {name}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${active === name ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}
            >
              {counts[name]}
            </span>
          </button>
        ))}
    </nav>
  );
}

export function BuybackSeedNotice({ error }: { error?: string }) {
  return (
    <div className={`flex gap-2 rounded-xl border px-4 py-3 text-sm ${error ? 'border-red-200 bg-red-50 text-red-800' : 'border-amber-200 bg-amber-50 text-amber-950'}`}>
      <CircleHelp className={`mt-0.5 shrink-0 ${error ? 'text-red-700' : 'text-amber-700'}`} size={17} />
      <p>
        {error ? (
          <><span className="font-semibold">Không tải được dữ liệu:</span> {error}</>
        ) : (
          <><span className="font-semibold">Nguồn dữ liệu:</span> danh mục thiết bị và quy tắc thu mua lấy từ API Laravel.</>
        )}
      </p>
    </div>
  );
}

export function ModelSelectionSection({
  category,
  query,
  models,
  selectedModelId,
  selectedModel,
  storage,
  color,
  onQueryChange,
  onSelectModel,
  onStorageChange,
  onColorChange,
  variantLabel,
}: {
  category: BuybackCategory;
  query: string;
  models: BuybackModel[];
  selectedModelId: string;
  selectedModel?: BuybackModel;
  storage: string;
  color: string;
  onQueryChange: (value: string) => void;
  onSelectModel: (id: string) => void;
  onStorageChange: (value: string) => void;
  onColorChange: (value: string) => void;
  variantLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <SectionTitle number="01" title="Chọn dòng máy" subtitle="Tìm model cần thu trong danh mục" />
      <label className="relative mt-4 block">
        <span className="sr-only">Tìm model máy</span>
        <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" size={18} />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`Tìm ${category}, ví dụ: 17 Pro Max`}
          className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm transition outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
        />
      </label>
      <div className="mt-3 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
        {models.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectModel(item.id)}
            className={`flex min-h-14 items-center justify-between rounded-xl border px-3 text-left transition ${selectedModelId === item.id ? 'border-red-500 bg-red-50 ring-1 ring-red-200' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
          >
            <span>
              <span className="block text-sm font-semibold">{item.name}</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {item.status ? `Giá ${item.status}` : 'Giá theo bảng'}{' '}
                {new Intl.NumberFormat('vi-VN').format(item.basePrice)} ₫
              </span>
            </span>
            {selectedModelId === item.id ? (
              <Check size={17} className="text-red-600" />
            ) : (
              <ChevronDown size={16} className="-rotate-90 text-slate-400" />
            )}
          </button>
        ))}
        {!models.length && (
          <p className="col-span-full rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            Không tìm thấy model. Thử từ khóa khác.
          </p>
        )}
      </div>
      {selectedModel && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Dung lượng / kích thước"
            value={storage}
            options={selectedModel.storage}
            onChange={onStorageChange}
          />
          <SelectField
            label={variantLabel}
            value={color}
            options={selectedModel.colors}
            onChange={onColorChange}
          />
        </div>
      )}
    </section>
  );
}
