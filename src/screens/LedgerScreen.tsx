import React, { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { BranchId, BranchInfo, Transaction } from '../types';
import { formatVND } from '../utils/format';

interface LedgerScreenProps {
  branches: BranchInfo[];
  transactions: Transaction[];
  selectedBranch: 'all' | BranchId;
  onSelectBranch: (branch: 'all' | BranchId) => void;
  onCreateVoucher: (defaultBranch?: BranchId) => void;
}

export const LedgerScreen: React.FC<LedgerScreenProps> = ({
  branches,
  transactions,
  selectedBranch,
  onSelectBranch,
  onCreateVoucher,
}) => {
  const [previewTx, setPreviewTx] = useState<Transaction | null>(null);

  const branchNameMap = useMemo(() => {
    const map: Record<BranchId, { short: string; code: string }> = {
      cs1: { short: 'CS1 Cầu Giấy', code: 'CS1' },
      cs2: { short: 'CS2 Đống Đa', code: 'CS2' },
      cs3: { short: 'CS3 Bạch Mai', code: 'CS3' },
    };
    for (const b of branches) {
      map[b.id] = { short: b.shortName, code: b.code };
    }
    return map;
  }, [branches]);

  const filteredTransactions = useMemo(() => {
    if (selectedBranch === 'all') return transactions;
    return transactions.filter((tx) => tx.branchId === selectedBranch);
  }, [transactions, selectedBranch]);

  const summary = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    let cashIn = 0;
    let transferIn = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'thu') {
        inflow += tx.amount;
        if (tx.method === 'cash') cashIn += tx.amount;
        else transferIn += tx.amount;
      } else {
        outflow += tx.amount;
      }
    }
    return { inflow, outflow, cashIn, transferIn };
  }, [filteredTransactions]);

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Branch Selector Chips */}
      <section aria-label="Chọn cơ sở" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          aria-pressed={selectedBranch === 'all'}
          onClick={() => onSelectBranch('all')}
          className={`inline-flex items-center px-3 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
            selectedBranch === 'all'
              ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
          }`}
        >
          Tất cả ({branches.length})
        </button>
        {branches.map((branch) => {
          const active = selectedBranch === branch.id;
          return (
            <button
              key={branch.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectBranch(branch.id)}
              className={`inline-flex items-center px-3 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              {branch.shortName}
            </button>
          );
        })}
      </section>

      {/* Branch Summary + Quick Action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch">
        <section aria-label="Tóm tắt thu chi" className="lg:col-span-8 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-3">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Thu hôm nay
              </span>
              <span className="font-title text-title-md text-success tabular-nums whitespace-nowrap">
                +{formatVND(summary.inflow)}
              </span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Chi hôm nay
              </span>
              <span className="font-title text-title-md text-light-error tabular-nums whitespace-nowrap">
                -{formatVND(summary.outflow)}
              </span>
            </article>
          </div>

          <article className="bg-light-surface-container-low border border-light-outline-variant/50 rounded-lg px-3.5 py-3 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  payments
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Thu Tiền mặt
                </span>
                <span className="font-label text-label-lg text-light-on-surface tabular-nums whitespace-nowrap truncate">
                  {formatVND(summary.cashIn)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 border-l border-light-outline-variant/50 pl-3 min-w-0">
              <span className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-tertiary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  account_balance
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Chuyển khoản
                </span>
                <span className="font-label text-label-lg text-light-on-surface tabular-nums whitespace-nowrap truncate">
                  {formatVND(summary.transferIn)}
                </span>
              </div>
            </div>
          </article>
        </section>

        <div className="lg:col-span-4 flex items-center">
          <button
            type="button"
            onClick={() =>
              onCreateVoucher(selectedBranch === 'all' ? 'cs1' : selectedBranch)
            }
            className="w-full h-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full lg:rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg transition-colors hover:bg-light-primary-container active:scale-[0.99]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_circle
            </span>
            <span>Ghi phiếu thu / chi mới</span>
          </button>
        </div>
      </div>

      {/* Transaction History List */}
      <section aria-label="Nhật ký thu chi" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">
            Giao dịch hôm nay ({filteredTransactions.length})
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant">01/12/2026</span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-8 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[32px] text-light-outline">
              receipt_long
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Chưa có giao dịch nào tại cơ sở này hôm nay.
            </p>
            <button
              type="button"
              onClick={() =>
                onCreateVoucher(selectedBranch === 'all' ? 'cs1' : selectedBranch)
              }
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Ghi phiếu thu / chi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            {filteredTransactions.map((tx) => {
              const isThu = tx.type === 'thu';
              const branchLabel = branchNameMap[tx.branchId];
              const methodLabel = tx.method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản';

              return (
                <article
                  key={tx.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isThu
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-error-container text-light-on-error-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {tx.icon}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-label text-label-lg text-light-on-surface truncate">
                          {tx.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {isThu
                            ? `${branchLabel.short} · ${tx.time}`
                            : `${branchLabel.code} · ${methodLabel} · ${tx.time}`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-label text-label-md tabular-nums shrink-0 whitespace-nowrap ${
                        isThu ? 'text-success' : 'text-light-error'
                      }`}
                    >
                      {isThu ? '+' : '-'}
                      {formatVND(tx.amount)}
                    </span>
                  </div>

                  {!isThu && tx.proofUrl && (
                    <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/40">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {tx.method === 'cash' ? 'receipt_long' : 'qr_code_2'}
                        </span>
                        <span>
                          {tx.method === 'cash'
                            ? 'Ảnh hoá đơn · Đã đính kèm'
                            : 'Ảnh chuyển khoản · Đã đính kèm'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewTx(tx)}
                        className="font-label text-label-sm text-light-primary hover:underline px-2 py-1"
                      >
                        Xem ảnh
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Proof Photo Preview Modal */}
      {previewTx && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proof-preview-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewTx(null);
          }}
        >
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-primary uppercase">
                  {previewTx.method === 'cash' ? 'Ảnh hoá đơn' : 'Ảnh chuyển khoản'}
                </span>
                <h2 id="proof-preview-title" className="font-title text-title-lg text-light-on-surface">
                  {previewTx.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {branchNameMap[previewTx.branchId].short} · {previewTx.date} · {previewTx.time} · -
                  {formatVND(previewTx.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTx(null)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center shrink-0 hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {previewTx.note && (
              <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low rounded-md px-3 py-2">
                {previewTx.note}
              </p>
            )}

            <ResilientImage
              src={previewTx.proofUrl ?? ''}
              alt={`Chứng từ ${previewTx.title}`}
              fallbackIcon="receipt_long"
              fallbackLabel="Ảnh chứng từ đã lưu"
              className="w-full h-64 object-cover rounded-lg border border-light-outline-variant/60"
            />
          </div>
        </div>
      )}
    </div>
  );
};
