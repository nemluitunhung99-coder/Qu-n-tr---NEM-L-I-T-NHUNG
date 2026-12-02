import React, { useState } from 'react';
import { IMG_HANDOVER_NEM } from '../data/initialData';
import { BranchId, BranchInfo, PaymentMethod, Transaction, TransactionType } from '../types';
import { formatPlainNumber, parseDigits } from '../utils/format';

interface VoucherScreenProps {
  branches: BranchInfo[];
  defaultBranch: BranchId;
  onSaveTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

export const VoucherScreen: React.FC<VoucherScreenProps> = ({
  branches,
  defaultBranch,
  onSaveTransaction,
  onCancel,
}) => {
  const [txType, setTxType] = useState<TransactionType>('chi');
  const [branchId, setBranchId] = useState<BranchId>(defaultBranch);
  const [amountInput, setAmountInput] = useState('3.820.000');
  const [noteInput, setNoteInput] = useState('Nhập 35kg thịt vai & mỡ — Lò Thịt Minh Tâm');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [proofDataUrl, setProofDataUrl] = useState<string>('');
  const [proofFileName, setProofFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleTypeChange = (nextType: TransactionType) => {
    setTxType(nextType);
    setErrorMsg('');
    if (nextType === 'thu' && noteInput === 'Nhập 35kg thịt vai & mỡ — Lò Thịt Minh Tâm') {
      setNoteInput(method === 'cash' ? 'Thu Tiền mặt cuối ca' : 'Thu Chuyển khoản cuối ca');
    } else if (
      nextType === 'chi' &&
      (noteInput === 'Thu Tiền mặt cuối ca' || noteInput === 'Thu Chuyển khoản cuối ca')
    ) {
      setNoteInput('Nhập 35kg thịt vai & mỡ — Lò Thịt Minh Tâm');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofFileName(file.name);
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseDigits(amountInput);
    if (numericAmount <= 0) {
      setErrorMsg('Vui lòng nhập số tiền hợp lệ lớn hơn 0 đ.');
      return;
    }
    const cleanNote = noteInput.trim();
    if (!cleanNote) {
      setErrorMsg('Vui lòng nhập nội dung chi / thu.');
      return;
    }

    if (txType === 'chi' && !proofDataUrl) {
      setErrorMsg(
        method === 'cash'
          ? 'Chi tiền mặt bắt buộc đính kèm ảnh hoá đơn. Vui lòng chọn ảnh hoặc dùng ảnh mẫu.'
          : 'Chi chuyển khoản bắt buộc đính kèm ảnh màn hình giao dịch.'
      );
      return;
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    onSaveTransaction({
      branchId,
      type: txType,
      method,
      amount: numericAmount,
      title:
        txType === 'thu'
          ? method === 'cash'
            ? 'Thu Tiền mặt'
            : 'Thu Chuyển khoản'
          : cleanNote.split('—')[0].trim(),
      note: cleanNote,
      time: `${hh}:${mm}`,
      date: '01/12/2026',
      icon:
        txType === 'thu'
          ? method === 'cash'
            ? 'payments'
            : 'account_balance'
          : method === 'cash'
            ? 'receipt_long'
            : 'local_shipping',
      proofUrl: txType === 'chi' ? proofDataUrl : undefined,
      proofType: txType === 'chi' ? (method === 'cash' ? 'invoice' : 'transfer') : undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl mx-auto w-full flex flex-col gap-4"
    >
      {/* Transaction Type Toggle */}
      <section
        aria-label="Loại giao dịch"
        className="grid grid-cols-2 gap-2 bg-light-surface-container p-1 rounded-full"
      >
        <button
          type="button"
          aria-pressed={txType === 'chi'}
          onClick={() => handleTypeChange('chi')}
          className={`py-2 px-3 rounded-full font-label text-label-md transition-colors ${
            txType === 'chi'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Phiếu Chi
        </button>
        <button
          type="button"
          aria-pressed={txType === 'thu'}
          onClick={() => handleTypeChange('thu')}
          className={`py-2 px-3 rounded-full font-label text-label-md transition-colors ${
            txType === 'thu'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Phiếu Thu
        </button>
      </section>

      {/* Branch Selector */}
      <section aria-label="Chọn cơ sở" className="flex flex-col gap-2">
        <span className="font-label text-label-md text-light-on-surface">Cơ sở thực hiện</span>
        <div className="grid grid-cols-3 gap-2">
          {branches.map((branch) => {
            const active = branchId === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                aria-pressed={active}
                onClick={() => setBranchId(branch.id)}
                className={`py-2.5 px-2 rounded-md font-label text-label-sm transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {branch.shortName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Amount & Description */}
      <section
        aria-label="Thông tin số tiền"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="amount-input"
            className="font-label text-label-md text-light-on-surface-variant"
          >
            Số tiền (đ)
          </label>
          <input
            id="amount-input"
            type="text"
            inputMode="numeric"
            value={amountInput}
            onChange={(e) => {
              setAmountInput(e.target.value);
              setErrorMsg('');
            }}
            onBlur={() => setAmountInput(formatPlainNumber(parseDigits(amountInput)))}
            className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2.5 font-headline text-headline-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="note-input"
            className="font-label text-label-md text-light-on-surface-variant"
          >
            Nội dung chi / thu
          </label>
          <input
            id="note-input"
            type="text"
            value={noteInput}
            onChange={(e) => {
              setNoteInput(e.target.value);
              setErrorMsg('');
            }}
            placeholder={
              txType === 'chi'
                ? 'VD: Nhập thịt, rau sống, tiền gas...'
                : 'VD: Doanh thu ca tối, thu tiền mặt...'
            }
            className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
      </section>

      {/* Payment Method */}
      <section aria-label="Hình thức thanh toán" className="flex flex-col gap-2">
        <span className="font-label text-label-md text-light-on-surface">
          Hình thức thanh toán
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={method === 'cash'}
            onClick={() => setMethod('cash')}
            className={`flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg font-label text-label-md transition-colors ${
              method === 'cash'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              payments
            </span>
            <span>Tiền mặt</span>
          </button>
          <button
            type="button"
            aria-pressed={method === 'transfer'}
            onClick={() => setMethod('transfer')}
            className={`flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg font-label text-label-md transition-colors ${
              method === 'transfer'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              account_balance
            </span>
            <span>Chuyển khoản</span>
          </button>
        </div>
      </section>

      {/* Mandatory Proof Upload Section (Phiếu Chi only) */}
      {txType === 'chi' && (
        <section aria-label="Chứng từ bắt buộc" className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              {method === 'cash' ? 'Ảnh hoá đơn' : 'Ảnh chuyển khoản'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
              Bắt buộc khi chi
            </span>
          </div>

          {proofDataUrl ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-[18px] text-success shrink-0">
                    check_circle
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface truncate">
                    {proofFileName || 'Ảnh chứng từ đã đính kèm'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProofDataUrl('');
                    setProofFileName('');
                  }}
                  className="font-label text-label-sm text-light-error hover:underline shrink-0"
                >
                  Xoá ảnh
                </button>
              </div>
              <img
                src={proofDataUrl}
                alt="Xem trước chứng từ"
                className="w-full h-44 object-cover rounded-md border border-light-outline-variant/60"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="proof-upload"
                className="bg-light-surface-container-low border border-dashed border-light-primary rounded-lg p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors hover:bg-light-surface-container"
              >
                <span className="w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center border border-light-outline-variant/60">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    {method === 'cash' ? 'receipt_long' : 'qr_code_2'}
                  </span>
                </span>
                <span className="font-label text-label-lg text-light-primary">
                  {method === 'cash'
                    ? 'Chụp hoặc chọn ảnh hoá đơn'
                    : 'Tải ảnh màn hình chuyển khoản'}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {method === 'cash'
                    ? 'Chi tiền mặt bắt buộc có ảnh hoá đơn đi kèm'
                    : 'Chi chuyển khoản bắt buộc có ảnh giao dịch đi kèm'}
                </span>
                <input
                  id="proof-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setProofDataUrl(IMG_HANDOVER_NEM);
                  setProofFileName('hoa-don-mau-0112.jpg');
                  setErrorMsg('');
                }}
                className="self-end font-label text-label-sm text-light-primary hover:underline py-1"
              >
                Dùng ảnh hoá đơn mẫu nhanh
              </button>
            </div>
          )}
        </section>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="bg-light-error-container text-light-on-error-container rounded-md px-3.5 py-2.5 font-body text-body-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            error
          </span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Submit & Cancel Actions */}
      <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
        <button
          type="submit"
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            check_circle
          </span>
          <span>{txType === 'chi' ? 'Lưu phiếu chi' : 'Lưu phiếu thu'}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="sm:w-32 inline-flex items-center justify-center px-4 py-3.5 rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-highest transition-colors"
        >
          Huỷ
        </button>
      </div>
    </form>
  );
};
