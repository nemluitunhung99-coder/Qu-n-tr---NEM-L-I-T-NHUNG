import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Cài đặt ứng dụng lên màn hình chính"
        className={
          variant === 'full'
            ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container text-light-primary border border-light-outline-variant/60 font-label text-label-md hover:bg-light-surface-container-high transition-colors whitespace-nowrap'
            : 'inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-light-surface-container text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0'
        }
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          download
        </span>
        <span>Cài app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Hướng dẫn cài đặt ứng dụng trên iOS"
          className={
            variant === 'full'
              ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container text-light-primary border border-light-outline-variant/60 font-label text-label-md hover:bg-light-surface-container-high transition-colors whitespace-nowrap'
              : 'inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-light-surface-container text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0'
          }
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            install_mobile
          </span>
          <span>Cài iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <h2 id="ios-install-title" className="font-title text-title-lg text-light-on-surface">
                  Cài đặt trên iPhone / iPad
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng"
                  className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <ol className="flex flex-col gap-3 font-body text-body-md text-light-on-surface-variant">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-light-surface-container text-light-primary font-label text-label-sm flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Nhấn biểu tượng <strong className="text-light-on-surface">Chia sẻ</strong> (hình
                    vuông có mũi tên lên) trên thanh công cụ Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-light-surface-container text-light-primary font-label text-label-sm flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Cuộn xuống và chọn{' '}
                    <strong className="text-light-on-surface">Thêm vào MH chính</strong> (Add to
                    Home Screen), sau đó nhấn <strong className="text-light-on-surface">Thêm</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-3 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
