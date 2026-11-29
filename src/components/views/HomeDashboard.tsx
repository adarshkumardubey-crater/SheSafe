import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Compass,
  PhoneCall,
  PhoneIncoming,
  Route,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AppRoute,
  AppSettings,
  EmergencyContact,
  FakeCallConfig,
  FakeCallPhase,
  JourneyStatus,
  PermissionStateValue,
  SafeJourney,
} from '../../types/shesafe';
import { formatPhoneDisplay } from '../../utils/storage';
import { SheSafeLogo } from '../SheSafeLogo';

interface HomeDashboardProps {
  settings: AppSettings;
  primaryContact: EmergencyContact | null;
  activeJourney: SafeJourney | null;
  journeyRemainingMs: number;
  fakeCall: FakeCallConfig;
  fakeCallRemainingSec: number;
  geoPermission: PermissionStateValue;
  onNavigate: (route: AppRoute) => void;
  onTriggerSos: () => void;
  onBackToWelcome: () => void;
}


function formatCompactCountdown(ms: number): string {
  const absSec = Math.max(0, Math.floor(Math.abs(ms) / 1000));
  const mins = Math.floor(absSec / 60);
  const secs = absSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  settings,
  primaryContact,
  activeJourney,
  journeyRemainingMs,
  fakeCall,
  fakeCallRemainingSec,
  geoPermission,
  onNavigate,
  onTriggerSos,
  onBackToWelcome,
}) => {
  const displayName = settings.userName.trim();

  const quickAccessCards = [
    {
      route: AppRoute.SAFETY_CIRCLE,
      title: 'Safety Circle',
      description: primaryContact
        ? `Primary contact: ${primaryContact.name} (${formatPhoneDisplay(primaryContact.phone)})`
        : 'Add one trusted contact to prepare instant GPS location alerts.',
      actionText: primaryContact ? 'Manage or share location' : 'Add emergency contact',
      Icon: Users,
      accentBox: 'bg-teal-400/15 border-teal-400/25 text-teal-300',
    },
    {
      route: AppRoute.SAFE_JOURNEY,
      title: 'Safe Journey',
      description: activeJourney
        ? activeJourney.status === JourneyStatus.OVERDUE
          ? `Check-in overdue for trip to ${activeJourney.destination}`
          : `${formatCompactCountdown(journeyRemainingMs)} left to reach ${activeJourney.destination}`
        : 'Set your start, destination, and arrival time with check-in reminders.',
      actionText: activeJourney ? 'View active journey' : 'Start a safe journey',
      Icon: Route,
      accentBox: 'bg-violet-400/15 border-violet-300/25 text-violet-200',
    },
    {
      route: AppRoute.NEARBY_PLACES,
      title: 'Nearby Safe Places',
      description: 'Search Police Stations, Hospitals, Women Help Centres, and Metro/Bus hubs across India.',
      actionText: 'Find nearby places',
      Icon: Compass,
      accentBox: 'bg-teal-400/15 border-teal-400/25 text-teal-300',
    },
    {
      route: AppRoute.FAKE_CALL,
      title: 'Fake Call',
      description:
        fakeCall.phase === FakeCallPhase.SCHEDULED
          ? `Simulated call from ${fakeCall.callerName} in ${fakeCallRemainingSec}s`
          : 'Schedule a realistic in-app simulated incoming call to exit uncomfortable situations.',
      actionText: fakeCall.phase === FakeCallPhase.SCHEDULED ? 'Manage scheduled call' : 'Schedule fake call',
      Icon: PhoneIncoming,
      accentBox: 'bg-violet-400/15 border-violet-300/25 text-violet-200',
    },
    {
      route: AppRoute.EMERGENCY_NUMBERS,
      title: 'Emergency Numbers',
      description: 'Direct access with dial confirmation for 112, 181, 102, 101, 1930, and 1098.',
      actionText: 'View Indian helplines',
      Icon: PhoneCall,
      accentBox: 'bg-teal-400/15 border-teal-400/25 text-teal-300',
    },
    {
      route: AppRoute.SAFETY_TIPS,
      title: 'Safety Tips',
      description: 'Practical advice for personal, travel, online, public transport, and emergency readiness.',
      actionText: 'Browse safety guides',
      Icon: ShieldCheck,
      accentBox: 'bg-violet-400/15 border-violet-300/25 text-violet-200',
    },
  ];

  const locationLabel =
    geoPermission === PermissionStateValue.GRANTED
      ? 'Location allowed'
      : geoPermission === PermissionStateValue.DENIED
        ? 'Location blocked'
        : geoPermission === PermissionStateValue.UNSUPPORTED
          ? 'Location unsupported'
          : 'Location prompt ready';

  return (
    <div className="space-y-8">
      {/* Screen Flow Back Control */}
      <div className="flex items-center text-xs text-slate-400">
        <button
          type="button"
          onClick={onBackToWelcome}
          className="min-h-[36px] px-2.5 py-1.5 -ml-2.5 rounded-lg inline-flex items-center gap-1.5 text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Welcome</span>
        </button>
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SheSafeLogo size={38} />
              <div>
                <p className="text-xs font-medium text-violet-200">
                  {displayName ? `${displayName} · SheSafe India · Personal Safety Companion` : 'SheSafe India · Personal Safety Companion'}
                </p>
                <p className="text-xs text-slate-400">
                  {locationLabel} · Data stored locally on device
                </p>
              </div>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-white leading-tight text-balance">
              Stay Confident. Stay Connected. Stay Safe.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Quick access to SOS alert preparation, trusted Safety Circle sharing, arrival check-ins, dynamic Google Maps safe-place searches, and verified Indian helplines.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-400/15 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-medium text-white">
                {primaryContact ? `Safety Circle: ${primaryContact.name}` : 'Safety Circle: Not configured'}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-300">
                {activeJourney
                  ? activeJourney.status === JourneyStatus.OVERDUE
                    ? 'Safe Journey overdue'
                    : `Safe Journey active (${formatCompactCountdown(journeyRemainingMs)})`
                  : 'No active journey'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.SETTINGS)}
              className="inline-flex items-center gap-1.5 font-semibold text-teal-300 hover:text-teal-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Settings & Permissions</span>
            </button>
          </div>
        </div>

        {/* Prominent SOS Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#122244] via-[#15284E] to-[#17264D] backdrop-blur-md text-white rounded-3xl border border-red-400/25 shadow-[0_20px_44px_-16px_rgba(127,29,29,0.45)] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-violet-200">Immediate Assistance</p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Emergency SOS Trigger
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Captures your GPS location link, prepares an emergency SMS for your primary contact, and gives one-tap access to 112.
            </p>
          </div>

          <div className="flex flex-col items-center sm:items-stretch gap-3">
            <button
              type="button"
              onClick={onTriggerSos}
              className="w-full min-h-[60px] px-6 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.98] text-white font-display text-base sm:text-lg font-bold flex items-center justify-center gap-3 shadow-lg shadow-red-950/60 ring-2 ring-red-400/35 transition-all duration-200 cursor-pointer"
            >
              <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Activate SOS Alert</span>
            </button>

            <div className="flex items-center justify-between gap-3 text-xs text-slate-300 pt-1">
              <span>Asks permission before sharing</span>
              <button
                type="button"
                onClick={() => onNavigate(AppRoute.EMERGENCY_NUMBERS)}
                className="font-semibold text-teal-300 hover:text-teal-200 hover:underline whitespace-nowrap cursor-pointer transition-colors"
              >
                Call 112 / 181 →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Active Alerts Banner if Journey Overdue */}
      {activeJourney && activeJourney.status === JourneyStatus.OVERDUE && (
        <section
          role="alert"
          className="rounded-2xl bg-red-950/55 backdrop-blur-md border border-red-400/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-red-100">
                Safe Journey Check-in Overdue ({activeJourney.destination})
              </p>
              <p className="text-xs text-red-200/90">
                Your expected arrival time has passed. Confirm you have reached safely or open Safe Journey to prepare an alert.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(AppRoute.SAFE_JOURNEY)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200"
          >
            Open Safe Journey
          </button>
        </section>
      )}

      {/* 6 Quick Access Modules */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white tracking-tight">
              Safety Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Choose a tool below for contacts, route check-ins, nearby searches, or emergency support.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickAccessCards.map(({ route, title, description, actionText, Icon, accentBox }) => (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              className="group text-left bg-[#0F1C36]/75 hover:bg-[#132342]/90 backdrop-blur-md rounded-2xl border border-slate-400/15 hover:border-teal-400/35 shadow-[0_12px_30px_-15px_rgba(2,8,23,0.65)] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer"
            >
              <div className="space-y-3">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${accentBox}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-white group-hover:text-teal-200 transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-400/12 flex items-center justify-between text-xs font-semibold text-teal-300 group-hover:text-teal-200">
                <span>{actionText}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Settings Quick Row */}
      <section className="bg-[#0F1C36]/75 backdrop-blur-md rounded-2xl border border-slate-400/15 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-violet-400/15 border border-violet-300/20 text-violet-200 flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Settings, Permissions & Privacy
            </h3>
            <p className="text-xs text-slate-400">
              Review location permission status, notification preferences, privacy details, and help guide.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(AppRoute.SETTINGS)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-teal-400/30 bg-[#0A1429] hover:bg-teal-400/12 text-sm font-semibold text-teal-200 whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          Open Settings
        </button>
      </section>
    </div>
  );
};
