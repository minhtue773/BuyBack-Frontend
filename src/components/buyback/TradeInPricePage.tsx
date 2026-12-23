'use client';

import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, Search, ShieldCheck, Smartphone } from 'lucide-react';
import {
  type PriceCatalogCategory,
  type PriceCatalogItem,
  type BuybackSource,
} from '@/lib/buyback-catalog';

const categoryOrder: PriceCatalogCategory[] = [
  'iPhone cũ',
  'Máy new',
  'iPad',
  'MacBook',
  'Apple Watch',
  'Phụ kiện',
  'Android',
];
const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(Math.max(0, value))} ₫`;

function priceRange(model: PriceCatalogItem) {
  const prices = Object.values(model.priceTable)
    .flatMap((byVariant) => Object.values(byVariant))
    .filter((value) => value > 0);
  if (!prices.length) return 'Liên hệ';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? money(min) : `${money(min)} – ${money(max)}`;
}

function estimatedRange(model: PriceCatalogItem, source: BuybackSource) {
  if (!model.hasBuybackPolicy) return 'Chưa có tỷ lệ thu';
  const estimates = Object.entries(model.priceTable).flatMap(([storage, variants]) =>
    Object.entries(variants).flatMap(([variant, price]) => {
      if (price <= 0) return [];
      const rate =
        model.sourceRateOverrides[`${storage}|${variant}`]?.[source] ?? model.sourceRates[source];
      return rate === undefined ? [] : [Math.floor((price * rate) / 1000) * 1000];
    })
  );
  if (!estimates.length) return 'Chưa có giá tham chiếu';
  const low = Math.min(...estimates);
  const high = Math.max(...estimates);
  return low === high ? money(low) : `${money(low)} – ${money(high)}`;
}

function modelRate(model: PriceCatalogItem, source: BuybackSource) {
  return model.rateOptions.find((option) => option.id === source);
}

export function TradeInPricePage({ items }: { items: PriceCatalogItem[] }) {
  const availableCategories = categoryOrder.filter((category) =>
    items.some((item) => item.priceCategory === category)
  );
  const [category, setCategory] = useState<PriceCatalogCategory>(
    availableCategories[0] ?? 'iPhone cũ'
  );
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [sourceByModel, setSourceByModel] = useState<Record<string, BuybackSource>>({});

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.priceCategory === category &&
          item.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [category, items, query]
  );

  const selectedModel = filteredItems.find((item) => item.id === selectedId);

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold tracking-wide text-red-700">BẢNG GIÁ THU</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Giá tham chiếu và chính sách thu
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Giá máy và biến thể lấy từ seed máy; tỷ lệ thu và khấu trừ lấy từ seed thu cũ. Khoản
              khấu trừ thực tế theo tình trạng máy được tính trong phiếu thu.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            <ShieldCheck size={16} /> Dữ liệu seed hiện tại
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" size={18} />
          <input
            aria-label="Tìm model"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo tên model…"
            className="h-11 w-full rounded-xl border border-slate-200 pr-3 pl-10 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
          />
        </div>
        <div
          role="tablist"
          aria-label="Nhóm sản phẩm"
          className="mt-3 flex gap-2 overflow-x-auto pb-1"
        >
          {availableCategories.map((itemCategory) => {
            const count = items.filter((item) => item.priceCategory === itemCategory).length;
            return (
              <button
                key={itemCategory}
                role="tab"
                aria-selected={category === itemCategory}
                onClick={() => {
                  setCategory(itemCategory);
                  setSelectedId('');
                }}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors ${category === itemCategory ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                {itemCategory}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${category === itemCategory ? 'bg-white/20' : 'bg-white'}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-950">{category}</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredItems.length} model trong dữ liệu máy
            </p>
          </div>
          <div className="max-h-[680px] divide-y divide-slate-100 overflow-y-auto">
            {filteredItems.map((item) => {
              const selected = selectedId === item.id;
              const source = sourceByModel[item.id] ?? item.rateOptions[0]?.id ?? 'local';
              const rate = modelRate(item, source);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(selected ? '' : item.id)}
                  className={`flex min-h-20 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 ${selected ? 'bg-red-50/60' : ''}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500">
                      {[item.status, item.group].filter(Boolean).join(' · ')}
                    </span>
                    <span className="mt-1 block text-xs font-medium text-slate-700">
                      Giá máy: {priceRange(item)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span
                      className={`block text-sm font-bold ${item.hasBuybackPolicy ? 'text-emerald-700' : 'text-slate-500'}`}
                    >
                      {rate ? `${Math.round(rate.rate * 100)}%` : '—'}
                    </span>
                    <span className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-500">
                      {item.hasBuybackPolicy ? 'Tỷ lệ thu' : 'Chưa có chính sách'}
                      {selected ? <ArrowDownRight size={13} /> : <ArrowRight size={13} />}
                    </span>
                  </span>
                </button>
              );
            })}
            {!filteredItems.length && (
              <p className="p-6 text-sm text-slate-500">Không tìm thấy model phù hợp.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-4">
          {selectedModel ? (
            <ModelPriceDetails
              model={selectedModel}
              source={
                sourceByModel[selectedModel.id] ?? selectedModel.rateOptions[0]?.id ?? 'local'
              }
              onSourceChange={(source) =>
                setSourceByModel((current) => ({ ...current, [selectedModel.id]: source }))
              }
            />
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
              <span className="rounded-2xl bg-red-50 p-4 text-red-700">
                <Smartphone size={27} />
              </span>
              <h2 className="mt-4 font-bold text-slate-900">Chọn model để xem chi tiết</h2>
              <p className="mt-1 max-w-xs text-sm leading-6 text-slate-500">
                Xem bảng giá từng dung lượng, cấu hình và tỷ lệ thu được khai báo.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ModelPriceDetails({
  model,
  source,
  onSourceChange,
}: {
  model: PriceCatalogItem;
  source: BuybackSource;
  onSourceChange: (source: BuybackSource) => void;
}) {
  const rate = model.sourceRates[source] ?? 0;
  const variantNames = [
    ...new Set(Object.values(model.priceTable).flatMap((row) => Object.keys(row))),
  ];
  return (
    <div>
      <div className="border-b border-slate-100 p-5">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {model.priceCategory}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-950">{model.name}</h2>
        {model.status && (
          <p className="mt-1 text-sm text-slate-500">Tình trạng giá: {model.status}</p>
        )}
      </div>
      <div className="space-y-4 p-5">
        {model.hasBuybackPolicy && model.rateOptions.length > 1 && (
          <label className="block text-xs font-semibold text-slate-600">
            Mức thu theo bảng
            <select
              value={source}
              onChange={(event) => onSourceChange(event.target.value as BuybackSource)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
            >
              {model.rateOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label} · {Math.round(option.rate * 100)}%
                </option>
              ))}
            </select>
          </label>
        )}
        {!model.hasBuybackPolicy && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            Seed máy có giá tham khảo nhưng seed thu cũ chưa khai báo tỷ lệ thu cho model này.
          </p>
        )}
        {model.hasBuybackPolicy && (
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-xs font-semibold text-emerald-800">
              GIÁ THU THAM KHẢO · {Math.round(rate * 100)}%
            </p>
            <p className="mt-1 text-lg font-bold text-emerald-800">
              {estimatedRange(model, source)}
            </p>
            <p className="mt-1 text-[11px] text-emerald-800/80">
              Chưa trừ lỗi linh kiện, pin hoặc phụ kiện.
            </p>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 bg-slate-50 px-3 py-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            <span>{model.variantLabel}</span>
            <span>Máy</span>
            <span>Thu ước tính</span>
          </div>
          <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
            {model.storage.flatMap((storage) =>
              variantNames.map((variant) => {
                const price = model.priceTable[storage]?.[variant];
                const message = model.priceMessages[storage]?.[variant];
                if (price === undefined) return null;
                const rowRate =
                  model.sourceRateOverrides[`${storage}|${variant}`]?.[source] ?? rate;
                const estimated =
                  price > 0 && model.hasBuybackPolicy
                    ? Math.floor((price * rowRate) / 1000) * 1000
                    : 0;
                return (
                  <div
                    key={`${storage}-${variant}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-3 px-3 py-2.5 text-xs"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-800">{variant}</span>
                      <span className="text-slate-500">{storage}</span>
                    </span>
                    <span className="text-right font-semibold text-slate-800">
                      {price > 0 ? money(price) : message || 'Liên hệ'}
                    </span>
                    <span className="text-right font-semibold text-emerald-700">
                      {estimated ? money(estimated) : '—'}
                    </span>
                  </div>
                );
              })
            )}
            {!model.storage.length && (
              <p className="p-3 text-xs text-slate-500">Chưa có biến thể giá cụ thể.</p>
            )}
          </div>
        </div>

        {Object.keys(model.otherCodeDiscount).length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs font-semibold text-amber-900">Mã / màu khác</p>
            <ul className="mt-2 space-y-1 text-xs text-amber-900">
              {Object.entries(model.otherCodeDiscount).map(([storage, discount]) => (
                <li key={storage} className="flex justify-between gap-2">
                  <span>
                    {storage} · {model.otherCodeMessages[storage] || 'giảm theo bảng'}
                  </span>
                  <span className="shrink-0 font-semibold">-{money(discount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {model.conditionGroups.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-700">Khoản trừ theo tình trạng</h3>
            <div className="mt-2 space-y-3">
              {model.conditionGroups.map((group) => (
                <div key={group.id}>
                  <p className="text-xs font-semibold text-slate-600">{group.label}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {group.options.map((option) => (
                      <span
                        key={option.id}
                        className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] text-slate-700"
                      >
                        {option.label} · -{money(option.amount)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {model.batteryDeductions.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-700">Khoản trừ pin</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {model.batteryDeductions.map((item) => (
                <span
                  key={`${item.min}-${item.max}`}
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] text-slate-700"
                >
                  {item.min}–{item.max}% · -{money(item.amount)}
                </span>
              ))}
            </div>
          </div>
        )}
        {model.notes.length > 0 && (
          <details className="rounded-xl border border-slate-200 p-3">
            <summary className="cursor-pointer text-xs font-semibold text-slate-700">
              Ghi chú trong bảng
            </summary>
            <div className="mt-2 space-y-2 text-xs leading-5 text-slate-600">
              {model.notes.map((note, index) => (
                <p key={`${index}-${note.slice(0, 20)}`} className="whitespace-pre-line">
                  {note}
                </p>
              ))}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
