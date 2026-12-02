import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-warning-container text-on-warning-container border-b border-warning/20 px-4 py-2 flex items-center justify-center gap-2 font-label text-label-sm"
    >
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        cloud_off
      </span>
      <span>Chế độ ngoại tuyến · Dữ liệu vẫn được lưu an toàn trên thiết bị</span>
    </div>
  );
};
