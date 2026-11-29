import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  PhoneCall,
  Route,
  XCircle,
} from 'lucide-react';
import {
  EmergencyContact,
  GeoCoordinates,
  JourneyStatus,
  PermissionStateValue,
  SafeJourney,
} from '../../types/shesafe';
import {
  buildEmergencySosMessage,
  buildSmsUri,
  formatPhoneDisplay,
  sanitizeTextInput,
} from '../../utils/storage';
import { NoticeBanner } from '../NoticeBanner';

interface SafeJourneyViewProps {
  primaryContact: EmergencyContact | null;
  activeJourney: SafeJourney | null;
  journeyHistory: SafeJourney[];
  remainingMs: number;
  coords: GeoCoordinates | null;
  geoLoading: boolean;
  geoError: string | null;
  geoPermission: PermissionStateValue;
  journeyNotificationsEnabled: boolean;
  onRequestLocation: () => Promise<GeoCoordinates | null>;
  onStartJourney: (journey: SafeJourney) => void;
  onCompleteJourney: () => void;
  onCancelJourney: () => void;
  onNavigateToCircle: () => void;
}

function formatCountdown(ms: number): string {
  const isOverdue = ms < 0;
  const totalSec = Math.floor(Math.abs(ms) / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const formatted =
    hrs > 0
      ? `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return isOverdue ? `+${formatted} overdue` : formatted;
}

function defaultTimePlusMinutes(minutes: number): string {
  const d = new Date(Date.now() + minutes * 60000);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const SafeJourneyView: React.FC<SafeJourneyViewProps> = ({
  primaryContact,
  activeJourney,
  journeyHistory,
  remainingMs,
  coords,
  geoLoading,
  geoError,
  geoPermission,
  journeyNotificationsEnabled,
  onRequestLocation,
  onStartJourney,
  onCompleteJourney,
  onCancelJourney,
  onNavigateToCircle,
}) => {
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [arrivalMode, setArrivalMode] = useState<'preset' | 'custom'>('preset');
  const [presetMinutes, setPresetMinutes] = useState(30);
  const [customTime, setCustomTime] = useState(() => defaultTimePlusMinutes(30));
  const [attachStartGps, setAttachStartGps] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmOverdueSms, setConfirmOverdueSms] = useState(false);
  const [confirmOverdue112, setConfirmOverdue112] = useState(false);
  const [overdueFeedback, setOverdueFeedback] = useState<string | null>(null);

  const notifBlockedOrUnsupported =
    journeyNotificationsEnabled &&
    (typeof Notification === 'undefined' || Notification.permission === 'denied');

  useEffect(() => {
    setConfirmCancel(false);
    setConfirmOverdueSms(false);
    setConfirmOverdue112(false);
  }, [activeJourney?.id]);

  const handleUseCurrentGps = async () => {
    setFormError(null);
    const fetched = await onRequestLocation();
    if (fetched) {
      setStartLocation(
        `GPS (${fetched.latitude.toFixed(5)}, ${fetched.longitude.toFixed(5)})`
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanStart = sanitizeTextInput(startLocation, 140);
    const cleanDest = sanitizeTextInput(destination, 140);

    if (!cleanStart) {
      setFormError('Please enter your starting location or tap “Use Current GPS”.');
      return;
    }
    if (!cleanDest) {
      setFormError('Please enter your destination.');
      return;
    }

    let expectedArrivalAt = Date.now() + presetMinutes * 60 * 1000;
    if (arrivalMode === 'custom') {
      const [hh, mm] = customTime.split(':').map(Number);
      if (Number.isNaN(hh) || Number.isNaN(mm)) {
        setFormError('Please choose a valid arrival time.');
        return;
      }
      const target = new Date();
      target.setHours(hh, mm, 0, 0);
      if (target.getTime() <= Date.now()) {
        setFormError('Selected arrival time is earlier than the current time. Please select a valid future time.');
        return;
      }
      expectedArrivalAt = target.getTime();
    }

    let startCoords: GeoCoordinates | undefined;
    if (attachStartGps) {
      const fetched = await onRequestLocation();
      if (fetched) {
        startCoords = fetched;
      }
    }

    if (
      journeyNotificationsEnabled &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore if blocked
      }
    }

    const journey: SafeJourney = {
      id: `journey-${Date.now()}`,
      startLocation: cleanStart,
      destination: cleanDest,
      startedAt: Date.now(),
      expectedArrivalAt,
      status: JourneyStatus.ACTIVE,
      startCoords,
      overdueNotified: false,
    };

    onStartJourney(journey);
    setConfirmCancel(false);
    setConfirmOverdueSms(false);
    setConfirmOverdue112(false);
    setOverdueFeedback(null);
  };

  const overdueSmsBody = activeJourney
    ? buildEmergencySosMessage({
        coords: coords || activeJourney.startCoords || null,
        manualLandmark: `Destination: ${activeJourney.destination} (Expected arrival: ${new Date(
          activeJourney.expectedArrivalAt
        ).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })})`,
        includeTimestamp: true,
        customPrefix: `SAFE JOURNEY OVERDUE ALERT via SheSafe: I have not confirmed safe arrival from ${activeJourney.startLocation} to ${activeJourney.destination} by ${new Date(
          activeJourney.expectedArrivalAt
        ).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })}. Please check on me.`,
      })
    : '';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Safe Journey
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Set your route and expected arrival time so you have a clear check-in countdown and one-tap overdue alert preparation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Journey Card */}
        <div className="lg:col-span-7 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-5">
          {!activeJourney ? (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-400/15 border border-violet-300/25 text-violet-200 flex items-center justify-center">
                  <Route className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-white">
                  Plan a Check-in Journey
                </h2>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="journey-start" className="text-xs font-semibold text-slate-200">
                    Starting Location
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleUseCurrentGps()}
                    disabled={geoLoading || geoPermission === PermissionStateValue.UNSUPPORTED}
                    className="text-xs font-semibold text-teal-300 hover:text-teal-200 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {geoLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {geoPermission === PermissionStateValue.UNSUPPORTED
                        ? 'GPS Unsupported'
                        : geoLoading
                          ? 'Fetching GPS…'
                          : 'Use Current GPS'}
                    </span>
                  </button>
                </div>
                <input
                  id="journey-start"
                  type="text"
                  maxLength={140}
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="e.g., Cyber Hub Gate 2, Gurugram"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="journey-dest" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Destination
                </label>
                <input
                  id="journey-dest"
                  type="text"
                  maxLength={140}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g., Home — Sector 45"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">Expected Arrival Time</span>
                  <div className="flex items-center gap-1 p-1 bg-[#091224] border border-slate-400/15 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setArrivalMode('preset')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        arrivalMode === 'preset'
                          ? 'bg-teal-500/20 text-teal-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Duration
                    </button>
                    <button
                      type="button"
                      onClick={() => setArrivalMode('custom')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        arrivalMode === 'custom'
                          ? 'bg-teal-500/20 text-teal-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Clock Time
                    </button>
                  </div>
                </div>

                {arrivalMode === 'preset' ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[15, 30, 45, 60].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setPresetMinutes(mins)}
                        className={`min-h-[44px] rounded-xl text-xs font-semibold border transition-all duration-200 cursor-pointer ${
                          presetMinutes === mins
                            ? 'bg-teal-600/90 text-white border-teal-400/50 shadow-sm'
                            : 'bg-[#091224] text-slate-300 border-slate-400/15 hover:bg-[#132240] hover:text-white'
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white font-mono tabular-nums focus:border-teal-400 focus:outline-none"
                  />
                )}
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={attachStartGps}
                  onChange={(e) => setAttachStartGps(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-teal-400"
                />
                <span>
                  Attach current GPS coordinates when starting (requests location permission if not already granted)
                </span>
              </label>

              {geoLoading && (
                <div className="rounded-xl bg-[#0A1730] border border-teal-400/20 p-3 loading-shimmer">
                  <p className="text-xs text-slate-300">Fetching GPS coordinates…</p>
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
                        ? 'Location is not supported on this browser or device. Enter your starting location manually above.'
                        : geoError ||
                          'Location-based GPS cannot work without permission. Allow Location in browser settings and retry, or enter your starting location manually.'
                    }
                    actionLabel={
                      geoPermission !== PermissionStateValue.UNSUPPORTED
                        ? 'Retry Location'
                        : undefined
                    }
                    onAction={
                      geoPermission !== PermissionStateValue.UNSUPPORTED
                        ? () => void handleUseCurrentGps()
                        : undefined
                    }
                    actionDisabled={geoLoading}
                  />
                )}

              {formError && <NoticeBanner variant="error" message={formError} role="alert" />}

              {notifBlockedOrUnsupported && (
                <NoticeBanner
                  variant="warning"
                  message={
                    typeof Notification === 'undefined'
                      ? 'Browser notifications are not supported here. Safe Journey will still display an in-app overdue banner while SheSafe is open.'
                      : 'Browser notifications are blocked. Enable them in browser settings if desired; an in-app overdue banner will still show while SheSafe is open.'
                  }
                />
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md shadow-teal-950/50"
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Start Journey</span>
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Active Journey Countdown */}
              <div
                className={`rounded-2xl p-5 border ${
                  activeJourney.status === JourneyStatus.OVERDUE
                    ? 'bg-red-950/50 border-red-400/35'
                    : 'bg-[#0A1833]/90 border-teal-400/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        activeJourney.status === JourneyStatus.OVERDUE ? 'text-red-200' : 'text-teal-300'
                      }`}
                    >
                      {activeJourney.status === JourneyStatus.OVERDUE
                        ? 'Arrival Check-in Overdue'
                        : 'Journey Timer Active'}
                    </p>
                    <p className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-white mt-1">
                      {formatCountdown(remainingMs)}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-300">
                    <p>Expected arrival</p>
                    <p className="font-mono tabular-nums font-semibold text-white">
                      {new Date(activeJourney.expectedArrivalAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-400/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400">From:</span>{' '}
                    <span className="font-semibold text-white">{activeJourney.startLocation}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">To:</span>{' '}
                    <span className="font-semibold text-white">{activeJourney.destination}</span>
                  </div>
                </div>
              </div>

              {/* Overdue Emergency Notification Option */}
              {activeJourney.status === JourneyStatus.OVERDUE && (
                <div className="rounded-2xl bg-red-950/45 border border-red-400/35 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-red-100">
                        You haven’t confirmed arrival yet
                      </p>
                      <p className="text-xs text-red-200/85">
                        If you are safe, tap “I’ve Reached Safely” below. If you need help, prepare an overdue alert for your contact or call 112.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {primaryContact ? (
                      !confirmOverdueSms ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmOverdueSms(true);
                            setConfirmOverdue112(false);
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" aria-hidden="true" />
                          <span>Prepare SMS to {primaryContact.name}</span>
                        </button>
                      ) : null
                    ) : (
                      <button
                        type="button"
                        onClick={onNavigateToCircle}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#162952] border border-teal-400/30 text-teal-200 text-xs font-semibold cursor-pointer"
                      >
                        Add Contact in Safety Circle
                      </button>
                    )}

                    {!confirmOverdue112 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmOverdue112(true);
                          setConfirmOverdueSms(false);
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0A1429] border border-red-400/35 text-red-100 hover:bg-red-900/45 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <PhoneCall className="w-4 h-4" aria-hidden="true" />
                        <span>Call 112</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <a
                          href="tel:112"
                          onClick={() => {
                            setConfirmOverdue112(false);
                            setOverdueFeedback(
                              'Opened your device phone app for 112. Complete the call there — if calling is unavailable on this device, dial 112 from your phone.'
                            );
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
                        >
                          <PhoneCall className="w-4 h-4" aria-hidden="true" />
                          <span>Confirm & Open Dialer (112)</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setConfirmOverdue112(false)}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0A1429] border border-red-400/25 text-red-100 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  {confirmOverdueSms && primaryContact && (
                    <div className="rounded-xl bg-[#091224] border border-red-400/30 p-3.5 space-y-3">
                      <p className="text-xs font-semibold text-white">
                        Review & confirm overdue alert to {primaryContact.name} ({formatPhoneDisplay(primaryContact.phone)}):
                      </p>
                      <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-[#070E1E] border border-slate-400/15 rounded-lg p-3">
                        {overdueSmsBody}
                      </pre>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildSmsUri(primaryContact.phone, overdueSmsBody)}
                          onClick={() => {
                            setConfirmOverdueSms(false);
                            setOverdueFeedback(
                              `Opened your device messaging app for ${primaryContact.name}. Tap Send there — if SMS cannot open on this device, use your phone’s messaging app.`
                            );
                          }}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-2"
                        >
                          <MessageSquare className="w-4 h-4" aria-hidden="true" />
                          <span>Confirm & Open SMS App</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setConfirmOverdueSms(false)}
                          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-400/20 text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {overdueFeedback && (
                    <NoticeBanner variant="info" message={overdueFeedback} role="status" />
                  )}
                </div>
              )}

              {/* Primary Journey Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={onCompleteJourney}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 shadow-md shadow-teal-950/50"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>I’ve Reached Safely</span>
                </button>

                {!confirmCancel ? (
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#132240] text-sm font-semibold text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Cancel Journey</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onCancelJourney}
                      className="min-h-[48px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(false)}
                      className="min-h-[48px] px-3 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Honest Tracking Scope & Recent Check-ins */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-teal-300" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-white">
                How Safe Journey Works
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              SheSafe keeps your arrival countdown locally on this device while the app is open and triggers an overdue reminder if you do not confirm safe arrival on time.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Important: Browser-based apps do not run continuous background GPS tracking when closed or locked. For live movement sharing across a long cab ride, share your live trip link in your messaging or maps app as well.
            </p>
          </div>

          {journeyHistory.length > 0 && (
            <div className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-white">
                Recent Safe Arrivals
              </h3>
              <ul className="divide-y divide-slate-400/12">
                {journeyHistory.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5">
                    <p className="font-semibold text-white">{item.destination}</p>
                    <p className="text-slate-400">
                      From {item.startLocation} ·{' '}
                      {item.completedAt
                        ? `Reached at ${new Date(item.completedAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : 'Completed'}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
