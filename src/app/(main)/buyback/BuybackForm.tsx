'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import {
  BuybackCategoryTabs,
  BuybackEstimate,
  BuybackIntro,
  CustomerInfoSection,
  DevicePhotoSection,
  ModelSelectionSection,
  BuybackSeedNotice,
  Field,
  ReceiptPreviewDialog,
  SectionTitle,
} from '@/components/buyback/BuybackUi';
import { type BuybackModel } from '@/lib/buyback-catalog';
import {
  batteryUpgradeThreshold,
  sourceLabels,
  type BuybackCategory,
  type BuybackSource,
} from '@/lib/buyback-types';

const number = (value: number) => new Intl.NumberFormat('vi-VN').format(Math.max(0, value));
const money = (value: number) => `${number(value)} ₫`;

export default function BuybackForm({
  models: catalog,
  employeeName,
  catalogError,
}: {
  models: BuybackModel[];
  employeeName: string;
  catalogError?: string;
}) {
  const router = useRouter();
  const [category, setCategory] = useState<BuybackCategory>('iPhone');
  const [modelId, setModelId] = useState('');
  const [query, setQuery] = useState('');
  const [storage, setStorage] = useState('');
  const [color, setColor] = useState('');
  const [source, setSource] = useState<BuybackSource>('local');
  const [battery, setBattery] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [issues, setIssues] = useState<Record<string, string>>({});
  const [employee, setEmployee] = useState(employeeName);
  const [branch, setBranch] = useState('Phòng kỹ thuật');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [customer, setCustomer] = useState({ name: '', phone: '', imei: '', note: '' });
  const [preview, setPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const [sending, setSending] = useState(false);
  const idempotency = useRef<{ signature: string; key: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const model = catalog.find((item) => item.id === modelId);
  const models = catalog.filter(
    (item) => item.category === category && item.name.toLowerCase().includes(query.toLowerCase())
  );
  const categoryCounts = catalog.reduce<Partial<Record<BuybackCategory, number>>>(
    (counts, item) => ({ ...counts, [item.category]: (counts[item.category] ?? 0) + 1 }),
    {}
  );
  const priceForColor = model?.priceTable?.[storage]?.[color];
  const listedPriceForStorage = model?.priceTable?.[storage]
    ? Math.max(...Object.values(model.priceTable[storage]))
    : (model?.basePrice ?? 0);
  const otherCodeDiscount = color.toLowerCase().includes('các mã khác')
    ? (model?.otherCodeDiscount?.[storage] ?? 0)
    : 0;
  const tablePrice = priceForColor === undefined ? listedPriceForStorage : priceForColor;
  const enteredSalePrice = Number(salePrice.replace(/\D/g, ''));
  const needsManualPrice = priceForColor === 0;
  const startingPrice = model?.priceTable
    ? needsManualPrice
      ? enteredSalePrice
      : tablePrice
    : enteredSalePrice || model?.basePrice || 0;
  const rateKey = `${storage}|${color}`;
  const rate = model?.sourceRateOverrides?.[rateKey]?.[source] ?? model?.sourceRates?.[source] ?? 0;
  const rateAmount = Math.round(startingPrice * rate);
  const selectedSourceLabel =
    model?.rateOptions.find((option) => option.id === source)?.label ?? sourceLabels[source];
  const priceLabel = model?.status ? `Giá máy ${model.status}` : 'Giá máy theo bảng';
  const deviceStatus = model?.status || 'Theo bảng giá';
  const details = Object.entries(issues).flatMap(([groupId, optionId]) => {
    const group = model?.conditionGroups.find((item) => item.id === groupId);
    const item = group?.options.find((option) => option.id === optionId);
    return item ? [{ label: item.label, amount: item.amount }] : [];
  });
  const batteryValue = Number(battery);
  const batteryFee = battery
    ? (model?.batteryDeductions.find((item) => batteryValue >= item.min && batteryValue <= item.max)
        ?.amount ?? 0)
    : 0;
  const deductions = [
    ...(otherCodeDiscount
      ? [{ label: 'Màu / mã khác theo bảng giá', amount: otherCodeDiscount }]
      : []),
    ...details,
    ...(batteryFee ? [{ label: `Pin ${battery}%`, amount: batteryFee }] : []),
  ];
  const finalPrice =
    Math.floor((rateAmount - deductions.reduce((sum, item) => sum + item.amount, 0)) / 1000) * 1000;

  const chooseCategory = (next: BuybackCategory) => {
    setCategory(next);
    setModelId('');
    setQuery('');
    setStorage('');
    setColor('');
    setIssues({});
  };
  const chooseModel = (id: string) => {
    const selected = catalog.find((item) => item.id === id);
    setModelId(id);
    setStorage(selected?.storage[0] ?? '');
    setColor(selected?.colors[0] ?? '');
    setSalePrice('');
    setSource(selected?.rateOptions[0]?.id ?? 'local');
    setIssues({});
  };
  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const addedFiles = Array.from(files).slice(0, Math.max(0, 6 - photos.length));
    setPhotoFiles((current) => [...current, ...addedFiles]);
    setPhotos((current) => [...current, ...addedFiles.map((file) => URL.createObjectURL(file))]);
  };
  const receiptText = [
    'PHIẾU THU MÁY',
    '',
    `Nhân viên: ${employee} · ${branch}`,
    '',
    'KHÁCH HÀNG',
    `Tên: ${customer.name} · SĐT: ${customer.phone}`,
    '',
    'THÔNG TIN THIẾT BỊ',
    `${model?.name ?? '—'} · ${storage} · ${color}`,
    `Nguồn: ${selectedSourceLabel}`,
    `IMEI: ${customer.imei}`,
    '',
    `${priceLabel}: ${number(startingPrice)}`,
    `Giá thu ${Math.round(rate * 100)}%: ${number(rateAmount)}`,
    '',
    'TÌNH TRẠNG / KHẤU TRỪ',
    ...(deductions.length
      ? deductions.map((item) => `• ${item.label}: -${number(item.amount)}`)
      : ['• Máy bình thường, chưa ghi nhận khoản trừ']),
    ...(battery && Number(battery) >= batteryUpgradeThreshold
      ? ['• Pin từ 90% trở lên: không trừ']
      : []),
    `• GIÁ TẠM TÍNH: ${number(finalPrice)}`,
    ...(customer.note ? ['', `Ghi chú: ${customer.note}`] : []),
  ].join('\n');

  const copyReceipt = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const createOrder = async () => {
    if (sending) return;
    if (!model || !storage || !color || startingPrice <= 0) {
      setShareMessage('Hãy chọn thiết bị, dung lượng, màu sắc và giá máy hợp lệ trước khi tạo phiếu.');
      return;
    }
    if (finalPrice < 0) {
      setShareMessage('Giá tạm tính không thể âm. Hãy kiểm tra lại các khoản khấu trừ.');
      return;
    }

    setSending(true);
    setShareMessage('Đang tạo phiếu thu…');
    try {
      const signature = JSON.stringify({
        modelId,
        storage,
        color,
        source,
        battery,
        salePrice,
        issues,
        customer,
        branch,
        deductions,
        photos: photoFiles.map((photo) => [photo.name, photo.size, photo.lastModified]),
      });
      if (idempotency.current?.signature !== signature) {
        idempotency.current = { signature, key: crypto.randomUUID() };
      }

      const form = new FormData();
      form.set('pkd_device_id', model.id);
      form.set('storage', storage);
      form.set('color', color);
      if (customer.name.trim()) form.set('customer_name', customer.name.trim());
      if (customer.phone.trim()) form.set('customer_phone', customer.phone.trim());
      if (customer.imei.trim()) form.set('imei', customer.imei.trim());
      form.set('receipt[branch_name]', branch.trim());
      form.set('receipt[source_label]', selectedSourceLabel);
      form.set('receipt[price_label]', priceLabel);
      form.set('receipt[starting_price]', String(startingPrice));
      form.set('receipt[rate]', String(rate));
      form.set('receipt[rate_amount]', String(rateAmount));
      form.set('receipt[battery_upgrade_threshold]', String(model.batteryUpgradeThreshold || batteryUpgradeThreshold));
      form.set('receipt[final_price]', String(finalPrice));
      if (battery) form.set('receipt[battery]', battery);
      if (customer.note.trim()) form.set('receipt[customer_note]', customer.note.trim());
      deductions.forEach((item, index) => {
        form.set(`receipt[deductions][${index}][label]`, item.label);
        form.set(`receipt[deductions][${index}][amount]`, String(item.amount));
      });
      photoFiles.forEach((photo) => form.append('photos[]', photo, photo.name));
      form.set('idempotency_key', idempotency.current.key);

      const response = await fetch('/api/trade-in-orders', {
        method: 'POST',
        body: form,
        credentials: 'same-origin',
      });
      const result = (await response.json()) as {
        message?: string;
        errors?: Record<string, string[]>;
        data?: { id?: number; order_code?: string };
      };
      if (response.status === 401) {
        router.replace('/login?session=expired');
        return;
      }
      if (!response.ok) {
        const validationMessage = result.errors ? Object.values(result.errors).flat()[0] : undefined;
        throw new Error(validationMessage || result.message || 'Không tạo được phiếu thu.');
      }
      if (!result.data?.id) throw new Error('Laravel chưa trả về mã đơn vừa tạo.');
      idempotency.current = null;
      setShareMessage(`Đã tạo phiếu ${result.data.order_code ?? ''}. Đang mở chi tiết…`);
      router.push(`/trade-in-orders/${result.data.id}`);
    } catch (error) {
      setShareMessage(error instanceof Error ? error.message : 'Không thể tạo phiếu thu.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-4 pb-10 text-slate-900">
      <BuybackIntro />
      <BuybackCategoryTabs active={category} counts={categoryCounts} onChange={chooseCategory} />
      <BuybackSeedNotice error={catalogError} />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <div className="space-y-4">
          <ModelSelectionSection
            category={category}
            query={query}
            models={models}
            selectedModelId={modelId}
            selectedModel={model}
            storage={storage}
            color={color}
            variantLabel={model?.variantLabel ?? 'Màu sắc'}
            onQueryChange={setQuery}
            onSelectModel={chooseModel}
            onStorageChange={(value) => {
              setStorage(value);
              setSalePrice('');
            }}
            onColorChange={(value) => {
              setColor(value);
              setSalePrice('');
            }}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              number="02"
              title="Thông tin máy khách"
              subtitle="Nguồn máy, cấu hình và giá bán hiện tại"
            />
            <label className="mt-4 block text-xs font-semibold text-slate-600">
              {category === 'iPhone' ? 'Nguồn máy' : 'Mức thu theo bảng'}
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(model?.rateOptions ?? []).map(({ id, label, rate: sourceRate }) => (
                <button
                  key={id}
                  onClick={() => setSource(id)}
                  className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${source === id ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <span className="block">{label}</span>
                  <span className="mt-1 block text-[11px] opacity-75">
                    {Math.round((model?.sourceRateOverrides?.[rateKey]?.[id] ?? sourceRate) * 100)}%
                    giá máy 99%
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field
                label="Pin thực tế (%)"
                value={battery}
                onChange={(value) => {
                  const digits = value.replace(/\D/g, '').slice(0, 3);
                  setBattery(digits ? String(Math.min(100, Number(digits))) : '');
                }}
                placeholder="Trống = chưa báo"
                inputMode="numeric"
              />
              {model?.priceTable && !needsManualPrice ? (
                <Field
                  label="Giá máy 99% theo bảng"
                  value={new Intl.NumberFormat('vi-VN').format(startingPrice)}
                  onChange={() => undefined}
                  suffix="₫"
                />
              ) : (
                <Field
                  label={needsManualPrice ? 'Giá máy thực tế · cần nhập' : 'Giá máy hiện tại'}
                  value={
                    salePrice
                      ? new Intl.NumberFormat('vi-VN').format(Number(salePrice.replace(/\D/g, '')))
                      : ''
                  }
                  onChange={(value) => setSalePrice(value.replace(/\D/g, ''))}
                  placeholder={model?.priceMessages[storage]?.[color] || 'Nhập giá bán ra'}
                  suffix="₫"
                  inputMode="numeric"
                />
              )}
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold text-slate-600">
                Tình trạng máy · chọn mức phù hợp
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {(model?.conditionGroups ?? []).map(
                  (group) =>
                    group.options.length > 0 && (
                      <label key={group.id} className="block text-xs font-semibold text-slate-600">
                        {group.label}
                        <select
                          value={issues[group.id] ?? ''}
                          onChange={(event) =>
                            setIssues({ ...issues, [group.id]: event.target.value })
                          }
                          className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm font-normal outline-none focus:border-red-400"
                        >
                          <option value="">Bình thường</option>
                          {group.options.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label} · -{money(option.amount)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )
                )}
              </div>
              {battery && batteryFee > 0 && (
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  Mức trừ pin {battery}% theo chính sách thu của model: {money(batteryFee)}.
                </p>
              )}
              {model?.notes.length ? (
                <details className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-slate-600">
                    Ghi chú theo bảng giá / thu cũ
                  </summary>
                  <div className="mt-2 space-y-2 text-xs leading-5 text-slate-600">
                    {model.notes.map((note, index) => (
                      <p key={`${index}-${note.slice(0, 16)}`} className="whitespace-pre-line">
                        {note}
                      </p>
                    ))}
                  </div>
                </details>
              ) : null}
            </div>
          </section>

          <DevicePhotoSection
            photos={photos}
            fileInput={fileInput}
            onAdd={addPhotos}
            onRemove={(index) => {
              setPhotos((current) => current.filter((_, imageIndex) => imageIndex !== index));
              setPhotoFiles((current) => current.filter((_, imageIndex) => imageIndex !== index));
            }}
          />
        </div>

        <aside className="space-y-4 xl:sticky xl:top-4">
          <CustomerInfoSection
            employee={employee}
            branch={branch}
            customer={customer}
            onEmployeeChange={setEmployee}
            onBranchChange={setBranch}
            onCustomerChange={setCustomer}
          />
          <BuybackEstimate
            modelName={model?.name}
            storage={storage}
            color={color}
            startingPrice={startingPrice}
            rate={rate}
            rateAmount={rateAmount}
            sourceLabel={selectedSourceLabel}
            priceLabel={priceLabel}
            deviceStatus={deviceStatus}
            deductions={deductions}
            finalPrice={finalPrice}
            hasModel={!!model && startingPrice > 0}
            onPreview={() => setPreview(true)}
          />
          <p className="flex gap-2 px-1 text-xs leading-relaxed text-slate-500">
          <ShieldCheck className="shrink-0" size={15} />
            Thông tin khách hàng và giá thu dự kiến cần được khách xác nhận trước khi lập giao dịch
            chính thức.
          </p>
        </aside>
      </div>

      {shareMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-sm ${shareMessage.startsWith('Đã tạo') ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : shareMessage.startsWith('Đang tạo') ? 'border-slate-200 bg-white text-slate-600' : 'border-red-200 bg-red-50 text-red-800'}`}
        >
          {shareMessage}
        </div>
      )}

      <ReceiptPreviewDialog
        open={preview}
        copied={copied}
        sending={sending}
        employee={employee}
        branch={branch}
        customer={customer}
        modelName={model?.name}
        storage={storage}
        color={color}
        sourceLabel={selectedSourceLabel}
        priceLabel={priceLabel}
        deviceStatus={deviceStatus}
        battery={battery}
        startingPrice={startingPrice}
        rate={rate}
        rateAmount={rateAmount}
        deductions={deductions}
        finalPrice={finalPrice}
        photos={photos}
        onClose={() => setPreview(false)}
        onCopy={() => void copyReceipt()}
        onPrint={() => window.print()}
        onConfirm={() => void createOrder()}
      />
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
