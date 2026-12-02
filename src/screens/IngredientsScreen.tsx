import React, { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { IMG_HANDOVER_NEM } from '../data/initialData';
import { Ingredient, IngredientCategory, ReportPeriodId } from '../types';
import { formatDateShort, formatPlainNumber, formatVNDDong, parseDigits } from '../utils/format';

interface IngredientsScreenProps {
  ingredients: Ingredient[];
  categories: IngredientCategory[];
  supplierCount: number;
  onAddIngredient: (ingredient: Ingredient) => void;
  onAddCategory: (category: IngredientCategory) => void;
  onAddDeliveryEntry: (code: string, qty: string, date: string, imgUrl: string) => void;
  onUpdateIngredientPrice: (code: string, price: number) => void;
}

interface ReportMetricItem {
  code: string;
  name: string;
  qty: string;
  times: string;
  pct: number;
  color: string;
}

const REPORT_BASE: Record<
  Exclude<ReportPeriodId, 'custom'>,
  { label: string; count: string; value: string; items: ReportMetricItem[] }
> = {
  day: {
    label: 'Hôm nay · 01/12/2026',
    count: '12 lượt',
    value: '14.450.000 ₫',
    items: [
      { code: 'NL001', name: 'Nem', qty: '1.200 Cây', times: '1 lần', pct: 80, color: 'bg-light-primary' },
      { code: 'NL008', name: 'Phở - Bún', qty: '30 Kg', times: '1 lần', pct: 60, color: 'bg-light-secondary' },
      { code: 'NL002', name: 'Nộm', qty: '25 Kg', times: '1 lần', pct: 50, color: 'bg-light-tertiary' },
      { code: 'NL007', name: 'Sữa Đậu', qty: '40 Lít', times: '1 lần', pct: 40, color: 'bg-light-primary-container' },
      { code: 'NL005', name: 'Nước Chấm', qty: '30 Lít', times: '1 lần', pct: 35, color: 'bg-light-primary' },
      { code: 'NL015', name: 'Chả Ram Tôm', qty: '15 Túi', times: '1 lần', pct: 30, color: 'bg-light-secondary' },
      { code: 'NL004', name: 'Bánh Tráng', qty: '10 Túi', times: '1 lần', pct: 25, color: 'bg-light-tertiary' },
      { code: 'NL003', name: 'Ram Giòn', qty: '4 Túi', times: '1 lần', pct: 20, color: 'bg-light-primary' },
    ],
  },
  week: {
    label: 'Tuần 48 · 25/11 – 01/12',
    count: '48 lượt',
    value: '86.400.000 ₫',
    items: [
      { code: 'NL001', name: 'Nem', qty: '2.200 Cây', times: '2 lần', pct: 80, color: 'bg-light-primary' },
      { code: 'NL008', name: 'Phở - Bún', qty: '60 Kg', times: '2 lần', pct: 60, color: 'bg-light-secondary' },
      { code: 'NL002', name: 'Nộm', qty: '50 Kg', times: '2 lần', pct: 50, color: 'bg-light-tertiary' },
      { code: 'NL007', name: 'Sữa Đậu', qty: '80 Lít', times: '2 lần', pct: 40, color: 'bg-light-primary-container' },
      { code: 'NL005', name: 'Nước Chấm', qty: '60 Lít', times: '2 lần', pct: 35, color: 'bg-light-primary' },
      { code: 'NL015', name: 'Chả Ram Tôm', qty: '40 Túi', times: '1 lần', pct: 32, color: 'bg-light-secondary' },
      { code: 'NL004', name: 'Bánh Tráng', qty: '20 Túi', times: '1 lần', pct: 28, color: 'bg-light-tertiary' },
      { code: 'NL009', name: 'GAS', qty: '3 Bình', times: '1 lần', pct: 26, color: 'bg-light-primary' },
      { code: 'NL003', name: 'Ram Giòn', qty: '10 Túi', times: '1 lần', pct: 24, color: 'bg-light-secondary' },
      { code: 'NL006', name: 'Trà', qty: '6 Túi', times: '1 lần', pct: 20, color: 'bg-light-tertiary' },
      { code: 'NL014', name: 'Dầu ăn', qty: '4 can', times: '1 lần', pct: 18, color: 'bg-light-primary' },
      { code: 'NL010', name: 'Đường', qty: '15 Túi', times: '1 lần', pct: 15, color: 'bg-light-secondary' },
    ],
  },
  month: {
    label: 'Tháng 12/2026',
    count: '186 lượt',
    value: '348.200.000 ₫',
    items: [
      { code: 'NL001', name: 'Nem', qty: '4.300 Cây', times: '4 lần', pct: 80, color: 'bg-light-primary' },
      { code: 'NL008', name: 'Phở - Bún', qty: '240 Kg', times: '8 lần', pct: 60, color: 'bg-light-secondary' },
      { code: 'NL002', name: 'Nộm', qty: '150 Kg', times: '6 lần', pct: 50, color: 'bg-light-tertiary' },
      { code: 'NL007', name: 'Sữa Đậu', qty: '240 Lít', times: '6 lần', pct: 40, color: 'bg-light-primary-container' },
      { code: 'NL005', name: 'Nước Chấm', qty: '120 Lít', times: '4 lần', pct: 36, color: 'bg-light-primary' },
      { code: 'NL015', name: 'Chả Ram Tôm', qty: '115 Túi', times: '3 lần', pct: 34, color: 'bg-light-secondary' },
      { code: 'NL004', name: 'Bánh Tráng', qty: '80 Túi', times: '4 lần', pct: 30, color: 'bg-light-tertiary' },
      { code: 'NL003', name: 'Ram Giòn', qty: '28 Túi', times: '3 lần', pct: 28, color: 'bg-light-primary' },
      { code: 'NL009', name: 'GAS', qty: '5 Bình', times: '2 lần', pct: 26, color: 'bg-light-secondary' },
      { code: 'NL014', name: 'Dầu ăn', qty: '8 can', times: '2 lần', pct: 24, color: 'bg-light-tertiary' },
      { code: 'NL010', name: 'Đường', qty: '30 Túi', times: '2 lần', pct: 22, color: 'bg-light-primary' },
      { code: 'NL006', name: 'Trà', qty: '12 Túi', times: '2 lần', pct: 20, color: 'bg-light-secondary' },
      { code: 'NL016', name: 'Giấy in', qty: '2 thùng', times: '1 lần', pct: 18, color: 'bg-light-tertiary' },
      { code: 'NL011', name: 'Dầu Hào', qty: '2 thùng', times: '1 lần', pct: 16, color: 'bg-light-primary' },
      { code: 'NL012', name: 'Ngũ vị Hương', qty: '5 Túi', times: '1 lần', pct: 14, color: 'bg-light-secondary' },
      { code: 'NL013', name: 'Muối', qty: '10 Túi', times: '1 lần', pct: 12, color: 'bg-light-tertiary' },
    ],
  },
  year: {
    label: 'Năm 2026 · 12 tháng',
    count: '2.140 lượt',
    value: '4.180.000.000 ₫',
    items: [
      { code: 'NL001', name: 'Nem', qty: '51.600 Cây', times: '48 lần', pct: 80, color: 'bg-light-primary' },
      { code: 'NL008', name: 'Phở - Bún', qty: '2.880 Kg', times: '96 lần', pct: 60, color: 'bg-light-secondary' },
      { code: 'NL002', name: 'Nộm', qty: '1.800 Kg', times: '72 lần', pct: 50, color: 'bg-light-tertiary' },
      { code: 'NL007', name: 'Sữa Đậu', qty: '2.880 Lít', times: '72 lần', pct: 40, color: 'bg-light-primary-container' },
      { code: 'NL005', name: 'Nước Chấm', qty: '1.440 Lít', times: '48 lần', pct: 36, color: 'bg-light-primary' },
      { code: 'NL015', name: 'Chả Ram Tôm', qty: '1.380 Túi', times: '36 lần', pct: 34, color: 'bg-light-secondary' },
      { code: 'NL004', name: 'Bánh Tráng', qty: '960 Túi', times: '48 lần', pct: 30, color: 'bg-light-tertiary' },
      { code: 'NL003', name: 'Ram Giòn', qty: '336 Túi', times: '36 lần', pct: 28, color: 'bg-light-primary' },
      { code: 'NL009', name: 'GAS', qty: '60 Bình', times: '24 lần', pct: 26, color: 'bg-light-secondary' },
      { code: 'NL014', name: 'Dầu ăn', qty: '96 can', times: '24 lần', pct: 24, color: 'bg-light-tertiary' },
      { code: 'NL010', name: 'Đường', qty: '360 Túi', times: '24 lần', pct: 22, color: 'bg-light-primary' },
      { code: 'NL006', name: 'Trà', qty: '144 Túi', times: '24 lần', pct: 20, color: 'bg-light-secondary' },
      { code: 'NL016', name: 'Giấy in', qty: '24 thùng', times: '12 lần', pct: 18, color: 'bg-light-tertiary' },
      { code: 'NL011', name: 'Dầu Hào', qty: '24 thùng', times: '12 lần', pct: 16, color: 'bg-light-primary' },
      { code: 'NL012', name: 'Ngũ vị Hương', qty: '60 Túi', times: '12 lần', pct: 14, color: 'bg-light-secondary' },
      { code: 'NL013', name: 'Muối', qty: '120 Túi', times: '12 lần', pct: 12, color: 'bg-light-tertiary' },
    ],
  },
};

export const IngredientsScreen: React.FC<IngredientsScreenProps> = ({
  ingredients,
  categories,
  supplierCount,
  onAddIngredient,
  onAddCategory,
  onAddDeliveryEntry,
  onUpdateIngredientPrice,
}) => {
  const [reportPeriod, setReportPeriod] = useState<ReportPeriodId>('month');
  const [startDate, setStartDate] = useState('2026-11-15');
  const [endDate, setEndDate] = useState('2026-12-01');
  const [appliedStart, setAppliedStart] = useState('2026-11-15');
  const [appliedEnd, setAppliedEnd] = useState('2026-12-01');

  const [activeCat, setActiveCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [fullReportModalOpen, setFullReportModalOpen] = useState(false);
  const [addIngModalOpen, setAddIngModalOpen] = useState(false);
  const [addCatModalOpen, setAddCatModalOpen] = useState(false);
  const [historyCode, setHistoryCode] = useState<string | null>(null);
  const [lightboxEntry, setLightboxEntry] = useState<{
    caption: string;
    img: string;
  } | null>(null);
  const [editingPriceCode, setEditingPriceCode] = useState<string | null>(null);
  const [editingPriceVal, setEditingPriceVal] = useState('');

  // Add ingredient state
  const [newCode, setNewCode] = useState('NL017');
  const [newName, setNewName] = useState('');
  const [newCatKey, setNewCatKey] = useState('giavi');
  const [newUnit, setNewUnit] = useState('Can');
  const [newPrice, setNewPrice] = useState('');
  const [newUseUnit, setNewUseUnit] = useState('5 Lít');
  const [newSupplier, setNewSupplier] = useState('');

  // Add category state
  const [newCatName, setNewCatName] = useState('');

  // Quick add delivery state
  const [histQty, setHistQty] = useState('');
  const [histDate, setHistDate] = useState('01/12/2026');
  const [histPhotoUrl, setHistPhotoUrl] = useState(IMG_HANDOVER_NEM);
  const [histPhotoName, setHistPhotoName] = useState('');

  const currentReport = useMemo(() => {
    if (reportPeriod !== 'custom') {
      return REPORT_BASE[reportPeriod];
    }
    const sd = new Date(appliedStart || '2026-11-15');
    const ed = new Date(appliedEnd || '2026-12-01');
    const days = Math.max(1, Math.round((ed.getTime() - sd.getTime()) / 86400000) + 1);
    const ratio = days / 30;
    const count = Math.max(1, Math.round(186 * ratio));
    const value = formatVNDDong(348200000 * ratio);
    const items = REPORT_BASE.month.items.map((it) => {
      const qParts = it.qty.split(' ');
      const rawNum = parseFloat(qParts[0].replace(/\./g, '')) || 1;
      const unit = qParts.slice(1).join(' ');
      const tNum = parseInt(it.times, 10) || 1;
      const scaledQty = Math.max(1, Math.round(rawNum * ratio));
      return {
        ...it,
        qty: `${formatPlainNumber(scaledQty)} ${unit}`,
        times: `${Math.max(1, Math.round(tNum * ratio))} lần`,
      };
    });
    return {
      label: `${formatDateShort(appliedStart)} – ${formatDateShort(appliedEnd)} (${days} ngày)`,
      count: `${count} lượt`,
      value,
      items,
    };
  }, [reportPeriod, appliedStart, appliedEnd]);

  const handleIngPreset = (days: number) => {
    const end = new Date('2026-12-01');
    const start = new Date(end);
    start.setDate(end.getDate() - (days - 1));
    const s = start.toISOString().slice(0, 10);
    const e = end.toISOString().slice(0, 10);
    setStartDate(s);
    setEndDate(e);
    setAppliedStart(s);
    setAppliedEnd(e);
  };

  const handleApplyCustom = () => {
    let s = startDate || '2026-11-15';
    let e = endDate || '2026-12-01';
    if (new Date(e) < new Date(s)) {
      const tmp = s;
      s = e;
      e = tmp;
      setStartDate(s);
      setEndDate(e);
    }
    setAppliedStart(s);
    setAppliedEnd(e);
  };

  const filteredIngredients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ingredients.filter((item) => {
      const catMatch = activeCat === 'all' || item.catKey === activeCat;
      const searchMatch =
        !q ||
        `${item.code} ${item.name} ${item.catLabel} ${item.supplier}`
          .toLowerCase()
          .includes(q);
      return catMatch && searchMatch;
    });
  }, [ingredients, activeCat, searchQuery]);

  const activeHistoryIngredient = useMemo(
    () => ingredients.find((i) => i.code === historyCode) ?? null,
    [ingredients, historyCode]
  );

  const handleSaveNewIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categories.find((c) => c.key === newCatKey) ?? categories[0];
    const code = newCode.trim() || `NL0${ingredients.length + 1}`;
    const name = newName.trim() || 'Nguyên liệu mới';
    const priceNum = parseDigits(newPrice);

    onAddIngredient({
      code,
      name,
      catKey: cat.key,
      catLabel: cat.label,
      spec: `Định lượng: ${newUseUnit.trim() || newUnit.trim() || '1'}`,
      supplier: newSupplier.trim() || 'Cơ sở 1',
      purchaseUnit: newUnit.trim() || 'Túi',
      usageUnit: newUseUnit.trim() || newUnit.trim() || 'Túi',
      price: priceNum > 0 ? priceNum : null,
      lastDeliveryDate: 'Chưa nhập',
      lastDeliveryQty: '',
      entries: [],
    });

    setNewCode(`NL0${ingredients.length + 2}`);
    setNewName('');
    setNewPrice('');
    setNewSupplier('');
    setAddIngModalOpen(false);
  };

  const handleSaveNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newCatName.trim();
    if (!label) return;
    onAddCategory({
      key: `cat-${Date.now()}`,
      label,
    });
    setNewCatName('');
    setAddCatModalOpen(false);
  };

  const handleHistPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHistPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setHistPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!historyCode) return;
    const qty = histQty.trim() || '100 ĐV';
    const date = histDate.trim() || '01/12/2026';
    onAddDeliveryEntry(historyCode, qty, date, histPhotoUrl);
    setHistQty('');
    setHistPhotoName('');
    setHistPhotoUrl(IMG_HANDOVER_NEM);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Sheet Summary KPIs */}
      <section aria-label="Tổng quan nguyên liệu" className="grid grid-cols-3 gap-2.5 lg:gap-4">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3 lg:p-4 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">Nguyên liệu</span>
          <span className="font-headline text-headline-md text-light-primary tabular-nums">
            {ingredients.length}
          </span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3 lg:p-4 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">Danh mục</span>
          <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {categories.length}
          </span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3 lg:p-4 flex flex-col gap-1">
          <span className="font-body text-body-sm text-light-on-surface-variant">Đầu mối</span>
          <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {supplierCount}
          </span>
        </article>
      </section>

      {/* Ingredient Import Quantity Report */}
      <section
        aria-label="Báo cáo số lượng nhập nguyên liệu"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 lg:p-5 flex flex-col gap-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
              bar_chart
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">
              Báo cáo số lượng nhập
            </h2>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {currentReport.label}
          </span>
        </div>

        {/* Period Switcher */}
        <div
          role="group"
          aria-label="Chọn kỳ báo cáo nhập nguyên liệu"
          className="flex items-center gap-1 bg-light-surface-container p-1 rounded-full overflow-x-auto no-scrollbar"
        >
          {[
            { id: 'day' as ReportPeriodId, label: 'Ngày' },
            { id: 'week' as ReportPeriodId, label: 'Tuần' },
            { id: 'month' as ReportPeriodId, label: 'Tháng' },
            { id: 'year' as ReportPeriodId, label: 'Năm' },
            { id: 'custom' as ReportPeriodId, label: 'Tuỳ chỉnh' },
          ].map((item) => {
            const active = reportPeriod === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setReportPeriod(item.id)}
                className={`flex-1 min-w-fit py-1.5 px-2 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Custom Date Range Panel */}
        {reportPeriod === 'custom' && (
          <div className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-md p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface">
                Chọn khoảng ngày
              </span>
              <div className="flex items-center gap-1.5">
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleIngPreset(d)}
                    className="px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container"
                  >
                    {d} ngày
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Từ ngày
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-sm px-2.5 py-1.5"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Đến ngày
                </span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-sm px-2.5 py-1.5"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={handleApplyCustom}
              className="w-full py-2 px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
            >
              Áp dụng khoảng ngày
            </button>
          </div>
        )}

        {/* Summary Strip */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-light-surface-container-low rounded-md p-3 flex flex-col gap-0.5">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tổng lượt nhập
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {currentReport.count}
            </span>
          </div>
          <div className="bg-light-surface-container-low rounded-md p-3 flex flex-col gap-0.5">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tổng chi nhập hàng
            </span>
            <span className="font-title text-title-md text-light-primary tabular-nums">
              {currentReport.value}
            </span>
          </div>
        </div>

        {/* Top 4 Imported Quantities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {currentReport.items.slice(0, 4).map((it) => (
            <div key={it.code} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  {it.name} ({it.code})
                </span>
                <span className="font-label text-label-md text-light-primary tabular-nums whitespace-nowrap">
                  {it.qty} · {it.times}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div className={`h-full ${it.color} rounded-full`} style={{ width: `${it.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFullReportModalOpen(true)}
          className="w-full py-2.5 px-4 rounded-full bg-light-surface-container text-light-primary font-label text-label-md transition-colors hover:bg-light-surface-container-high"
        >
          Xem chi tiết {currentReport.items.length} nguyên liệu
        </button>
      </section>

      {/* Searchbar & Action Buttons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-7">
          <div
            role="search"
            className="w-full relative flex items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3.5 py-2.5 focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-light-outline text-[20px] mr-2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              aria-label="Tìm nguyên liệu"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã NL, tên nguyên liệu, nhà cung cấp..."
              className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setAddIngModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_circle
            </span>
            <span>Thêm nguyên liệu</span>
          </button>
          <button
            type="button"
            onClick={() => setAddCatModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline-variant font-label text-label-md transition-colors hover:bg-light-surface-container-highest whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              create_new_folder
            </span>
            <span>Thêm danh mục</span>
          </button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <section aria-label="Nhóm nguyên liệu" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          aria-pressed={activeCat === 'all'}
          onClick={() => setActiveCat('all')}
          className={`inline-flex items-center px-3 py-2 rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
            activeCat === 'all'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
          }`}
        >
          Tất cả ({ingredients.length})
        </button>
        {categories.map((cat) => {
          const active = activeCat === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveCat(cat.key)}
              className={`inline-flex items-center px-3 py-2 rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </section>

      {/* Ingredient Price Cards */}
      <section aria-label="Bảng giá cập nhật" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">
            Danh mục nguyên liệu nhập ({filteredIngredients.length})
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Theo bảng chuẩn
          </span>
        </div>

        {filteredIngredients.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-light-outline">
              inventory_2
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Không tìm thấy nguyên liệu phù hợp.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredIngredients.map((item) => {
              const subtitleParts: string[] = [];
              if (item.spec) subtitleParts.push(item.spec);
              if (item.supplier) subtitleParts.push(`NCC: ${item.supplier}`);
              if (!item.spec && !item.supplier) {
                subtitleParts.push(`ĐV mua: ${item.purchaseUnit} · ĐV dùng: ${item.usageUnit}`);
              } else if (!item.supplier) {
                subtitleParts.push(`ĐV dùng: ${item.usageUnit}`);
              }

              return (
                <article
                  key={item.code}
                  className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-mono-sm text-light-primary bg-light-surface-container px-2 py-0.5 rounded-sm shrink-0">
                          {item.code}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </h3>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {subtitleParts.join(' · ')}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm shrink-0">
                      {item.catLabel}
                    </span>
                  </div>

                  {/* Price row (supports inline updating missing/existing price) */}
                  <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/40 gap-2">
                    {editingPriceCode === item.code ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editingPriceVal}
                          onChange={(e) => setEditingPriceVal(e.target.value)}
                          placeholder="Nhập giá ₫"
                          className="w-32 bg-light-surface-container-low border border-light-primary rounded-md px-2 py-1 font-label text-label-md text-light-on-surface tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = parseDigits(editingPriceVal);
                            if (val > 0) onUpdateIngredientPrice(item.code, val);
                            setEditingPriceCode(null);
                          }}
                          className="px-2.5 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceCode(null)}
                          className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm"
                        >
                          Huỷ
                        </button>
                      </div>
                    ) : item.price !== null ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceCode(item.code);
                          setEditingPriceVal(formatPlainNumber(item.price!));
                        }}
                        title="Nhấn để cập nhật đơn giá"
                        className="text-left group inline-flex items-baseline gap-1"
                      >
                        <span className="font-title text-title-lg text-light-primary tabular-nums group-hover:underline">
                          {formatVNDDong(item.price)}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          / {item.purchaseUnit}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceCode(item.code);
                          setEditingPriceVal('');
                        }}
                        className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm hover:brightness-95 transition-all"
                      >
                        Chưa nhập giá · Nhập ngay
                      </button>
                    )}

                    <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                      ĐV dùng: {item.usageUnit}
                    </span>
                  </div>

                  {/* Delivery count & Handover Photo button */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setHistoryCode(item.code)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setHistoryCode(item.code);
                      }
                    }}
                    className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40 cursor-pointer hover:bg-light-surface-container-low rounded-md px-1 py-1 -mx-1 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-primary font-label text-label-sm shrink-0">
                        {item.entries.length} lần/tháng
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums truncate">
                        {item.lastDeliveryQty
                          ? `${item.lastDeliveryDate} · ${item.lastDeliveryQty}`
                          : item.lastDeliveryDate}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        photo_camera
                      </span>
                      <span>Ảnh bàn giao</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal: Thêm nguyên liệu mới */}
      {addIngModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-ing-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddIngModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveNewIngredient}
            className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="add-ing-title" className="font-title text-title-lg text-light-on-surface">
                Thêm nguyên liệu mới
              </h2>
              <button
                type="button"
                onClick={() => setAddIngModalOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-ing-code" className="font-label text-label-sm text-light-on-surface-variant">
                    Mã NL
                  </label>
                  <input
                    id="new-ing-code"
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-mono text-mono-sm text-light-on-surface"
                  />
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label htmlFor="new-ing-name" className="font-label text-label-sm text-light-on-surface-variant">
                    Tên nguyên liệu
                  </label>
                  <input
                    id="new-ing-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="VD: Tương ớt xay"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-ing-cat" className="font-label text-label-sm text-light-on-surface-variant">
                    Danh mục
                  </label>
                  <select
                    id="new-ing-cat"
                    value={newCatKey}
                    onChange={(e) => setNewCatKey(e.target.value)}
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface"
                  >
                    {categories.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-ing-unit" className="font-label text-label-sm text-light-on-surface-variant">
                    ĐV mua
                  </label>
                  <input
                    id="new-ing-unit"
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-ing-price" className="font-label text-label-sm text-light-on-surface-variant">
                    Giá nhập (₫)
                  </label>
                  <input
                    id="new-ing-price"
                    type="text"
                    inputMode="numeric"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="145.000"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-ing-use-unit" className="font-label text-label-sm text-light-on-surface-variant">
                    Định lượng / ĐV dùng
                  </label>
                  <input
                    id="new-ing-use-unit"
                    type="text"
                    value={newUseUnit}
                    onChange={(e) => setNewUseUnit(e.target.value)}
                    placeholder="5 Lít"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="new-ing-supplier" className="font-label text-label-sm text-light-on-surface-variant">
                  Nhà cung cấp
                </label>
                <input
                  id="new-ing-supplier"
                  type="text"
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  placeholder="VD: Cơ sở 1"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Lưu nguyên liệu mới
            </button>
          </form>
        </div>
      )}

      {/* Modal: Thêm danh mục mới */}
      {addCatModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-cat-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddCatModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveNewCategory}
            className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="add-cat-title" className="font-title text-title-lg text-light-on-surface">
                Thêm danh mục mới
              </h2>
              <button
                type="button"
                onClick={() => setAddCatModalOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="new-cat-name" className="font-label text-label-sm text-light-on-surface-variant">
                Tên danh mục mới
              </label>
              <input
                id="new-cat-name"
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="VD: Bao bì & Hộp mang về"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Lưu danh mục mới
            </button>
          </form>
        </div>
      )}

      {/* Modal: Lịch sử nhập trong tháng & Ảnh bàn giao */}
      {activeHistoryIngredient && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hist-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setHistoryCode(null);
              setLightboxEntry(null);
            }
          }}
        >
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-light-primary bg-light-surface-container px-2 py-0.5 rounded-sm w-fit">
                  {activeHistoryIngredient.code}
                </span>
                <h2 id="hist-modal-title" className="font-title text-title-lg text-light-on-surface">
                  {activeHistoryIngredient.name} — Nhập trong tháng
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Tổng {activeHistoryIngredient.entries.length} lần nhập kèm ảnh bàn giao
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHistoryCode(null);
                  setLightboxEntry(null);
                }}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center shrink-0 hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {lightboxEntry && (
              <div className="flex flex-col gap-2 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {lightboxEntry.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxEntry(null)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Thu gọn
                  </button>
                </div>
                <ResilientImage
                  src={lightboxEntry.img}
                  alt={lightboxEntry.caption}
                  fallbackIcon="photo_camera"
                  className="w-full h-44 object-cover rounded-md border border-light-outline-variant/60"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              {activeHistoryIngredient.entries.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant py-2">
                  Chưa có lần nhập nào trong tháng.
                </p>
              ) : (
                activeHistoryIngredient.entries.map((entry, idx) => {
                  const lanNum = activeHistoryIngredient.entries.length - idx;
                  return (
                    <div
                      key={entry.id}
                      className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-md p-3 flex items-center justify-between gap-2"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                            Lần {lanNum}
                          </span>
                          <span className="font-label text-label-md text-light-on-surface tabular-nums">
                            {entry.qty}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          Ngày: {entry.date} · {entry.time}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxEntry({
                            caption: `Lần ${lanNum} · ${entry.date} · ${entry.qty}`,
                            img: entry.img,
                          })
                        }
                        aria-label={`Xem ảnh bàn giao lần ${lanNum}`}
                        className="shrink-0 rounded-md overflow-hidden border border-light-outline-variant/60 bg-light-surface-container-lowest p-0.5 hover:border-light-primary transition-colors"
                      >
                        <ResilientImage
                          src={entry.img}
                          alt={`Ảnh bàn giao lần ${lanNum}`}
                          fallbackIcon="photo_camera"
                          className="w-12 h-12 rounded object-cover"
                        />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Add Monthly Delivery */}
            <form
              onSubmit={handleSaveDelivery}
              className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col gap-2.5"
            >
              <span className="font-label text-label-md text-light-on-surface">
                Ghi nhận lần nhập mới
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={histQty}
                  onChange={(e) => setHistQty(e.target.value)}
                  placeholder="VD: 500 Cây"
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-sm text-light-on-surface"
                />
                <input
                  type="text"
                  value={histDate}
                  onChange={(e) => setHistDate(e.target.value)}
                  placeholder="01/12/2026"
                  className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-2.5 py-2 font-body text-body-sm text-light-on-surface"
                />
              </div>
              <label className="flex items-center justify-between gap-2 bg-light-surface-container-lowest border border-dashed border-light-primary/60 rounded-md px-3 py-2 cursor-pointer hover:bg-light-surface-container">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary truncate">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    add_a_photo
                  </span>
                  <span className="truncate">{histPhotoName || 'Chọn ảnh bàn giao'}</span>
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleHistPhotoUpload}
                  className="sr-only"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                  Bắt buộc
                </span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
              >
                Lưu lần nhập &amp; ảnh bàn giao
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Báo cáo số lượng nhập đầy đủ */}
      {fullReportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ing-rep-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullReportModalOpen(false);
          }}
        >
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <h2 id="ing-rep-modal-title" className="font-title text-title-lg text-light-on-surface">
                  Số lượng nhập ({currentReport.items.length} NL)
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {currentReport.label} · {currentReport.count}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFullReportModalOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center shrink-0 hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {currentReport.items.map((it) => (
                <div
                  key={it.code}
                  className="flex items-center justify-between gap-2 bg-light-surface-container-low rounded-md px-3 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-mono-sm text-light-primary shrink-0">
                      {it.code}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface truncate">
                      {it.name}
                    </span>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
                    {it.qty} · {it.times}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
