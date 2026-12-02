import React, { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/initialData';
import { NotificationItem, ScreenId } from '../types';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

interface AppShellProps {
  activeScreen: ScreenId;
  title: string;
  isContextualBack?: boolean;
  backLabel?: string;
  onBack?: () => void;
  onNavigate: (screen: ScreenId) => void;
  notifications: NotificationItem[];
  onDismissNotification: (id: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: ScreenId;
  label: string;
  icon: string;
}> = [
  { id: 'overview', label: 'Tổng quan', icon: 'account_balance_wallet' },
  { id: 'ledger', label: 'Thu chi', icon: 'receipt_long' },
  { id: 'ingredients', label: 'Nguyên liệu', icon: 'inventory_2' },
  { id: 'suppliers', label: 'Đầu mối', icon: 'contacts' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  title,
  isContextualBack = false,
  backLabel = 'Quay lại',
  onBack,
  onNavigate,
  notifications,
  onDismissNotification,
  children,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);

  const highlightTab: ScreenId =
    activeScreen === 'report'
      ? 'overview'
      : activeScreen === 'voucher'
        ? 'ledger'
        : activeScreen;

  const showBottomNav = activeScreen !== 'voucher';

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest border-r border-light-outline-variant/60 px-4 py-5 justify-between">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-3 text-left rounded-lg p-1.5 hover:bg-light-surface-container-low transition-colors"
          >
            <ResilientImage
              src={BRAND_LOGO_URL}
              alt="Logo Nem Lụi Tú Nhung"
              fallbackIcon="restaurant"
              className="w-10 h-10 rounded-md object-cover bg-brand-terracotta shrink-0 border border-light-outline-variant/40"
            />
            <div className="min-w-0">
              <p className="font-label text-label-sm text-light-primary tracking-wide truncate">
                Quản Trị - NEM LỤI TÚ NHUNG
              </p>
              <p className="font-title text-title-md text-light-on-surface leading-tight truncate">
                Quỹ &amp; Nguyên liệu
              </p>
            </div>
          </button>

          <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = highlightTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-label text-label-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-surface-container text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="my-2 border-t border-light-outline-variant/50" />

            <button
              type="button"
              onClick={() => onNavigate('report')}
              aria-current={activeScreen === 'report' ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-label text-label-lg transition-colors whitespace-nowrap ${
                activeScreen === 'report'
                  ? 'bg-light-surface-container text-light-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                bar_chart
              </span>
              <span>Báo cáo chi tiết</span>
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          <PWAInstallButton variant="full" />
          <button
            type="button"
            onClick={() => onNavigate('voucher')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_circle
            </span>
            <span>Ghi phiếu thu / chi</span>
          </button>
          <p className="font-body text-body-sm text-light-on-surface-variant px-1">
            3 cơ sở: Cầu Giấy · Đống Đa · Bạch Mai
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col items-center">
        <div className="w-full max-w-[430px] lg:max-w-5xl min-h-screen flex flex-col relative bg-light-surface">
          {/* Sticky App Shell Header */}
          <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {isContextualBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={backLabel}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 transition-colors hover:bg-light-surface-container shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('overview')}
                  className="lg:hidden shrink-0 rounded-md"
                  aria-label="Về trang Tổng quan"
                >
                  <ResilientImage
                    src={BRAND_LOGO_URL}
                    alt="Logo Nem Lụi Tú Nhung"
                    fallbackIcon="restaurant"
                    className="w-10 h-10 rounded-md object-cover bg-brand-terracotta border border-light-outline-variant/40"
                  />
                </button>
              )}

              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-primary tracking-wide truncate">
                  Quản Trị - NEM LỤI TÚ NHUNG
                </p>
                <h1 className="font-title text-title-lg text-light-on-surface leading-tight truncate">
                  {title}
                </h1>
              </div>
            </div>

            {!isContextualBack && (
              <div className="flex items-center gap-2 shrink-0">
                <div className="lg:hidden">
                  <PWAInstallButton variant="compact" />
                </div>
                <button
                  type="button"
                  onClick={() => setNotifOpen(true)}
                  aria-label="Thông báo biến động quỹ và giá"
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 transition-colors hover:bg-light-surface-container shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    notifications
                  </span>
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] leading-[18px] text-center tabular-nums">
                      {notifications.length}
                    </span>
                  )}
                </button>
              </div>
            )}
          </header>

          <OfflineIndicator />

          {/* Main Content */}
          <main
            className={`flex-1 px-4 lg:px-8 pt-4 lg:pt-6 flex flex-col ${
              showBottomNav ? 'pb-28 lg:pb-12' : 'pb-12'
            }`}
          >
            {children}
          </main>

          {/* Fixed Mobile Bottom Navigation Bar (4 Destinations) */}
          {showBottomNav && (
            <nav
              aria-label="Điều hướng chính"
              className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant/70 px-2 py-2 grid grid-cols-4 gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = highlightTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-md transition-colors ${
                      isActive
                        ? 'bg-light-surface-container text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[22px]"
                      style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Notifications Sheet / Modal */}
      {notifOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notif-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNotifOpen(false);
          }}
        >
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h2 id="notif-modal-title" className="font-title text-title-lg text-light-on-surface">
                Thông báo hệ thống
              </h2>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="py-8 text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-[32px] text-light-outline">
                  notifications_off
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Không còn thông báo mới nào.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-lg p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`material-symbols-outlined text-[18px] shrink-0 ${
                            n.type === 'warning'
                              ? 'text-warning'
                              : n.type === 'success'
                                ? 'text-success'
                                : 'text-light-primary'
                          }`}
                          aria-hidden="true"
                        >
                          {n.type === 'warning'
                            ? 'warning'
                            : n.type === 'success'
                              ? 'check_circle'
                              : 'info'}
                        </span>
                        <p className="font-label text-label-lg text-light-on-surface">{n.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismissNotification(n.id)}
                        aria-label="Ẩn thông báo"
                        className="text-light-outline hover:text-light-on-surface p-1 rounded"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{n.detail}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-body text-body-sm text-light-outline">{n.time}</span>
                      {n.targetScreen && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigate(n.targetScreen!);
                          }}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Xem chi tiết
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
