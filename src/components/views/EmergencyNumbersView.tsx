import React, { useCallback, useRef, useState } from 'react';
import { Check, Copy, PhoneCall, X } from 'lucide-react';
import { INDIAN_EMERGENCY_HELPLINES } from '../../data/emergencyData';
import { useModalAccessibility } from '../../hooks/useModalAccessibility';
import { EmergencyHelpline } from '../../types/shesafe';
import { buildTelUri } from '../../utils/storage';
import { NoticeBanner, NoticeVariant } from '../NoticeBanner';

export const EmergencyNumbersView: React.FC = () => {
  const [pendingCall, setPendingCall] = useState<EmergencyHelpline | null>(null);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const [dialNote, setDialNote] = useState<{ variant: NoticeVariant; message: string } | null>(
    null
  );
  const dialogCardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleCloseConfirm = useCallback(() => {
    setPendingCall(null);
  }, []);

  useModalAccessibility(Boolean(pendingCall), handleCloseConfirm, dialogCardRef, closeButtonRef);

  const handleCopyNumber = async (num: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setDialNote({
        variant: 'warning',
        message: `Clipboard copy is unavailable in this browser. Dial ${num} directly on your phone app.`,
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(num);
      setCopiedNumber(num);
      window.setTimeout(() => setCopiedNumber(null), 2500);
    } catch {
      setDialNote({
        variant: 'warning',
        message: `Could not copy automatically. Dial ${num} manually on your phone keypad.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Emergency Numbers (India)
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Verified national and support helplines. Tap any card to confirm before opening your phone dialer.
        </p>
      </div>

      {/* Required State Availability Note */}
      <NoticeBanner
        variant="info"
        title="State & Network Availability Note"
        message="Availability and regional routing for some helplines (such as 181 Women Helpline or 102 Ambulance) vary by Indian state and telecom operator. 112 is India’s unified pan-India emergency response number."
      />

      {dialNote && (
        <NoticeBanner variant={dialNote.variant} message={dialNote.message} role="status" />
      )}

      {/* 6 Helpline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INDIAN_EMERGENCY_HELPLINES.map((helpline) => {
          const isPrimary112 = helpline.number === '112';
          return (
            <div
              key={helpline.number}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-md ${
                isPrimary112
                  ? 'bg-gradient-to-br from-[#19284C] via-[#1B2246] to-[#2B1730] text-white border-red-400/35 shadow-[0_18px_36px_-18px_rgba(220,38,38,0.45)]'
                  : 'bg-[#0F1C36]/80 hover:bg-[#132342]/90 text-white border-slate-400/15 hover:border-teal-400/35 shadow-[0_12px_30px_-15px_rgba(2,8,23,0.65)]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-mono tabular-nums text-3xl font-bold tracking-tight ${
                      isPrimary112 ? 'text-red-200' : 'text-teal-300'
                    }`}
                  >
                    {helpline.number}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    {helpline.category}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold leading-snug text-white">
                    {helpline.title}
                  </h2>
                  <p className="text-xs font-medium mt-0.5 text-violet-200">
                    {helpline.subtitle}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {helpline.description}
                </p>

                <p className="text-[11px] text-slate-400">
                  {helpline.availabilityNote}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingCall(helpline)}
                  className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                    isPrimary112
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-md shadow-red-950/50'
                      : 'bg-teal-600 hover:bg-teal-500 text-white'
                  }`}
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>Call {helpline.number}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyNumber(helpline.number)}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-400/25 bg-[#0A1429] text-slate-200 hover:bg-[#142343] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label={`Copy ${helpline.number}`}
                  title={`Copy ${helpline.number}`}
                >
                  {copiedNumber === helpline.number ? (
                    <Check className="w-4 h-4 text-teal-300" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog Before Initiating a Call */}
      {pendingCall && (
        <div
          className="fixed inset-0 z-50 bg-[#030712]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={handleCloseConfirm}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-call-title"
        >
          <div
            ref={dialogCardRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0D1830]/95 backdrop-blur-xl rounded-3xl border border-slate-400/20 shadow-2xl p-6 space-y-5 focus:outline-none"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-teal-300">Confirm Emergency Call</p>
                <h3 id="confirm-call-title" className="font-display text-xl font-bold text-white mt-0.5">
                  Call {pendingCall.number} — {pendingCall.title}?
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseConfirm}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close confirmation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              This will open <strong className="font-mono text-white">{pendingCall.number}</strong> in your device’s phone app. If your current browser or computer cannot place calls, copy the number and dial it on your phone.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={buildTelUri(pendingCall.number)}
                onClick={() => {
                  setDialNote({
                    variant: 'info',
                    message: `Opened your device phone app for ${pendingCall.number} (${pendingCall.title}). Complete the call there — if this device cannot place calls, dial ${pendingCall.number} on your phone.`,
                  });
                  setPendingCall(null);
                }}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>Proceed to Call {pendingCall.number}</span>
              </a>
              <button
                type="button"
                onClick={() => setPendingCall(null)}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#132240] text-sm font-semibold text-slate-200 cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
