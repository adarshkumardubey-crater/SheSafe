import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  Share2,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { EmergencyContact, GeoCoordinates, PermissionStateValue } from '../types/shesafe';
import {
  buildEmergencySosMessage,
  buildGoogleMapsCoordinateUrl,
  buildSmsUri,
  buildWhatsAppUri,
  formatPhoneDisplay,
  validateIndianPhone,
} from '../utils/storage';
import { NoticeBanner, NoticeVariant } from './NoticeBanner';
import { SheSafeLogo } from './SheSafeLogo';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  primaryContact: EmergencyContact | null;
  includeTimestamp: boolean;
  coords: GeoCoordinates | null;
  lastKnownCoords: GeoCoordinates | null;
  geoLoading: boolean;
  geoError: string | null;
  geoPermission: PermissionStateValue;
  onRequestLocation: () => Promise<GeoCoordinates | null>;
  onNavigateToCircle: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  onClose,
  primaryContact,
  includeTimestamp,
  coords,
  lastKnownCoords,
  geoLoading,
  geoError,
  geoPermission,
  onRequestLocation,
  onNavigateToCircle,
}) => {
  const [manualLandmark, setManualLandmark] = useState('');
  const [fallbackPhone, setFallbackPhone] = useState('');
  const [actionLog, setActionLog] = useState<{ variant: NoticeVariant; message: string } | null>(
    null
  );
  const [copied, setCopied] = useState(false);
  const [confirm112, setConfirm112] = useState(false);
  const wasOpenRef = useRef(false);
  const dialogCardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useModalAccessibility(isOpen, onClose, dialogCardRef, closeButtonRef);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      setManualLandmark('');
      setFallbackPhone('');
      setActionLog(null);
      setCopied(false);
      setConfirm112(false);
      void onRequestLocation();
    } else if (!isOpen) {
      wasOpenRef.current = false;
    }
  }, [isOpen, onRequestLocation]);

  if (!isOpen) return null;

  const activeCoords = coords || lastKnownCoords;
  const usingStaleCoords = !coords && Boolean(lastKnownCoords);

  const fallbackValidation = fallbackPhone.trim()
    ? validateIndianPhone(fallbackPhone)
    : { valid: false, normalized: '' };

  const targetPhone = primaryContact?.phone || (fallbackValidation.valid ? fallbackValidation.normalized : '');
  const targetLabel = primaryContact
    ? `${primaryContact.name} (${formatPhoneDisplay(primaryContact.phone)})`
    : fallbackValidation.valid
      ? formatPhoneDisplay(fallbackValidation.normalized)
      : 'No recipient selected';

  const sosMessage = buildEmergencySosMessage({
    coords: activeCoords,
    manualLandmark,
    includeTimestamp,
  });

  const smsUri = targetPhone ? buildSmsUri(targetPhone, sosMessage) : '';
  const whatsappUri = targetPhone ? buildWhatsAppUri(targetPhone, sosMessage) : '';

  const handleCopyMessage = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setActionLog({
        variant: 'warning',
        message:
          'Clipboard copy is unavailable in this browser. Select and copy the prepared SOS message above manually.',
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      setActionLog({
        variant: 'info',
        message: activeCoords
          ? 'Emergency message and map link copied to clipboard. Nothing was sent — paste into your messaging app and tap Send.'
          : 'Emergency message copied to clipboard (without GPS coordinates). Nothing was sent — paste into your messaging app and tap Send.',
      });
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setActionLog({
        variant: 'warning',
        message:
          'Clipboard access was blocked by the browser. Select and copy the prepared text manually.',
      });
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Emergency SOS — SheSafe',
          text: sosMessage,
        });
        setActionLog({
          variant: 'info',
          message: 'Device share sheet opened. Confirm sending inside your chosen app.',
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setActionLog({
            variant: 'warning',
            message:
              'Could not open the device share sheet. Use Open SMS App, WhatsApp, or Copy Text instead.',
          });
        }
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#030712]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
    >
      <div
        ref={dialogCardRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#0D1830]/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-400/20 overflow-hidden my-auto focus:outline-none"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B152C] via-[#122142] to-[#13294B] border-b border-slate-400/15 text-white px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center shrink-0 shadow-md shadow-red-950/50 ring-1 ring-red-400/40">
              <ShieldAlert className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="sos-modal-title" className="font-display text-lg font-bold tracking-tight truncate">
                SOS Emergency Action
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Prepare alert for your contact or dial 112 directly
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label="Close SOS panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* 1. Direct 112 Call Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-red-950/65 to-rose-950/45 border border-red-400/35 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-red-100">Immediate Danger? Call 112</p>
                <p className="text-xs text-red-200/85 mt-0.5">
                  National Emergency Response (Police · Fire · Medical across India)
                </p>
              </div>
              {!confirm112 ? (
                <button
                  type="button"
                  onClick={() => setConfirm112(true)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all duration-200 shadow-md shadow-red-950/50"
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>Call 112</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href="tel:112"
                    onClick={() =>
                      setActionLog({
                        variant: 'info',
                        message:
                          'Opened your device phone app for 112. Complete the call there — if calling is unavailable on this device, dial 112 from your phone.',
                      })
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>Open Dialer (112)</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirm112(false)}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-red-400/35 text-red-100 text-xs font-medium hover:bg-red-900/40 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Live Location Status */}
          <div className="rounded-2xl bg-[#091224]/85 border border-slate-400/15 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-300" aria-hidden="true" />
                <span className="text-sm font-semibold text-white">Current Location</span>
              </div>
              <button
                type="button"
                onClick={() => void onRequestLocation()}
                disabled={geoLoading || geoPermission === PermissionStateValue.UNSUPPORTED}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#112142] border border-teal-400/25 text-xs font-medium text-teal-200 hover:bg-teal-400/15 flex items-center gap-1.5 disabled:opacity-60 cursor-pointer transition-colors"
              >
                {geoLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{geoLoading ? 'Locating…' : 'Refresh GPS'}</span>
              </button>
            </div>

            {coords ? (
              <div className="text-xs text-slate-300 space-y-1">
                <p className="font-mono tabular-nums text-teal-200 font-medium">
                  {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)} · Accuracy ±{Math.round(coords.accuracy)}m
                </p>
                <a
                  href={buildGoogleMapsCoordinateUrl(coords.latitude, coords.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-teal-300 hover:text-teal-200 hover:underline font-medium"
                >
                  <span>Preview Google Maps pin</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            ) : usingStaleCoords && lastKnownCoords ? (
              <div className="space-y-2">
                <div className="text-xs text-amber-100 bg-amber-950/40 border border-amber-400/30 rounded-xl p-3 space-y-1">
                  <p className="font-semibold">Using last saved coordinates (fresh GPS unavailable)</p>
                  <p className="font-mono tabular-nums text-amber-200">
                    {lastKnownCoords.latitude.toFixed(5)}, {lastKnownCoords.longitude.toFixed(5)}
                  </p>
                </div>
                {(geoError || geoPermission === PermissionStateValue.DENIED) && !geoLoading && (
                  <NoticeBanner
                    variant="warning"
                    message={
                      geoError ||
                      'Location-based features cannot refresh coordinates without permission. Allow Location in browser settings and retry.'
                    }
                    actionLabel={
                      geoPermission !== PermissionStateValue.UNSUPPORTED ? 'Retry Location' : undefined
                    }
                    onAction={
                      geoPermission !== PermissionStateValue.UNSUPPORTED
                        ? () => void onRequestLocation()
                        : undefined
                    }
                    actionDisabled={geoLoading}
                  />
                )}
              </div>
            ) : geoLoading ? (
              <div className="rounded-xl bg-[#0F1E3A] border border-teal-400/20 p-3 loading-shimmer">
                <p className="text-xs text-slate-300">
                  Requesting device GPS coordinates solely to prepare your local SOS message preview (nothing is sent automatically)…
                </p>
              </div>
            ) : (
              <NoticeBanner
                variant="warning"
                message={
                  geoPermission === PermissionStateValue.UNSUPPORTED
                    ? 'Location is not supported on this browser or device. Enter a nearby landmark below so your contact knows where you are.'
                    : geoError ||
                      (geoPermission === PermissionStateValue.DENIED
                        ? 'Location-based coordinates cannot work without permission. Allow Location in browser settings and retry, or add a landmark below.'
                        : 'Location unavailable right now. Retry GPS or add a nearby landmark below.')
                }
                actionLabel={
                  geoPermission !== PermissionStateValue.UNSUPPORTED ? 'Retry Location' : undefined
                }
                onAction={
                  geoPermission !== PermissionStateValue.UNSUPPORTED
                    ? () => void onRequestLocation()
                    : undefined
                }
                actionDisabled={geoLoading}
              />
            )}

            <div className="pt-1">
              <label htmlFor="sos-landmark" className="block text-xs font-medium text-slate-300 mb-1.5">
                Optional landmark or area note (helpful if GPS is weak indoors)
              </label>
              <input
                id="sos-landmark"
                type="text"
                maxLength={160}
                value={manualLandmark}
                onChange={(e) => setManualLandmark(e.target.value)}
                placeholder="e.g., Outside Rajiv Chowk Gate 3, near metro pillar 14"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#0D1830] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Recipient & Prepared Message */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-white">Recipient</span>
              {!primaryContact && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToCircle();
                  }}
                  className="text-xs font-semibold text-teal-300 hover:text-teal-200 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save in Safety Circle</span>
                </button>
              )}
            </div>

            {primaryContact ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#112344]/85 border border-violet-300/25 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">{primaryContact.name}</p>
                  <p className="text-xs text-slate-300 font-mono tabular-nums">
                    {formatPhoneDisplay(primaryContact.phone)} · {primaryContact.relationship || 'Primary Contact'}
                  </p>
                </div>
                <span className="text-xs font-medium text-violet-200">Safety Circle</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-xs text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                  <span>No primary contact saved yet. Enter a 10-digit Indian mobile number below or copy the alert:</span>
                </p>
                <input
                  type="tel"
                  maxLength={20}
                  autoComplete="tel"
                  value={fallbackPhone}
                  onChange={(e) => setFallbackPhone(e.target.value)}
                  placeholder="Enter emergency mobile number (e.g., 9876543210)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091224] border border-slate-400/25 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
                {fallbackPhone.trim() && !fallbackValidation.valid && (
                  <p className="text-xs text-red-300">{fallbackValidation.error}</p>
                )}
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-slate-300 mb-1.5">
                Prepared SOS message ({targetLabel})
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200 bg-[#081022] border border-slate-400/15 rounded-xl p-3.5 select-all">
                {sosMessage}
              </pre>
            </div>
          </div>

          {/* 4. Explicit Send Actions + Fallbacks */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {targetPhone ? (
                <a
                  href={smsUri}
                  onClick={() =>
                    setActionLog({
                      variant: 'info',
                      message: `Opened your device messaging app for ${targetLabel}. Tap Send there to deliver — if SMS cannot open on this device, use WhatsApp or Copy Text.`,
                    })
                  }
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Open SMS App to Send</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-800/80 text-slate-400 border border-slate-400/15 text-sm font-semibold flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Enter Contact for SMS</span>
                </button>
              )}

              {targetPhone ? (
                <a
                  href={whatsappUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    setActionLog({
                      variant: 'info',
                      message:
                        'Opened WhatsApp compose window. Tap Send inside WhatsApp to deliver your message.',
                    })
                  }
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#162952] hover:bg-[#1E3566] border border-violet-300/25 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200"
                >
                  <ExternalLink className="w-4 h-4 text-violet-200" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCopyMessage()}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied Alert' : 'Copy SOS Message'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyMessage()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#122243] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-teal-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Text & Map Link'}</span>
              </button>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={() => void handleNativeShare()}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#122243] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Device Share Sheet</span>
                </button>
              )}
            </div>
          </div>

          {actionLog && (
            <NoticeBanner
              variant={actionLog.variant}
              message={actionLog.message}
              role="status"
            />
          )}

          <div className="pt-3 border-t border-slate-400/15 flex items-center justify-between gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <SheSafeLogo size={16} />
              <span>SheSafe prepares alerts locally and never auto-sends without your action.</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
