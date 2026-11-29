import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { FakeCallOverlay } from './components/FakeCallOverlay';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SosModal } from './components/SosModal';
import { TopNav } from './components/TopNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { EmergencyNumbersView } from './components/views/EmergencyNumbersView';
import { FakeCallView } from './components/views/FakeCallView';
import { HomeDashboard } from './components/views/HomeDashboard';
import { NearbySafePlacesView } from './components/views/NearbySafePlacesView';
import { SafeJourneyView } from './components/views/SafeJourneyView';
import { SafetyCircleView } from './components/views/SafetyCircleView';
import { SafetyTipsView } from './components/views/SafetyTipsView';
import { SettingsView } from './components/views/SettingsView';
import { useGeolocation } from './hooks/useGeolocation';
import {
  AppRoute,
  AppSettings,
  EmergencyContact,
  FakeCallConfig,
  FakeCallPhase,
  JourneyStatus,
  SafeJourney,
} from './types/shesafe';
import {
  appendJourneyHistory,
  clearAllLocalData,
  DEFAULT_FAKE_CALL,
  DEFAULT_SETTINGS,
  loadActiveJourney,
  loadFakeCallSchedule,
  loadJourneyHistory,
  loadPrimaryContact,
  loadSavedTipIds,
  loadSettings,
  saveActiveJourney,
  saveFakeCallSchedule,
  savePrimaryContact,
  saveSavedTipIds,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.HOME);
  const [sosOpen, setSosOpen] = useState(false);

  const [primaryContact, setPrimaryContact] = useState<EmergencyContact | null>(() =>
    loadPrimaryContact()
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [savedTipIds, setSavedTipIds] = useState<string[]>(() => loadSavedTipIds());

  // Safe Journey persistent state + live tick
  const [activeJourney, setActiveJourney] = useState<SafeJourney | null>(() => loadActiveJourney());
  const [journeyHistory, setJourneyHistory] = useState<SafeJourney[]>(() => loadJourneyHistory());
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Fake Call state (restored from localStorage if still scheduled)
  const [fakeCall, setFakeCall] = useState<FakeCallConfig>(() => loadFakeCallSchedule());

  const geo = useGeolocation();

  // Global 1-second ticker for active journey countdown and scheduled fake call
  useEffect(() => {
    const needsTick =
      Boolean(activeJourney) || fakeCall.phase === FakeCallPhase.SCHEDULED;
    if (!needsTick) return undefined;

    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeJourney, fakeCall.phase]);

  // Monitor Safe Journey arrival deadline
  useEffect(() => {
    if (!activeJourney) return;
    if (
      activeJourney.status === JourneyStatus.ACTIVE &&
      nowMs >= activeJourney.expectedArrivalAt
    ) {
      const updated: SafeJourney = {
        ...activeJourney,
        status: JourneyStatus.OVERDUE,
        overdueNotified: true,
      };
      setActiveJourney(updated);
      saveActiveJourney(updated);

      if (
        settings.journeyNotificationsEnabled &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('SheSafe — Safe Journey Check-in Overdue', {
            body: `Expected arrival at ${activeJourney.destination} has passed. Confirm you reached safely or notify your Safety Circle.`,
          });
        } catch {
          // Ignore browser notification failure
        }
      }
    }
  }, [activeJourney, nowMs, settings.journeyNotificationsEnabled]);

  // Monitor Fake Call trigger time
  useEffect(() => {
    if (
      fakeCall.phase === FakeCallPhase.SCHEDULED &&
      fakeCall.triggerAt !== null &&
      nowMs >= fakeCall.triggerAt
    ) {
      saveFakeCallSchedule(null);
      setFakeCall((prev) => ({
        ...prev,
        phase: FakeCallPhase.RINGING,
        triggerAt: null,
      }));
    }
  }, [fakeCall.phase, fakeCall.triggerAt, nowMs]);

  const handleSaveContact = useCallback((contact: EmergencyContact | null) => {
    setPrimaryContact(contact);
    savePrimaryContact(contact);
  }, []);

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleToggleSaveTip = useCallback((tipId: string) => {
    setSavedTipIds((prev) => {
      const next = prev.includes(tipId)
        ? prev.filter((id) => id !== tipId)
        : [...prev, tipId];
      saveSavedTipIds(next);
      return next;
    });
  }, []);

  const handleStartJourney = useCallback((journey: SafeJourney) => {
    setNowMs(Date.now());
    setActiveJourney(journey);
    saveActiveJourney(journey);
  }, []);

  const handleCompleteJourney = useCallback(() => {
    if (!activeJourney) return;
    const completed: SafeJourney = {
      ...activeJourney,
      startCoords: undefined,
      status: JourneyStatus.COMPLETED,
      completedAt: Date.now(),
    };
    const nextHistory = appendJourneyHistory(completed);
    setJourneyHistory(nextHistory);
    setActiveJourney(null);
    saveActiveJourney(null);
  }, [activeJourney]);

  const handleCancelJourney = useCallback(() => {
    setActiveJourney(null);
    saveActiveJourney(null);
  }, []);

  const handleClearAllData = useCallback(() => {
    clearAllLocalData();
    geo.clearLocation();
    setPrimaryContact(null);
    setActiveJourney(null);
    setJourneyHistory([]);
    setSavedTipIds([]);
    setSettings({ ...DEFAULT_SETTINGS });
    setFakeCall({ ...DEFAULT_FAKE_CALL });
  }, [geo.clearLocation]);

  const handleScheduleFakeCall = useCallback(
    (callerName: string, callerSubtitle: string, delaySeconds: number) => {
      const now = Date.now();
      setNowMs(now);
      if (delaySeconds <= 0) {
        saveFakeCallSchedule(null);
        setFakeCall({
          callerName,
          callerSubtitle,
          phase: FakeCallPhase.RINGING,
          triggerAt: null,
          delaySeconds: 0,
        });
      } else {
        const scheduled: FakeCallConfig = {
          callerName,
          callerSubtitle,
          phase: FakeCallPhase.SCHEDULED,
          triggerAt: now + delaySeconds * 1000,
          delaySeconds,
        };
        saveFakeCallSchedule(scheduled);
        setFakeCall(scheduled);
      }
    },
    []
  );

  const handleCancelFakeCall = useCallback(() => {
    saveFakeCallSchedule(null);
    setFakeCall((prev) => ({
      ...prev,
      phase: FakeCallPhase.IDLE,
      triggerAt: null,
    }));
  }, []);

  const handleNavigate = useCallback((route: AppRoute) => {
    setShowWelcome(false);
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRequestLocation = useCallback(() => {
    return geo.requestLocation(true);
  }, [geo.requestLocation]);

  const handleEnterDashboard = useCallback(() => {
    setCurrentRoute(AppRoute.HOME);
    setShowWelcome(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackToWelcome = useCallback(() => {
    setShowWelcome(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const journeyRemainingMs = activeJourney
    ? activeJourney.expectedArrivalAt - nowMs
    : 0;

  const fakeCallRemainingSec =
    fakeCall.phase === FakeCallPhase.SCHEDULED && fakeCall.triggerAt !== null
      ? Math.max(0, Math.ceil((fakeCall.triggerAt - nowMs) / 1000))
      : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-[#070E1E] via-[#0A142B] to-[#081124] text-slate-100 overflow-x-clip">
        {/* Subtle ambient midnight glow layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div className="ambient-orb absolute -top-36 -left-24 w-[420px] h-[420px] rounded-full bg-teal-500/10 blur-[120px]" />
          <div className="ambient-orb-delayed absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-violet-400/10 blur-[130px]" />
          <div className="ambient-orb absolute -bottom-40 left-1/3 w-[380px] h-[380px] rounded-full bg-blue-600/10 blur-[120px]" />
        </div>

        <AnimatePresence mode="wait">
          {showWelcome ? (
            <motion.div
              key="welcome-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col"
            >
              <WelcomeScreen onContinue={handleEnterDashboard} />
            </motion.div>
          ) : (
            <motion.div
              key="main-app-shell"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col"
            >
              <TopNav
                currentRoute={currentRoute}
                onNavigate={handleNavigate}
                onTriggerSos={() => setSosOpen(true)}
              />

              <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentRoute}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
              {currentRoute === AppRoute.HOME && (
                <HomeDashboard
                  settings={settings}
                  primaryContact={primaryContact}
                  activeJourney={activeJourney}
                  journeyRemainingMs={journeyRemainingMs}
                  fakeCall={fakeCall}
                  fakeCallRemainingSec={fakeCallRemainingSec}
                  geoPermission={geo.permission}
                  onNavigate={handleNavigate}
                  onTriggerSos={() => setSosOpen(true)}
                  onBackToWelcome={handleBackToWelcome}
                />
              )}

              {currentRoute === AppRoute.SAFETY_CIRCLE && (
                <SafetyCircleView
                  primaryContact={primaryContact}
                  onSaveContact={handleSaveContact}
                  coords={geo.coords}
                  geoLoading={geo.loading}
                  geoError={geo.error}
                  geoPermission={geo.permission}
                  onRequestLocation={handleRequestLocation}
                />
              )}

              {currentRoute === AppRoute.SAFE_JOURNEY && (
                <SafeJourneyView
                  primaryContact={primaryContact}
                  activeJourney={activeJourney}
                  journeyHistory={journeyHistory}
                  remainingMs={journeyRemainingMs}
                  coords={geo.coords}
                  geoLoading={geo.loading}
                  geoError={geo.error}
                  geoPermission={geo.permission}
                  journeyNotificationsEnabled={settings.journeyNotificationsEnabled}
                  onRequestLocation={handleRequestLocation}
                  onStartJourney={handleStartJourney}
                  onCompleteJourney={handleCompleteJourney}
                  onCancelJourney={handleCancelJourney}
                  onNavigateToCircle={() => handleNavigate(AppRoute.SAFETY_CIRCLE)}
                />
              )}

              {currentRoute === AppRoute.NEARBY_PLACES && (
                <NearbySafePlacesView
                  coords={geo.coords}
                  lastKnownCoords={geo.lastKnownCoords}
                  geoLoading={geo.loading}
                  geoError={geo.error}
                  geoPermission={geo.permission}
                  onRequestLocation={handleRequestLocation}
                />
              )}

              {currentRoute === AppRoute.FAKE_CALL && (
                <FakeCallView
                  fakeCall={fakeCall}
                  remainingSec={fakeCallRemainingSec}
                  onScheduleFakeCall={handleScheduleFakeCall}
                  onCancelFakeCall={handleCancelFakeCall}
                />
              )}

              {currentRoute === AppRoute.EMERGENCY_NUMBERS && <EmergencyNumbersView />}

              {currentRoute === AppRoute.SAFETY_TIPS && (
                <SafetyTipsView
                  savedTipIds={savedTipIds}
                  onToggleSaveTip={handleToggleSaveTip}
                />
              )}

              {currentRoute === AppRoute.SETTINGS && (
                <SettingsView
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  primaryContact={primaryContact}
                  geoPermission={geo.permission}
                  geoLoading={geo.loading}
                  geoError={geo.error}
                  onRefreshGeoPermission={geo.refreshPermission}
                  onTestLocation={handleRequestLocation}
                  onClearAllData={handleClearAllData}
                  onNavigate={handleNavigate}
                />
              )}
                  </motion.div>
                </AnimatePresence>
              </main>

              <footer className="relative z-10 border-t border-slate-400/15 bg-[#081024]/70 backdrop-blur-md py-5 pb-22 md:pb-5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-slate-300 font-medium">
                      SheSafe · Women’s Personal Safety Companion
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-300/90 font-medium">Developed by Rimjhim Dubey</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <button
                      type="button"
                      onClick={handleBackToWelcome}
                      className="hover:text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Welcome
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate(AppRoute.SAFETY_TIPS)}
                      className="hover:text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Safety Tips
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate(AppRoute.FAKE_CALL)}
                      className="hover:text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Fake Call
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate(AppRoute.SETTINGS)}
                      className="hover:text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Privacy & Settings
                    </button>
                  </div>
                </div>
              </footer>

              <MobileBottomNav currentRoute={currentRoute} onNavigate={handleNavigate} />
            </motion.div>
          )}
        </AnimatePresence>

        <SosModal
          isOpen={sosOpen}
          onClose={() => setSosOpen(false)}
          primaryContact={primaryContact}
          includeTimestamp={settings.includeTimestampInSos}
          coords={geo.coords}
          lastKnownCoords={geo.lastKnownCoords}
          geoLoading={geo.loading}
          geoError={geo.error}
          geoPermission={geo.permission}
          onRequestLocation={handleRequestLocation}
          onNavigateToCircle={() => handleNavigate(AppRoute.SAFETY_CIRCLE)}
        />

        <FakeCallOverlay
          config={fakeCall}
          soundEnabled={settings.fakeCallSoundEnabled}
          vibrationEnabled={settings.vibrationEnabled}
          onAnswer={() =>
            setFakeCall((prev) => ({
              ...prev,
              phase: FakeCallPhase.CONNECTED,
            }))
          }
          onDeclineOrEnd={handleCancelFakeCall}
        />
      </div>
    </MotionConfig>
  );
}
