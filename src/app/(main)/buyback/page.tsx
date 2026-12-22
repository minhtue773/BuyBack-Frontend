'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  CircleHelp,
  FileText,
  ImagePlus,
  Laptop,
  Printer,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Watch,
  X,
} from 'lucide-react';
import {
  buybackDeductions,
  buybackSeed,
  sourceLabels,
  type BuybackCategory,
} from '@/lib/buyback-seed';

const categories: { name: BuybackCategory; count: number; icon: typeof Smartphone }[] = [
  { name: 'iPhone', count: 8, icon: Smartphone },
  { name: 'iPad', count: 3, icon: Tablet },
  { name: 'MacBook', count: 4, icon: Laptop },
  { name: 'Watch', count: 2, icon: Watch },
  { name: 'Máy new', count: 1, icon: Smartphone },
];
const money = (value: number) => new Intl.NumberFormat('vi-VN').format(Math.max(0, value)) + ' ₫';

export default function BuyBack() {
  const [category, setCategory] = useState<BuybackCategory>('iPhone');
  const [modelId, setModelId] = useState('');
  const [query, setQuery] = useState('');
  const [storage, setStorage] = useState('');
  const [color, setColor] = useState('');
  const [source, setSource] = useState<keyof typeof sourceLabels>('local');
  const [battery, setBattery] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [condition, setCondition] = useState<Record<string, boolean>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [customer, setCustomer] = useState({ name: '', phone: '', note: '' });
  const [preview, setPreview] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const model = buybackSeed.find((item) => item.id === modelId);
  const models = buybackSeed.filter(
    (item) => item.category === category && item.name.toLowerCase().includes(query.toLowerCase())
  );
  const startingPrice = Number(salePrice.replace(/\D/g, '')) || model?.basePrice || 0;
  const deductions = useMemo(() => {
    const details = buybackDeductions.filter((item) => condition[item.id]);
    const batteryFee = battery && Number(battery) < 80 ? 500000 : 0;
    return [
      ...details.map(({ label, amount }) => ({ label, amount })),
      ...(batteryFee ? [{ label: `Pin dưới 80% (${battery}%)`, amount: batteryFee }] : []),
    ];
  }, [battery, condition]);
  const finalPrice =
    Math.round(startingPrice * 0.99) - deductions.reduce((sum, item) => sum + item.amount, 0);

  const chooseCategory = (next: BuybackCategory) => {
    setCategory(next);
    setModelId('');
    setQuery('');
    setStorage('');
    setColor('');
  };
  const chooseModel = (id: string) => {
    const selected = buybackSeed.find((item) => item.id === id);
    setModelId(id);
    setStorage(selected?.storage[0] ?? '');
    setColor(selected?.colors[0] ?? '');
    setSalePrice(String(selected?.basePrice ?? ''));
  };
  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    setPhotos((current) => [
      ...current,
      ...Array.from(files)
        .slice(0, 6 - current.length)
        .map((file) => URL.createObjectURL(file)),
    ]);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-4 pb-10 text-slate-900">
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Smartphone size={27} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Thu máy</h1>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="mr-1 inline" size={13} />
              Quy trình thu máy
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Chọn thiết bị, ghi nhận tình trạng và xem giá thu dự kiến. Hoàn tất phiếu thu để khách
            xác nhận.
          </p>
        </div>
        <div className="hidden rounded-xl bg-slate-50 px-4 py-3 text-right md:block">
          <p className="text-xs text-slate-500">BẢNG GIÁ DEMO</p>
        </div>
      </section>

      <nav
        aria-label="Danh mục thiết bị"
        className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
      >
        {categories.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              onClick={() => chooseCategory(item.name)}
              className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${category === item.name ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Icon aria-hidden="true" size={16} strokeWidth={2.2} />
              {item.name}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${category === item.name ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>
      <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <CircleHelp className="mt-0.5 shrink-0 text-amber-700" size={17} />
        <p>
          <span className="font-semibold">Lưu ý về giá:</span> giá seed chỉ để trình diễn luồng thu
          máy, mức 99% và các khoản khấu trừ chưa phải chính sách vận hành. Hãy đối chiếu bảng giá
          được duyệt trước khi chốt với khách.
        </p>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              number="01"
              title="Chọn dòng máy"
              subtitle="Tìm model cần thu trong danh mục"
            />
            <label className="relative mt-4 block">
              <span className="sr-only">Tìm model máy</span>
              <Search
                className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Tìm ${category}, ví dụ: 17 Pro Max`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm transition outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
              />
            </label>
            <div className="mt-3 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
              {models.map((item) => (
                <button
                  key={item.id}
                  onClick={() => chooseModel(item.id)}
                  className={`flex min-h-14 items-center justify-between rounded-xl border px-3 text-left transition ${modelId === item.id ? 'border-red-500 bg-red-50 ring-1 ring-red-200' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                >
                  <span>
                    <span className="block text-sm font-semibold">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      Giá seed {money(item.basePrice)}
                    </span>
                  </span>
                  {modelId === item.id ? (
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
            {model && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <SelectField
                  label="Dung lượng / kích thước"
                  value={storage}
                  options={model.storage}
                  onChange={setStorage}
                />
                <SelectField
                  label="Màu sắc"
                  value={color}
                  options={model.colors}
                  onChange={setColor}
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              number="02"
              title="Thông tin máy khách"
              subtitle="Nguồn máy, cấu hình và giá bán hiện tại"
            />
            <label className="mt-4 block text-xs font-semibold text-slate-600">Nguồn máy</label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(Object.keys(sourceLabels) as (keyof typeof sourceLabels)[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSource(key)}
                  className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${source === key ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {sourceLabels[key]}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field
                label="Pin thực tế (%)"
                value={battery}
                onChange={(value) => setBattery(value.replace(/\D/g, '').slice(0, 3))}
                placeholder="Trống = chưa báo"
                inputMode="numeric"
              />
              <Field
                label="Giá máy mới hiện tại"
                value={
                  salePrice
                    ? new Intl.NumberFormat('vi-VN').format(Number(salePrice.replace(/\D/g, '')))
                    : ''
                }
                onChange={(value) => setSalePrice(value.replace(/\D/g, ''))}
                placeholder="Nhập giá bán ra"
                suffix="₫"
                inputMode="numeric"
              />
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold text-slate-600">
                Tình trạng máy{' '}
                <span className="font-normal text-slate-400">(chọn khoản cần trừ)</span>
              </p>
              <div className="space-y-1">
                {buybackDeductions.map((item) => (
                  <label
                    key={item.id}
                    className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-white"
                  >
                    <input
                      type="checkbox"
                      checked={!!condition[item.id]}
                      onChange={(event) =>
                        setCondition({ ...condition, [item.id]: event.target.checked })
                      }
                      className="size-4 accent-red-600"
                    />
                    <span className="flex-1 text-sm text-slate-700">{item.label}</span>
                    <span className="text-xs text-slate-500">-{money(item.amount)}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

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
              onChange={(event) => addPhotos(event.target.files)}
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
                    onClick={() =>
                      setPhotos(photos.filter((_, imageIndex) => imageIndex !== index))
                    }
                    className="absolute top-1 right-1 rounded-full bg-white/90 p-1 text-slate-700 opacity-0 shadow transition group-hover:opacity-100"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {photos.length < 6 && (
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
        </div>

        <aside className="space-y-4 xl:sticky xl:top-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              number="04"
              title="Thông tin khách hàng"
              subtitle="Để liên hệ và hoàn tất phiếu thu"
            />
            <div className="mt-4 space-y-3">
              <Field
                label="Họ tên khách hàng"
                value={customer.name}
                onChange={(name) => setCustomer({ ...customer, name })}
                placeholder="Nguyễn Văn A"
              />
              <Field
                label="Số điện thoại"
                value={customer.phone}
                onChange={(phone) => setCustomer({ ...customer, phone })}
                placeholder="09xx xxx xxx"
                inputMode="tel"
              />
              <label className="block text-xs font-semibold text-slate-600">
                Ghi chú thêm
                <textarea
                  value={customer.note}
                  onChange={(event) => setCustomer({ ...customer, note: event.target.value })}
                  rows={2}
                  placeholder="Tình trạng / phụ kiện / thông tin khác…"
                  className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
                />
              </label>
            </div>
          </section>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Ước tính thu máy</h2>
                <FileText size={18} className="text-slate-400" />
              </div>
              {model ? (
                <p className="mt-1 text-sm text-slate-500">
                  {model.name} · {storage} · {color}
                </p>
              ) : (
                <p className="mt-1 text-sm text-slate-500">Chọn model để xem chi tiết giá</p>
              )}
            </div>
            <div className="space-y-3 p-5">
              <PriceRow label="Giá bán ra hiện tại" amount={startingPrice} />
              <PriceRow label="Tỷ lệ thu dự kiến" value="99%" />
              <PriceRow label="Giá thu theo tỷ lệ" amount={Math.round(startingPrice * 0.99)} />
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
                  {model ? money(finalPrice) : '—'}
                </p>
                <p className="mt-1 text-xs text-red-700/80">
                  Giá cuối cùng cần được kỹ thuật xác nhận.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-4">
              <button
                disabled={!model}
                onClick={() => setPreview(true)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FileText size={16} />
                Xem phiếu
              </button>
              <button
                disabled={!model}
                onClick={() => {
                  setPreview(true);
                  setTimeout(() => window.print(), 250);
                }}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Printer size={16} />
                In phiếu
              </button>
            </div>
          </section>
          <p className="flex gap-2 px-1 text-xs leading-relaxed text-slate-500">
            <ShieldCheck className="shrink-0" size={15} />
            Thông tin khách hàng và giá thu dự kiến cần được khách xác nhận trước khi lập giao dịch
            chính thức.
          </p>
        </aside>
      </div>

      {preview && (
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
              <button
                aria-label="Đóng xem trước"
                onClick={() => setPreview(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="border-b-2 border-slate-900 pb-4">
              <h2 className="text-2xl font-bold">PHIẾU THU MÁY</h2>
              <p className="mt-1 text-sm text-slate-500">
                Bản xem trước · giá và tình trạng cần xác nhận
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-5 text-sm">
              <ReceiptRow label="Khách hàng" value={customer.name || 'Chưa nhập'} />
              <ReceiptRow label="Điện thoại" value={customer.phone || 'Chưa nhập'} />
              <ReceiptRow label="Thiết bị" value={model?.name ?? 'Chưa chọn'} />
              <ReceiptRow label="Dung lượng / màu" value={`${storage || '—'} · ${color || '—'}`} />
              <ReceiptRow label="Nguồn máy" value={sourceLabels[source]} />
              <ReceiptRow label="Pin thực tế" value={battery ? `${battery}%` : 'Chưa báo'} />
            </div>
            <div className="border-t border-slate-200 py-4">
              <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">
                Chi tiết khấu trừ
              </p>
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
            <div className="flex items-center justify-between border-t-2 border-slate-900 pt-4">
              <span className="font-semibold">Giá thu dự kiến</span>
              <b className="text-xl text-red-700">{model ? money(finalPrice) : '—'}</b>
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
            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                onClick={() => setPreview(false)}
                className="min-h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold"
              >
                Đóng
              </button>
              <button
                onClick={() => window.print()}
                className="flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white"
              >
                <Printer size={16} />
                In phiếu
              </button>
            </div>
          </div>
        </div>
      )}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          [role='dialog'],
          [role='dialog'] * {
            visibility: visible !important;
          }
          [role='dialog'] {
            position: absolute !important;
            inset: 0 !important;
            background: white !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

function SectionTitle({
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
function Field({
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
function SelectField({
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
function PriceRow({ label, amount, value }: { label: string; amount?: number; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 text-sm">
      <span className="text-slate-600">{label}</span>
      <span
        className={`shrink-0 font-semibold ${amount !== undefined && amount < 0 ? 'text-red-600' : 'text-slate-800'}`}
      >
        {value ??
          (amount !== undefined ? `${amount < 0 ? '−' : ''}${money(Math.abs(amount))}` : '')}
      </span>
    </div>
  );
}
function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold">{value}</p>
    </div>
  );
}
