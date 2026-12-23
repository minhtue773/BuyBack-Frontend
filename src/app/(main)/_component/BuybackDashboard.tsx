import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Smartphone,
} from 'lucide-react';
import type { BuybackModel } from '@/lib/buyback-catalog';

const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;

function getPriceRange(model: BuybackModel) {
  const prices = Object.values(model.priceTable ?? {}).flatMap((storagePrices) =>
    Object.values(storagePrices)
  );
  if (!prices.length) return money(model.basePrice);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? money(min) : `${money(min)} – ${money(max)}`;
}

export function BuybackDashboard({ models: buybackSeed }: { models: BuybackModel[] }) {
  const categories = new Set(buybackSeed.map((model) => model.category));
  const priceTableModels = buybackSeed.filter((model) => model.priceTable);
  const featuredModels = priceTableModels.filter((model) => model.category === 'iPhone');

  const overview = [
    {
      label: 'Mẫu máy trong danh mục',
      value: buybackSeed.length,
      detail: 'Model có thể chọn khi lập phiếu',
      icon: Boxes,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Nhóm thiết bị',
      value: categories.size,
      detail: 'iPhone, iPad, MacBook, Watch…',
      icon: Smartphone,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Mẫu có bảng giá chi tiết',
      value: priceTableModels.length,
      detail: 'Có giá theo dung lượng và màu',
      icon: CircleDollarSign,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-red-700">TỔNG QUAN THU MUA</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Thu máy nhanh, rõ giá, đủ thông tin
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Bắt đầu phiếu thu mới, ghi nhận tình trạng thiết bị và gửi biên nhận cho nhóm
              Telegram.
            </p>
          </div>
          <Link
            href="/buyback"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <ClipboardList size={18} />
            Lập phiếu thu
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-600 sm:px-8">
          <BadgeCheck size={15} className="text-emerald-700" />
          Giá tham khảo dùng dữ liệu mẫu, chưa đồng bộ phần mềm quản lý
        </div>
      </section>

      <section aria-label="Tổng quan danh mục" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {overview.map(({ label, value, detail, icon: Icon, color }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">{label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{detail}</p>
              </div>
              <span className={`rounded-xl p-3 ${color}`}>
                <Icon size={20} />
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-950">Bảng giá iPhone đang cấu hình</h2>
              <p className="mt-1 text-sm text-slate-500">
                Khoảng giá máy 99% theo dung lượng và màu có trong seed
              </p>
            </div>
            <Link
              href="/prices"
              className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
            >
              Xem bảng giá <ArrowRight size={15} />
            </Link>
          </div>
          {featuredModels.length ? (
            <div className="divide-y divide-slate-100">
              {featuredModels.map((model) => (
                <div key={model.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{model.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{model.storage.join(' · ')}</p>
                  </div>
                  <p className="shrink-0 text-right text-sm font-bold text-slate-900">
                    {getPriceRange(model)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-slate-500">
              Chưa có mẫu máy nào được cấu hình bảng giá.
            </p>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-950">Bắt đầu một lượt thu máy</h2>
          <p className="mt-1 text-sm text-slate-500">Các bước cơ bản để lập phiếu tiếp nhận.</p>
          <ol className="mt-5 space-y-4">
            {[
              ['01', 'Chọn dòng máy', 'Tìm model, dung lượng và màu sắc.'],
              ['02', 'Ghi nhận tình trạng', 'Chọn nguồn máy, pin, lỗi và ảnh thực tế.'],
              ['03', 'Xác nhận phiếu', 'Kiểm tra khoản trừ rồi chép, in hoặc gửi Telegram.'],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-700">
                  {number}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/buyback"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-red-600"
          >
            Mở trang thu máy <ArrowRight size={16} />
          </Link>
        </article>
      </section>

      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
            <ClipboardList size={19} />
          </span>
          <div>
            <h2 className="font-bold text-slate-950">Lịch sử phiếu thu</h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Ứng dụng hiện chưa lưu phiếu thu vào cơ sở dữ liệu. Sau khi gửi, phiếu được chuyển qua
              Telegram nhưng chưa xuất hiện thành lịch sử trên dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
