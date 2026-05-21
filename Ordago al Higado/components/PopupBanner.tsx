'use client';

interface PopupBannerProps {
  message: string;
  type?: 'success' | 'warning' | 'info';
  onClose: () => void;
}

const badgeColors = {
  success: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/20',
  warning: 'bg-orange-500/15 text-orange-200 border-orange-500/20',
  info: 'bg-slate-900/80 text-slate-200 border-slate-700',
};

export default function PopupBanner({ message, type = 'info', onClose }: PopupBannerProps) {
  return (
    <div className={`section-card mb-6 rounded-[2rem] border ${badgeColors[type]} p-5 shadow-neon`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-slate-100">{message}</p>
        <button
          className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-brand hover:text-brand"
          onClick={onClose}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
