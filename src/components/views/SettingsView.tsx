import React, { useEffect, useState } from 'react';
import {
  Bell,
  HelpCircle,
  Loader2,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import {
  AppRoute,
  AppSettings,
  EmergencyContact,
  PermissionStateValue,
} from '../../types/shesafe';
import { formatPhoneDisplay } from '../../utils/storage';
import { NoticeBanner, NoticeVariant } from '../NoticeBanner';
import { SheSafeLogo } from '../SheSafeLogo';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  primaryContact: EmergencyContact | null;
  geoPermission: PermissionStateValue;
  geoLoading: boolean;
  geoError: string | null;
  onRefreshGeoPermission: () => Promise<PermissionStateValue>;
  onTestLocation: () => Promise<unknown>;
  onClearAllData: () => void;
  onNavigate: (route: AppRoute) => void;
}

function readNotificationPermission(): string {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  primaryContact,
  geoPermission,
  geoLoading,
  geoError,
  onRefreshGeoPermission,
  onTestLocation,
  onClearAllData,
  onNavigate,
}) => {
  const [notifPermission, setNotifPermission] = useState<string>(readNotificationPermission);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    variant: NoticeVariant;
    message: string;
  } | null>(null);

  const audioSupported =
    typeof window !== 'undefined' &&
    Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext
    );
  const vibrationSupported =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  useEffect(() => {
    let active = true;
    let permissionStatus: PermissionStatus | null = null;

    const syncPermission = () => {
      if (!active) return;
      const next = readNotificationPermission();
      setNotifPermission((prev) => (prev === next ? prev : next));
    };

    syncPermission();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncPermission();
      }
    };

    window.addEventListener('focus', syncPermission);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (
      typeof navigator !== 'undefined' &&
      'permissions' in navigator &&
      typeof navigator.permissions.query === 'function'
    ) {
      navigator.permissions
        .query({ name: 'notifications' })
        .then((status) => {
          if (!active) return;
          permissionStatus = status;
          syncPermission();
          status.onchange = syncPermission;
        })
        .catch(() => {
          // Focus and visibilitychange listeners handle environments without notification query support
        });
    }

    return () => {
      active = false;
      window.removeEventListener('focus', syncPermission);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
    };
  }, []);

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifPermission('unsupported');
      setStatusFeedback({
        variant: 'warning',
        message: 'Browser notifications are not supported on this browser or device.',
      });
      return;
    }
    if (Notification.permission === 'denied') {
      setNotifPermission('denied');
      setStatusFeedback({
        variant: 'warning',
        message:
          'Browser notifications are blocked in site settings. Enable them there if you want system popups.',
      });
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        onUpdateSettings({ ...settings, journeyNotificationsEnabled: true });
        setStatusFeedback({
          variant: 'info',
          message: 'Browser notifications enabled for Safe Journey check-in reminders.',
        });
      } else {
        setStatusFeedback({
          variant: 'warning',
          message:
            'Notification permission was not granted. In-app banners will still alert you while SheSafe is open.',
        });
      }
    } catch {
      setStatusFeedback({
        variant: 'warning',
        message: 'Unable to request notification permission in this browser.',
      });
    }
  };

  const handleTestLocation = async () => {
    setStatusFeedback(null);
    if (geoPermission === PermissionStateValue.UNSUPPORTED) {
      setStatusFeedback({
        variant: 'warning',
        message: 'Location is not supported on this browser or device.',
      });
      return;
    }
    const result = await onTestLocation();
    const updated = await onRefreshGeoPermission();
    if (result && updated === PermissionStateValue.GRANTED) {
      setStatusFeedback({
        variant: 'info',
        message: 'Location permission is active and coordinates were refreshed.',
      });
    } else if (updated === PermissionStateValue.DENIED) {
      setStatusFeedback({
        variant: 'warning',
        message:
          'Location-based services cannot work without permission. Allow Location in your browser site settings and retry.',
      });
    } else if (updated === PermissionStateValue.UNSUPPORTED) {
      setStatusFeedback({
        variant: 'warning',
        message: 'Location is not supported on this browser or device.',
      });
    } else if (!result) {
      setStatusFeedback({
        variant: 'warning',
        message:
          'Could not detect GPS coordinates right now. Ensure device Location/GPS is enabled and retry.',
      });
    }
  };

  const geoLabel =
    geoPermission === PermissionStateValue.GRANTED
      ? 'Granted'
      : geoPermission === PermissionStateValue.DENIED
        ? 'Denied'
        : geoPermission === PermissionStateValue.UNSUPPORTED
          ? 'Unsupported'
          : 'Not requested yet';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Settings & Privacy
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Manage your primary emergency contact, browser permissions, notification alerts, privacy details, and support guide.
        </p>
      </div>

      {statusFeedback && (
        <NoticeBanner
          variant={statusFeedback.variant}
          message={statusFeedback.message}
          role="status"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Personalization & Emergency Contact */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-teal-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                Emergency Contact & Profile
              </h2>
            </div>

            <div>
              <label htmlFor="settings-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Your First Name (optional, used only for dashboard greeting)
              </label>
              <input
                id="settings-name"
                type="text"
                maxLength={50}
                value={settings.userName}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    userName: e.target.value.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 50),
                  })
                }
                placeholder="e.g., Priya"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl bg-[#0A1429]/90 border border-slate-400/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Primary Safety Circle Contact</p>
                {primaryContact ? (
                  <p className="text-sm font-bold text-white mt-0.5">
                    {primaryContact.name} ·{' '}
                    <span className="font-mono tabular-nums font-medium text-teal-200">
                      {formatPhoneDisplay(primaryContact.phone)}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm font-semibold text-amber-200 mt-0.5">No contact saved yet</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(AppRoute.SAFETY_CIRCLE)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 active:scale-[0.98] text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-all duration-200"
              >
                {primaryContact ? 'Manage Contact' : 'Add Contact'}
              </button>
            </div>
          </section>

          {/* 2. Location Permission Status */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-teal-300" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">
                  Location Permission Status
                </h2>
              </div>
              <span
                className={`text-xs font-semibold ${
                  geoPermission === PermissionStateValue.GRANTED
                    ? 'text-teal-300'
                    : geoPermission === PermissionStateValue.DENIED
                      ? 'text-red-300'
                      : 'text-slate-300'
                }`}
              >
                {geoLabel}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Location access is requested only when you trigger SOS, share coordinates in Safety Circle, start a Safe Journey, or search Nearby Safe Places.
            </p>

            {geoLoading && (
              <div className="rounded-xl bg-[#0A1730] border border-teal-400/20 p-3 loading-shimmer">
                <p className="text-xs text-slate-300">Checking location permission…</p>
              </div>
            )}

            {(geoError ||
              geoPermission === PermissionStateValue.DENIED ||
              geoPermission === PermissionStateValue.UNSUPPORTED) &&
              !geoLoading && (
                <NoticeBanner
                  variant="warning"
                  message={
                    geoPermission === PermissionStateValue.UNSUPPORTED
                      ? 'Location is not supported on this browser or device. Location-based features cannot detect your position here.'
                      : geoError ||
                        'Location-based services cannot work without permission. Enable Location in your browser settings and retry.'
                  }
                  actionLabel={
                    geoPermission !== PermissionStateValue.UNSUPPORTED
                      ? geoLoading
                        ? 'Retrying…'
                        : 'Retry Location'
                      : undefined
                  }
                  onAction={
                    geoPermission !== PermissionStateValue.UNSUPPORTED
                      ? () => void handleTestLocation()
                      : undefined
                  }
                  actionDisabled={geoLoading}
                />
              )}

            <button
              type="button"
              onClick={() => void handleTestLocation()}
              disabled={geoLoading || geoPermission === PermissionStateValue.UNSUPPORTED}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#142343] text-xs sm:text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {geoLoading ? (
                <Loader2 className="w-4 h-4 text-teal-300 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4 text-teal-300" aria-hidden="true" />
              )}
              <span>
                {geoPermission === PermissionStateValue.UNSUPPORTED
                  ? 'Location Unsupported'
                  : geoLoading
                    ? 'Checking Location…'
                    : 'Check / Request Location Permission'}
              </span>
            </button>
          </section>

          {/* 3. Notification & Alert Preferences */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Bell className="w-5 h-5 text-violet-200" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                Notifications & Sound Settings
              </h2>
            </div>

            <div className="divide-y divide-slate-400/12">
              <div className="py-3 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Safe Journey Overdue Alerts</p>
                    <p className="text-xs text-slate-400">
                      Browser permission: <span className="font-medium text-teal-200">{notifPermission}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {notifPermission === 'default' && (
                      <button
                        type="button"
                        onClick={() => void handleRequestNotifications()}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-teal-400/15 border border-teal-400/30 text-teal-200 hover:bg-teal-400/25 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Allow
                      </button>
                    )}
                    <input
                      type="checkbox"
                      aria-label="Toggle Safe Journey overdue notifications"
                      checked={settings.journeyNotificationsEnabled}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, journeyNotificationsEnabled: e.target.checked })
                      }
                      className="w-5 h-5 accent-teal-400 cursor-pointer"
                    />
                  </div>
                </div>

                {(notifPermission === 'denied' || notifPermission === 'unsupported') && (
                  <NoticeBanner
                    variant="warning"
                    message={
                      notifPermission === 'unsupported'
                        ? 'Browser notifications are not supported here. In-app overdue banners will still show while SheSafe is open.'
                        : 'Browser notifications are blocked. Enable them in browser site settings for system alerts; in-app overdue banners will still show while SheSafe is open.'
                    }
                  />
                )}
              </div>

              <div className="py-3 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-2.5">
                    <Volume2 className="w-4 h-4 text-slate-400 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-white">Fake Call Ringtone Audio</p>
                      <p className="text-xs text-slate-400">Plays synthesized dual-tone ring when Fake Call triggers</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Toggle Fake Call ringtone audio"
                    checked={settings.fakeCallSoundEnabled}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, fakeCallSoundEnabled: e.target.checked })
                    }
                    className="w-5 h-5 accent-teal-400 cursor-pointer"
                  />
                </div>
                {!audioSupported && (
                  <NoticeBanner
                    variant="warning"
                    message="Audio playback is not supported in this browser. Fake Calls will still appear visually."
                  />
                )}
              </div>

              <div className="py-3 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Device Vibration on Fake Call</p>
                    <p className="text-xs text-slate-400">Uses device vibration pattern on supported Android browsers</p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Toggle Fake Call vibration"
                    checked={settings.vibrationEnabled}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, vibrationEnabled: e.target.checked })
                    }
                    className="w-5 h-5 accent-teal-400 cursor-pointer"
                  />
                </div>
                {!vibrationSupported && (
                  <NoticeBanner
                    variant="info"
                    message="Device vibration is not supported on this browser or device."
                  />
                )}
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Include Timestamp in SOS Message</p>
                  <p className="text-xs text-slate-400">Appends local IST time when preparing SOS alerts</p>
                </div>
                <input
                  type="checkbox"
                  aria-label="Toggle timestamp in SOS message"
                  checked={settings.includeTimestampInSos}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, includeTimestampInSos: e.target.checked })
                  }
                  className="w-5 h-5 accent-teal-400 cursor-pointer"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Privacy, App Info / About, Help & Support */}
        <div className="lg:col-span-5 space-y-5">
          {/* Privacy Information */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-violet-200" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">Privacy Information</h2>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">Local-only storage:</strong> Your emergency contact, journey logs, and saved tips are stored strictly inside your device’s browser storage.
              </li>
              <li>
                <strong className="text-white">Zero silent tracking:</strong> SheSafe never collects background location history or uploads personal data to external servers.
              </li>
              <li>
                <strong className="text-white">User-initiated sharing:</strong> Location links are only inserted into messages or Google Maps searches when you explicitly trigger them.
              </li>
              <li>
                <strong className="text-white">Automatic location expiry:</strong> Cached GPS coordinates expire automatically after 2 hours and are never saved in completed journey history.
              </li>
            </ul>

            <div className="pt-3 border-t border-slate-400/12">
              {!confirmClearData ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearData(true)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-red-400/30 bg-red-950/35 hover:bg-red-950/65 text-xs font-semibold text-red-200 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear All Stored Local Data</span>
                </button>
              ) : (
                <div className="rounded-2xl bg-red-950/45 border border-red-400/35 p-3.5 space-y-2.5">
                  <p className="text-xs font-semibold text-red-100">
                    Erase saved contact, cached GPS coordinates, journey history, saved tips, and settings from this browser?
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllData();
                        setConfirmClearData(false);
                        setStatusFeedback({
                          variant: 'info',
                          message:
                            'All locally stored SheSafe data (contact, cached GPS, journey logs, saved tips, and preferences) has been cleared from this device.',
                        });
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Confirm Clear Data
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearData(false)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A1429] border border-slate-400/20 text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* App Information & About */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-3">
            <div className="flex items-center gap-3">
              <SheSafeLogo size={36} />
              <div>
                <h2 className="font-display text-lg font-bold text-white">About SheSafe</h2>
                <p className="text-xs text-slate-400">Personal Safety Companion · India</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Built to combine rapid SOS alert preparation, trusted Safety Circle handoffs, Safe Journey arrival check-ins, dynamic Google Maps safe-place searches, and verified Indian emergency helplines in one calm, reliable interface.
            </p>
            <div className="pt-2 border-t border-slate-400/12 text-xs text-violet-200 font-semibold">
              Developed by Rimjhim Dubey
            </div>
          </section>

          {/* Help & Support */}
          <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-teal-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">Help & Support</h2>
            </div>
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div>
                <p className="font-semibold text-white">What if SMS doesn’t open on my laptop or tablet?</p>
                <p className="text-slate-400">
                  Use the “Copy Text & Map Link” or “Send via WhatsApp” buttons inside SOS or Safety Circle to share immediately over Wi-Fi or mobile data.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white">What if GPS is blocked or timing out indoors?</p>
                <p className="text-slate-400">
                  Type a nearby landmark in the SOS modal or enter your area / PIN code inside Nearby Safe Places so searches and messages still stay accurate.
                </p>
              </div>
              <div className="pt-1 flex items-center gap-2 text-teal-300 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>In any immediate emergency in India, always dial 112 directly.</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
