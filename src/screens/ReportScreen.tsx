import React, { useMemo, useState } from 'react';
import { WEEKLY_CHART_BARS } from '../data/initialData';
import { BranchId, BranchInfo, ReportPeriodId, Transaction } from '../types';
import { formatDateShort, formatSignedVND, formatTr, formatVND } from '../utils/format';

interface ReportScreenProps {
  branches: BranchInfo[];
  transactions: Transaction[];
  baselineDelta: {
    inflow: number;
    outflow: number;
    cashIn: number;
    transferIn: number;
    byBranch: Record<BranchId, { inflow: number; outflow: number }>;
  };
}

export const ReportScreen: React.FC<ReportScreenProps> = ({
  branches,
  transactions,
  baselineDelta,
}) => {
  const [period, setPeriod] = useState<ReportPeriodId>('week');
  const [startDate, setStartDate] = useState('2026-11-15');
  const [endDate, setEndDate] = useState('2026-12-01');
  const [appliedStart, setAppliedStart] = useState('2026-11-15');
  const [appliedEnd, setAppliedEnd] = useState('2026-12-01');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const liveTodayByBranch = useMemo(() => {
    const map: Record<BranchId, { inflow: number; outflow: number; cashIn: number; transferIn: number }> = {
      cs1: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
      cs2: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
      cs3: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
    };
    for (const tx of transactions) {
      const b = map[tx.branchId];
      if (!b) continue;
      if (tx.type === 'thu') {
        b.inflow += tx.amount;
        if (tx.method === 'cash') b.cashIn += tx.amount;
        else b.transferIn += tx.amount;
      } else {
        b.outflow += tx.amount;
      }
    }
    return map;
  }, [transactions]);

  const reportData = useMemo(() => {
    if (period === 'day') {
      const cs1In = liveTodayByBranch.cs1.inflow;
      const cs1Out = liveTodayByBranch.cs1.outflow;
      const cs2In = liveTodayByBranch.cs2.inflow;
      const cs2Out = liveTodayByBranch.cs2.outflow;
      const cs3In = liveTodayByBranch.cs3.inflow;
      const cs3Out = liveTodayByBranch.cs3.outflow;
      const inflow = cs1In + cs2In + cs3In;
      const outflow = cs1Out + cs2Out + cs3Out;
      const tm =
        liveTodayByBranch.cs1.cashIn +
        liveTodayByBranch.cs2.cashIn +
        liveTodayByBranch.cs3.cashIn;
      const ck =
        liveTodayByBranch.cs1.transferIn +
        liveTodayByBranch.cs2.transferIn +
        liveTodayByBranch.cs3.transferIn;
      return {
        label: 'Hôm nay · 01/12/2026',
        inflow,
        outflow,
        net: inflow - outflow,
        inflowSplit: `TM ${formatTr(tm)} · CK ${formatTr(ck)}`,
        cs1In,
        cs1Out,
        cs2In,
        cs2Out,
        cs3In,
        cs3Out,
      };
    }

    if (period === 'week') {
      const cs1In = 128400000 + baselineDelta.byBranch.cs1.inflow;
      const cs1Out = 46200000 + baselineDelta.byBranch.cs1.outflow;
      const cs2In = 104200000 + baselineDelta.byBranch.cs2.inflow;
      const cs2Out = 41500000 + baselineDelta.byBranch.cs2.outflow;
      const cs3In = 79800000 + baselineDelta.byBranch.cs3.inflow;
      const cs3Out = 31200000 + baselineDelta.byBranch.cs3.outflow;
      const inflow = 312400000 + baselineDelta.inflow;
      const outflow = 118900000 + baselineDelta.outflow;
      const tm = 118200000 + baselineDelta.cashIn;
      const ck = 194200000 + baselineDelta.transferIn;
      return {
        label: 'Tuần 48 · 25/11 – 01/12',
        inflow,
        outflow,
        net: inflow - outflow,
        inflowSplit: `TM ${formatTr(tm)} · CK ${formatTr(ck)}`,
        cs1In,
        cs1Out,
        cs2In,
        cs2Out,
        cs3In,
        cs3Out,
      };
    }

    if (period === 'month') {
      const inflow = 1240000000 + baselineDelta.inflow;
      const outflow = 498200000 + baselineDelta.outflow;
      const tm = 465000000 + baselineDelta.cashIn;
      const ck = 775000000 + baselineDelta.transferIn;
      return {
        label: 'Tháng 12/2026',
        inflow,
        outflow,
        net: inflow - outflow,
        inflowSplit: `TM ${formatTr(tm)} · CK ${formatTr(ck)}`,
        cs1In: 510000000 + baselineDelta.byBranch.cs1.inflow,
        cs1Out: 195000000 + baselineDelta.byBranch.cs1.outflow,
        cs2In: 420000000 + baselineDelta.byBranch.cs2.inflow,
        cs2Out: 172000000 + baselineDelta.byBranch.cs2.outflow,
        cs3In: 310000000 + baselineDelta.byBranch.cs3.inflow,
        cs3Out: 131200000 + baselineDelta.byBranch.cs3.outflow,
      };
    }

    if (period === 'year') {
      const inflow = 14480000000 + baselineDelta.inflow;
      const outflow = 5860000000 + baselineDelta.outflow;
      return {
        label: 'Năm 2026 · 12 tháng',
        inflow,
        outflow,
        net: inflow - outflow,
        inflowSplit: 'TM 5,4tỷ · CK 9,08tỷ',
        cs1In: 5950000000 + baselineDelta.byBranch.cs1.inflow,
        cs1Out: 2280000000 + baselineDelta.byBranch.cs1.outflow,
        cs2In: 4880000000 + baselineDelta.byBranch.cs2.inflow,
        cs2Out: 2010000000 + baselineDelta.byBranch.cs2.outflow,
        cs3In: 3650000000 + baselineDelta.byBranch.cs3.inflow,
        cs3Out: 1570000000 + baselineDelta.byBranch.cs3.outflow,
      };
    }

    // Custom date range
    const sd = new Date(appliedStart || '2026-11-15');
    const ed = new Date(appliedEnd || '2026-12-01');
    const days = Math.max(1, Math.round((ed.getTime() - sd.getTime()) / 86400000) + 1);
    const inflow = days * 44600000 + baselineDelta.inflow;
    const tm = Math.round(inflow * 0.38);
    const ck = inflow - tm;
    const outflow = days * 16980000 + baselineDelta.outflow;
    const cs1In = Math.round(inflow * 0.411);
    const cs1Out = Math.round(outflow * 0.388);
    const cs2In = Math.round(inflow * 0.334);
    const cs2Out = Math.round(outflow * 0.349);
    const cs3In = inflow - cs1In - cs2In;
    const cs3Out = outflow - cs1Out - cs2Out;

    return {
      label: `Tuỳ chỉnh · ${formatDateShort(appliedStart)} – ${formatDateShort(appliedEnd)} (${days} ngày)`,
      inflow,
      outflow,
      net: inflow - outflow,
      inflowSplit: `TM ${formatTr(tm)} · CK ${formatTr(ck)}`,
      cs1In,
      cs1Out,
      cs2In,
      cs2Out,
      cs3In,
      cs3Out,
    };
  }, [period, appliedStart, appliedEnd, liveTodayByBranch, baselineDelta]);

  const handlePresetClick = (days: number) => {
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

  const chartBars = useMemo(() => {
    if (period === 'day') {
      return [
        { label: '08h', inflowPct: 18, outflowPct: 35, inflowVal: '4,2tr', outflowVal: '6,8tr' },
        { label: '11h', inflowPct: 45, outflowPct: 14, inflowVal: '8,1tr', outflowVal: '2,4tr' },
        { label: '14h', inflowPct: 32, outflowPct: 10, inflowVal: '5,6tr', outflowVal: '1,2tr' },
        { label: '17h', inflowPct: 54, outflowPct: 16, inflowVal: '9,4tr', outflowVal: '2,1tr' },
        { label: '19h', inflowPct: 86, outflowPct: 12, inflowVal: '11,2tr', outflowVal: '1,1tr' },
        { label: '21h', inflowPct: 68, outflowPct: 8, inflowVal: '6,8tr', outflowVal: '0,85tr' },
        { label: '22h', inflowPct: 24, outflowPct: 4, inflowVal: '2,1tr', outflowVal: '0,4tr' },
      ];
    }
    if (period === 'month') {
      return [
        { label: 'T1', inflowPct: 70, outflowPct: 34, inflowVal: '275tr', outflowVal: '118tr' },
        { label: 'T2', inflowPct: 82, outflowPct: 38, inflowVal: '312tr', outflowVal: '124tr' },
        { label: 'T3', inflowPct: 76, outflowPct: 35, inflowVal: '298tr', outflowVal: '121tr' },
        { label: 'T4', inflowPct: 92, outflowPct: 41, inflowVal: '355tr', outflowVal: '135tr' },
        { label: 'M1', inflowPct: 60, outflowPct: 26, inflowVal: '180tr', outflowVal: '74tr' },
        { label: 'M2', inflowPct: 78, outflowPct: 33, inflowVal: '240tr', outflowVal: '98tr' },
        { label: 'M3', inflowPct: 88, outflowPct: 39, inflowVal: '310tr', outflowVal: '119tr' },
      ];
    }
    return WEEKLY_CHART_BARS;
  }, [period]);

  const branchCards = [
    {
      name: branches[0]?.name ?? 'CS1 — Cầu Giấy',
      inflow: reportData.cs1In,
      outflow: reportData.cs1Out,
    },
    {
      name: branches[1]?.name ?? 'CS2 — Đống Đa',
      inflow: reportData.cs2In,
      outflow: reportData.cs2Out,
    },
    {
      name: branches[2]?.name ?? 'CS3 — Bạch Mai',
      inflow: reportData.cs3In,
      outflow: reportData.cs3Out,
    },
  ];

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Segmented Period Switcher */}
      <section
        aria-label="Chọn kỳ báo cáo"
        className="flex items-center gap-1 bg-light-surface-container p-1 rounded-full overflow-x-auto no-scrollbar"
      >
        {[
          { id: 'day' as ReportPeriodId, label: 'Ngày' },
          { id: 'week' as ReportPeriodId, label: 'Tuần' },
          { id: 'month' as ReportPeriodId, label: 'Tháng' },
          { id: 'year' as ReportPeriodId, label: 'Năm' },
          { id: 'custom' as ReportPeriodId, label: 'Tuỳ chỉnh' },
        ].map((item) => {
          const active = period === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(item.id)}
              className={`flex-1 min-w-fit py-2 px-2.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </section>

      {/* Custom Date Range Panel */}
      {period === 'custom' && (
        <section
          aria-label="Chọn khoảng ngày tuỳ chỉnh"
          className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                date_range
              </span>
              <span className="font-label text-label-lg text-light-on-surface">
                Khoảng thời gian tuỳ chỉnh
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {[7, 14, 30].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handlePresetClick(days)}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm hover:bg-light-surface-container-high transition-colors"
                >
                  {days} ngày
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Từ ngày
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm px-3 py-2 focus:border-light-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Đến ngày
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm px-3 py-2 focus:border-light-primary focus:ring-0"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleApplyCustom}
            className="w-full py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors hover:bg-light-primary-container"
          >
            Áp dụng khoảng ngày
          </button>
        </section>
      )}

      {/* Period Label */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-lg text-light-on-surface">{reportData.label}</span>
        <span className="font-body text-body-sm text-light-on-surface-variant">3 cơ sở</span>
      </div>

      {/* Summary KPIs + Visual Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section aria-label="Tổng kết kỳ báo cáo" className="lg:col-span-5 flex flex-col gap-3">
          <article className="bg-light-primary text-light-on-primary rounded-xl p-5 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-primary-container">
              Dòng tiền ròng (Thu − Chi)
            </span>
            <span className="font-display text-display-lg-mobile text-light-on-primary tabular-nums">
              {formatSignedVND(reportData.net)}
            </span>
          </article>

          <div className="grid grid-cols-2 gap-3 flex-1">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col justify-between gap-1">
              <span className="font-body text-body-sm text-light-on-surface-variant">Tổng thu</span>
              <span className="font-title text-title-md text-success tabular-nums whitespace-nowrap">
                +{formatVND(reportData.inflow)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {reportData.inflowSplit}
              </span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col justify-between gap-1">
              <span className="font-body text-body-sm text-light-on-surface-variant">Tổng chi</span>
              <span className="font-title text-title-md text-light-error tabular-nums whitespace-nowrap">
                -{formatVND(reportData.outflow)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                100% có chứng từ
              </span>
            </article>
          </div>
        </section>

        {/* Visual Cash Flow Chart */}
        <section
          aria-label="Biểu đồ thu chi"
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 lg:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Biểu đồ Thu / Chi</h2>
              {hoveredBarIdx !== null && chartBars[hoveredBarIdx] ? (
                <p className="font-body text-body-sm text-light-primary tabular-nums">
                  {chartBars[hoveredBarIdx].label}: Thu {chartBars[hoveredBarIdx].inflowVal} · Chi{' '}
                  {chartBars[hoveredBarIdx].outflowVal}
                </p>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Chạm cột để xem chi tiết
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
                <span className="font-label text-label-sm text-light-on-surface-variant">Thu</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant" />
                <span className="font-label text-label-sm text-light-on-surface-variant">Chi</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4 border-b border-light-outline-variant/50 pb-2">
            {chartBars.map((bar, idx) => (
              <button
                key={bar.label}
                type="button"
                onMouseEnter={() => setHoveredBarIdx(idx)}
                onMouseLeave={() => setHoveredBarIdx(null)}
                onClick={() => setHoveredBarIdx(hoveredBarIdx === idx ? null : idx)}
                aria-label={`${bar.label}: Thu ${bar.inflowVal}, Chi ${bar.outflowVal}`}
                className={`flex flex-col items-center gap-1.5 h-full justify-end rounded-md py-1 transition-colors ${
                  hoveredBarIdx === idx ? 'bg-light-surface-container-low' : ''
                }`}
              >
                <div className="flex items-end gap-1 w-full justify-center h-28">
                  <span
                    className="w-2.5 sm:w-3.5 rounded-t-sm bg-light-primary transition-all"
                    style={{ height: `${bar.inflowPct}%` }}
                  />
                  <span
                    className="w-2.5 sm:w-3.5 rounded-t-sm bg-light-outline-variant transition-all"
                    style={{ height: `${bar.outflowPct}%` }}
                  />
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {bar.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Branch Performance + Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section aria-label="Hiệu quả từng cơ sở" className="lg:col-span-6 flex flex-col gap-2.5">
          <h2 className="font-title text-title-md text-light-on-surface">Chi tiết theo cơ sở</h2>
          <div className="flex flex-col gap-2.5">
            {branchCards.map((b) => {
              const net = b.inflow - b.outflow;
              return (
                <article
                  key={b.name}
                  className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="font-label text-label-lg text-light-on-surface truncate">
                      {b.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      Thu {formatTr(b.inflow)} · Chi {formatTr(b.outflow)}
                    </p>
                  </div>
                  <span
                    className={`font-label text-label-lg tabular-nums whitespace-nowrap ${
                      net >= 0 ? 'text-success' : 'text-light-error'
                    }`}
                  >
                    {formatSignedVND(net)}
                  </span>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Cơ cấu chi phí"
          className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 lg:p-5 flex flex-col gap-4"
        >
          <h2 className="font-title text-title-md text-light-on-surface">
            Cơ cấu chi nguyên liệu
          </h2>
          <div className="flex flex-col gap-3.5">
            {[
              { label: 'Thịt & Nem', pct: 54, color: 'bg-light-primary' },
              { label: 'Đồ khô & Bánh tráng', pct: 22, color: 'bg-light-secondary' },
              { label: 'GAS, Rau củ & Gia vị', pct: 24, color: 'bg-light-tertiary' },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex justify-between">
                  <span className="font-body text-body-sm text-light-on-surface">{row.label}</span>
                  <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                    {row.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full ${row.color} rounded-full`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
