import React, { useMemo, useState } from 'react';
import { BranchId, BranchInfo, PeriodId, ScreenId, Transaction } from '../types';
import { formatPlainNumber, formatSignedVND, formatVND, parseDigits } from '../utils/format';

interface OverviewScreenProps {
  branches: BranchInfo[];
  transactions: Transaction[];
  baselineDelta: {
    inflow: number;
    outflow: number;
    cashIn: number;
    transferIn: number;
  };
  onUpdateOpeningFund: (branchId: BranchId, amount: number) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenBranchLedger: (branchId: BranchId) => void;
}

export const OverviewScreen: React.FC<OverviewScreenProps> = ({
  branches,
  transactions,
  baselineDelta,
  onUpdateOpeningFund,
  onNavigate,
  onOpenBranchLedger,
}) => {
  const [period, setPeriod] = useState<PeriodId>('today');
  const [openingModalOpen, setOpeningModalOpen] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState<BranchId>('cs1');
  const [openingInput, setOpeningInput] = useState('51.920.000');

  const todayStats = useMemo(() => {
    const byBranch: Record<
      BranchId,
      { inflow: number; outflow: number; cashIn: number; transferIn: number }
    > = {
      cs1: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
      cs2: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
      cs3: { inflow: 0, outflow: 0, cashIn: 0, transferIn: 0 },
    };

    for (const tx of transactions) {
      const b = byBranch[tx.branchId];
      if (!b) continue;
      if (tx.type === 'thu') {
        b.inflow += tx.amount;
        if (tx.method === 'cash') b.cashIn += tx.amount;
        else b.transferIn += tx.amount;
      } else {
        b.outflow += tx.amount;
      }
    }

    const totalInflow = byBranch.cs1.inflow + byBranch.cs2.inflow + byBranch.cs3.inflow;
    const totalOutflow = byBranch.cs1.outflow + byBranch.cs2.outflow + byBranch.cs3.outflow;
    const totalCashIn = byBranch.cs1.cashIn + byBranch.cs2.cashIn + byBranch.cs3.cashIn;
    const totalTransferIn =
      byBranch.cs1.transferIn + byBranch.cs2.transferIn + byBranch.cs3.transferIn;

    return {
      byBranch,
      totalInflow,
      totalOutflow,
      totalCashIn,
      totalTransferIn,
      net: totalInflow - totalOutflow,
    };
  }, [transactions]);

  const totalOpeningFund = useMemo(
    () => branches.reduce((acc, b) => acc + b.openingFund, 0),
    [branches]
  );

  const currentSystemFund = totalOpeningFund + todayStats.net;

  const heroPeriodMetrics = useMemo(() => {
    if (period === 'today') {
      return {
        label: 'Dòng tiền ròng hôm nay',
        inflow: todayStats.totalInflow,
        outflow: todayStats.totalOutflow,
        net: todayStats.net,
        cash: todayStats.totalCashIn,
        transfer: todayStats.totalTransferIn,
      };
    }
    if (period === 'week') {
      const inflow = 312400000 + baselineDelta.inflow;
      const outflow = 118900000 + baselineDelta.outflow;
      return {
        label: 'Dòng tiền ròng tuần này',
        inflow,
        outflow,
        net: inflow - outflow,
        cash: 118200000 + baselineDelta.cashIn,
        transfer: 194200000 + baselineDelta.transferIn,
      };
    }
    const inflow = 1240000000 + baselineDelta.inflow;
    const outflow = 498200000 + baselineDelta.outflow;
    return {
      label: 'Dòng tiền ròng tháng 12',
      inflow,
      outflow,
      net: inflow - outflow,
      cash: 465000000 + baselineDelta.cashIn,
      transfer: 775000000 + baselineDelta.transferIn,
    };
  }, [period, todayStats, baselineDelta]);

  const handleOpenOpeningModal = () => {
    const branch = branches.find((b) => b.id === selectedBranchId) ?? branches[0];
    setOpeningInput(formatPlainNumber(branch.openingFund));
    setOpeningModalOpen(true);
  };

  const handleBranchSelectChange = (branchId: BranchId) => {
    setSelectedBranchId(branchId);
    const branch = branches.find((b) => b.id === branchId);
    if (branch) {
      setOpeningInput(formatPlainNumber(branch.openingFund));
    }
  };

  const handleSaveOpeningFund = (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = parseDigits(openingInput);
    onUpdateOpeningFund(selectedBranchId, numericVal);
    setOpeningModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Period Filter Chips */}
      <section aria-label="Bộ lọc thời gian" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'today' as PeriodId, label: 'Hôm nay · 01/12' },
          { id: 'week' as PeriodId, label: 'Tuần này' },
          { id: 'month' as PeriodId, label: 'Tháng 12' },
        ].map((item) => {
          const active = period === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(item.id)}
              className={`inline-flex items-center px-3 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </section>

      {/* Top Grid: Hero Card + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Hero Total Fund Card */}
        <section aria-label="Tổng quỹ toàn hệ thống" className="lg:col-span-7">
          <article className="h-full bg-light-primary text-light-on-primary rounded-xl p-6 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-primary-container">
                  Tổng quỹ 3 cơ sở hiện có
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary font-label text-label-sm whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    trending_up
                  </span>
                  <span>+12,4%</span>
                </span>
              </div>

              <p className="font-display text-display-lg-mobile text-light-on-primary tabular-nums">
                {formatVND(currentSystemFund)}
              </p>

              {/* Quỹ đầu tháng summary row */}
              <div className="flex items-center justify-between gap-2 bg-light-primary-container/70 rounded-md px-3 py-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="material-symbols-outlined text-[16px] text-light-on-primary-container shrink-0"
                    aria-hidden="true"
                  >
                    calendar_today
                  </span>
                  <span className="font-body text-body-sm text-light-on-primary-container whitespace-nowrap">
                    Quỹ đầu tháng:
                  </span>
                  <span className="font-label text-label-md text-light-on-primary tabular-nums truncate">
                    {formatVND(totalOpeningFund)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenOpeningModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-on-primary text-light-primary font-label text-label-sm transition-colors hover:bg-brand-cream shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    edit
                  </span>
                  <span>Nhập</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-light-on-primary/20">
                <div className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-primary-container">
                    Tổng thu
                  </span>
                  <span className="font-title text-title-md text-light-on-primary tabular-nums">
                    +{formatVND(heroPeriodMetrics.inflow)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-primary-container">
                    Tổng chi
                  </span>
                  <span className="font-title text-title-md text-light-on-primary tabular-nums">
                    -{formatVND(heroPeriodMetrics.outflow)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-on-primary/15">
                <div className="flex items-center gap-1">
                  <span
                    className="material-symbols-outlined text-[15px] text-light-on-primary-container"
                    aria-hidden="true"
                  >
                    payments
                  </span>
                  <span className="font-body text-body-sm text-light-on-primary-container">TM:</span>
                  <span className="font-label text-label-md text-light-on-primary tabular-nums">
                    {formatVND(heroPeriodMetrics.cash)}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-1">
                  <span
                    className="material-symbols-outlined text-[15px] text-light-on-primary-container"
                    aria-hidden="true"
                  >
                    account_balance
                  </span>
                  <span className="font-body text-body-sm text-light-on-primary-container">CK:</span>
                  <span className="font-label text-label-md text-light-on-primary tabular-nums">
                    {formatVND(heroPeriodMetrics.transfer)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Net Cash Flow Bar, Detailed Report Link & Alert on Desktop */}
        <section className="lg:col-span-5 flex flex-col gap-3 justify-between">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {heroPeriodMetrics.label}
              </span>
              <span
                className={`font-headline text-headline-md tabular-nums ${
                  heroPeriodMetrics.net >= 0 ? 'text-success' : 'text-light-error'
                }`}
              >
                {formatSignedVND(heroPeriodMetrics.net)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('voucher')}
              className="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors hover:bg-light-primary-container shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Ghi thu chi</span>
            </button>
          </article>

          {/* Link to Detailed Weekly / Monthly / Yearly Report */}
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="w-full text-left bg-light-surface-container-low border border-light-outline-variant/60 rounded-lg px-4 py-3.5 flex items-center justify-between gap-3 transition-colors hover:bg-light-surface-container"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0" aria-hidden="true">
                bar_chart
              </span>
              <span className="font-label text-label-lg text-light-on-surface truncate">
                Báo cáo Ngày · Tuần · Tháng · Năm
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0" aria-hidden="true">
              chevron_right
            </span>
          </button>

          {/* Price Alert Banner */}
          <button
            type="button"
            onClick={() => onNavigate('ingredients')}
            className="w-full text-left bg-warning-container text-on-warning-container rounded-lg p-4 flex items-center justify-between gap-3 border border-warning/20 hover:brightness-95 transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
                warning
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-label text-label-lg">2 nguyên liệu tăng giá tuần này</span>
                <span className="font-body text-body-sm">
                  Thịt nạc vai (+5.000đ/kg), Rau sống (+4.000đ/kg)
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined shrink-0" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>
      </div>

      {/* Branch Funds Breakdown */}
      <section aria-label="Quỹ theo từng cơ sở" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-light-on-surface">Quỹ từng cơ sở</h2>
          <button
            type="button"
            onClick={() => onNavigate('ledger')}
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Chi tiết thu chi
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {branches.map((branch) => {
            const bStats = todayStats.byBranch[branch.id];
            const currentBranchFund = branch.openingFund + bStats.inflow - bStats.outflow;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => onOpenBranchLedger(branch.id)}
                className="text-left bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col gap-3 transition-colors hover:bg-light-surface-container-low"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-md bg-light-surface-container flex items-center justify-center text-light-primary shrink-0">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        storefront
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-label text-label-lg text-light-on-surface truncate">
                        {branch.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        Đầu tháng 01/12:{' '}
                        <span className="tabular-nums font-label text-light-on-surface">
                          {formatVND(branch.openingFund)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-lg text-light-on-surface tabular-nums shrink-0 whitespace-nowrap">
                    {formatVND(currentBranchFund)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant/40">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="material-symbols-outlined text-[16px] text-success shrink-0" aria-hidden="true">
                      arrow_downward
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Thu:</span>
                    <span className="font-label text-label-md text-success tabular-nums truncate">
                      +{formatVND(bStats.inflow)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1 min-w-0">
                    <span className="material-symbols-outlined text-[16px] text-light-error shrink-0" aria-hidden="true">
                      arrow_upward
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Chi:</span>
                    <span className="font-label text-label-md text-light-error tabular-nums truncate">
                      -{formatVND(bStats.outflow)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-light-surface-container-low rounded-md px-3 py-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      Tiền mặt:
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface tabular-nums truncate">
                      {formatVND(bStats.cashIn)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1 min-w-0">
                    <span className="font-body text-body-sm text-light-on-surface-variant">CK:</span>
                    <span className="font-label text-label-sm text-light-on-surface tabular-nums truncate">
                      {formatVND(bStats.transferIn)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Modal: Nhập Quỹ đầu tháng */}
      {openingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="opening-fund-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpeningModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveOpeningFund}
            className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="opening-fund-title" className="font-title text-title-lg text-light-on-surface">
                Nhập Quỹ đầu tháng
              </h2>
              <button
                type="button"
                onClick={() => setOpeningModalOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="opening-branch-select"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Chọn cơ sở
                </label>
                <select
                  id="opening-branch-select"
                  value={selectedBranchId}
                  onChange={(e) => handleBranchSelectChange(e.target.value as BranchId)}
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="opening-amount-input"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Số quỹ ngày đầu tháng 01/12 (đ)
                </label>
                <input
                  id="opening-amount-input"
                  type="text"
                  inputMode="numeric"
                  value={openingInput}
                  onChange={(e) => setOpeningInput(e.target.value)}
                  onBlur={() => setOpeningInput(formatPlainNumber(parseDigits(openingInput)))}
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2.5 font-headline text-headline-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Lưu quỹ đầu tháng
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
