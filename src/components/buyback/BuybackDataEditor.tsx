'use client';

import { useState } from 'react';
import { Check, Database, Save, TriangleAlert } from 'lucide-react';
import type { BuybackRawData } from '@/lib/buyback-catalog';

type DataTab = 'may' | 'thuCu';

export function BuybackDataEditor({
  initialData,
  loadError,
}: {
  initialData: BuybackRawData;
  loadError: string;
}) {
  const [activeTab, setActiveTab] = useState<DataTab>('may');
  const [mayText, setMayText] = useState(() => JSON.stringify(initialData.may, null, 2));
  const [tradeText, setTradeText] = useState(() => JSON.stringify(initialData.thuCu, null, 2));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(loadError);

  async function save() {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const may = JSON.parse(mayText);
      const thuCu = JSON.parse(tradeText);
      if (!may?.bg?.sp || !may?.anh) throw new Error('JSON máy cần có cấu trúc bg.sp và anh.');
      if (!thuCu?.tc) throw new Error('JSON thu cũ cần có cấu trúc tc.');
      const response = await fetch('/api/buyback-data', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ may, thuCu }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể lưu dữ liệu.');
      setMessage('Đã lưu hai bộ dữ liệu. Tải lại các trang để xem giá mới.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Dữ liệu JSON không hợp lệ.');
    } finally {
      setSaving(false);
    }
  }

  const currentText = activeTab === 'may' ? mayText : tradeText;
  const setCurrentText = activeTab === 'may' ? setMayText : setTradeText;

  return (
    <section className="mx-auto max-w-6xl space-y-5 pb-10">
      <div>
        <p className="text-sm font-semibold text-red-700">CẤU HÌNH DANH MỤC</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Dữ liệu máy và giá thu</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Dán response JSON vào từng mục. Khi lưu thành công, dữ liệu sẽ được dùng chung cho trang thu máy và bảng giá.
        </p>
      </div>

      {error && (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <TriangleAlert className="mt-0.5 shrink-0" size={18} />
          <div><b>Chưa đọc được dữ liệu Supabase.</b><p className="mt-1 break-words">{error}</p></div>
        </div>
      )}
      {message && (
        <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <Check size={18} />{message}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('may')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'may' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
              API máy
            </button>
            <button onClick={() => setActiveTab('thuCu')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab === 'thuCu' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
              API thu cũ
            </button>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-slate-500"><Database size={15} /> Supabase · JSONB</span>
        </div>
        <div className="p-4">
          <label htmlFor="seed-json" className="mb-2 block text-sm font-semibold text-slate-700">
            {activeTab === 'may' ? 'Response API /api/may' : 'Response API /api/thu-cu'}
          </label>
          <textarea
            id="seed-json"
            value={currentText}
            onChange={(event) => setCurrentText(event.target.value)}
            spellCheck={false}
            className="min-h-[55vh] w-full resize-y rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-5 text-emerald-100 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">Kiểm tra JSON và cấu trúc trước khi lưu cả hai mục.</p>
            <button onClick={save} disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60">
              <Save size={16} />{saving ? 'Đang lưu…' : 'Lưu dữ liệu'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
