import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

export type NoticeVariant = 'info' | 'warning' | 'error';

interface NoticeBannerProps {
  variant?: NoticeVariant;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  role?: 'status' | 'alert';
  className?: string;
}

const VARIANT_STYLES: Record<
  NoticeVariant,
  {
    container: string;
    icon: string;
    title: string;
    button: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  info: {
    container: 'bg-[#112443]/85 border-teal-400/25 text-slate-100 backdrop-blur-sm',
    icon: 'text-teal-300',
    title: 'text-white',
    button:
      'bg-[#0B1730] border-teal-400/30 text-teal-200 hover:bg-teal-400/15 hover:border-teal-300/50',
    Icon: Info,
  },
  warning: {
    container: 'bg-amber-950/45 border-amber-400/30 text-amber-100 backdrop-blur-sm',
    icon: 'text-amber-300',
    title: 'text-amber-50',
    button:
      'bg-amber-950/70 border-amber-400/35 text-amber-100 hover:bg-amber-900/60',
    Icon: AlertTriangle,
  },
  error: {
    container: 'bg-red-950/50 border-red-400/35 text-red-100 backdrop-blur-sm',
    icon: 'text-red-300',
    title: 'text-red-50',
    button: 'bg-red-950/75 border-red-400/40 text-red-100 hover:bg-red-900/65',
    Icon: AlertCircle,
  },
};

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  variant = 'info',
  title,
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
  role,
  className = '',
}) => {
  const styles = VARIANT_STYLES[variant];
  const Icon = styles.Icon;
  const resolvedRole = role ?? (variant === 'error' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      className={`rounded-xl border p-3.5 text-xs sm:text-[13px] leading-relaxed flex items-start gap-2.5 ${styles.container} ${className}`}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${styles.icon}`} aria-hidden="true" />
      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5">
          {title && <p className={`font-semibold ${styles.title}`}>{title}</p>}
          <p>{message}</p>
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            disabled={actionDisabled}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${styles.button}`}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};
