import React, { useState } from 'react';
import { Clock, Info, PhoneIncoming, XCircle } from 'lucide-react';
import { FakeCallConfig, FakeCallPhase } from '../../types/shesafe';
import { sanitizeTextInput } from '../../utils/storage';
import { NoticeBanner } from '../NoticeBanner';

interface FakeCallViewProps {
  fakeCall: FakeCallConfig;
  remainingSec: number;
  onScheduleFakeCall: (callerName: string, callerSubtitle: string, delaySeconds: number) => void;
  onCancelFakeCall: () => void;
}

const CALLER_PRESETS = [
  { name: 'Mom', subtitle: 'Mobile · Family' },
  { name: 'Didi', subtitle: 'Mobile · Family' },
  { name: 'Home', subtitle: 'Home Landline' },
  { name: 'Cab / Pickup Outside', subtitle: 'Mobile · India' },
];

const DELAY_OPTIONS = [
  { label: 'Ring Now', seconds: 0 },
  { label: '5 sec', seconds: 5 },
  { label: '15 sec', seconds: 15 },
  { label: '30 sec', seconds: 30 },
  { label: '1 min', seconds: 60 },
  { label: '3 min', seconds: 180 },
];

export const FakeCallView: React.FC<FakeCallViewProps> = ({
  fakeCall,
  remainingSec,
  onScheduleFakeCall,
  onCancelFakeCall,
}) => {
  const [callerName, setCallerName] = useState(fakeCall.callerName || 'Mom');
  const [callerSubtitle, setCallerSubtitle] = useState(fakeCall.callerSubtitle || 'Mobile · Family');
  const [delaySeconds, setDelaySeconds] = useState<number>(15);

  const isScheduled = fakeCall.phase === FakeCallPhase.SCHEDULED;
  const audioSupported =
    typeof window !== 'undefined' &&
    Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext
    );
  const vibrationSupported =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    onScheduleFakeCall(
      sanitizeTextInput(callerName, 40) || 'Mom',
      sanitizeTextInput(callerSubtitle, 50) || 'Mobile · India',
      delaySeconds
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Fake Incoming Call
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Schedule a simulated incoming call screen with synthesized ringtone to help you step away from uncomfortable situations politely.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-5">
          {isScheduled ? (
            <div className="rounded-2xl bg-[#0A1833]/90 border border-teal-400/25 p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-teal-300">Simulated Call Scheduled</p>
                  <h2 className="font-display text-xl font-bold text-white mt-0.5">
                    {fakeCall.callerName}
                  </h2>
                  <p className="text-xs text-slate-300">{fakeCall.callerSubtitle}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Rings in</p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-teal-200">
                    {remainingSec}s
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-300">
                Keep SheSafe open in the foreground — the simulated incoming call screen will appear automatically across any tab when the countdown ends.
              </p>

              <button
                type="button"
                onClick={onCancelFakeCall}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-red-950/45 border border-red-400/35 hover:bg-red-950/75 text-red-100 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <XCircle className="w-4 h-4" aria-hidden="true" />
                <span>Cancel Fake Call</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSchedule} className="space-y-5">
              <div>
                <label htmlFor="fake-caller-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Caller Name
                </label>
                <input
                  id="fake-caller-name"
                  type="text"
                  maxLength={40}
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  placeholder="Enter caller name (e.g., Mom, Didi, Priya)"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />

                <div className="flex flex-wrap gap-2 mt-2.5">
                  {CALLER_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setCallerName(preset.name);
                        setCallerSubtitle(preset.subtitle);
                      }}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        callerName === preset.name
                          ? 'bg-teal-600/90 text-white border-teal-400/50'
                          : 'bg-[#091224] text-slate-300 border-slate-400/15 hover:bg-[#132240] hover:text-white'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="fake-caller-sub" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Caller Label
                </label>
                <input
                  id="fake-caller-sub"
                  type="text"
                  maxLength={50}
                  value={callerSubtitle}
                  onChange={(e) => setCallerSubtitle(e.target.value)}
                  placeholder="Mobile · Family"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-200">Select Call Time</span>
                <div className="grid grid-cols-3 gap-2">
                  {DELAY_OPTIONS.map((opt) => (
                    <button
                      key={opt.seconds}
                      type="button"
                      onClick={() => setDelaySeconds(opt.seconds)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                        delaySeconds === opt.seconds
                          ? 'bg-teal-600/90 text-white border-teal-400/50'
                          : 'bg-[#091224] text-slate-300 border-slate-400/15 hover:bg-[#132240] hover:text-white'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md shadow-teal-950/50"
              >
                <PhoneIncoming className="w-4 h-4" aria-hidden="true" />
                <span>
                  {delaySeconds === 0 ? 'Trigger Simulated Call Now' : `Schedule Fake Call (${delaySeconds}s)`}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Simulation Disclosure Card */}
        <div className="lg:col-span-5 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-violet-400/15 border border-violet-300/25 text-violet-200 flex items-center justify-center">
            <Info className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-white">
            Important Simulation Notice
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            This feature is strictly an <strong className="text-white">in-app visual and audio simulation</strong> designed for personal deterrence. It does not place a real cellular call, connect to telecom networks, or spoof real caller IDs.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Tip: Make sure your device media volume is turned up so the synthesized ringtone is audible, or keep vibration enabled in Settings.
          </p>
          {(!audioSupported || !vibrationSupported) && (
            <NoticeBanner
              variant={!audioSupported ? 'warning' : 'info'}
              message={
                !audioSupported && !vibrationSupported
                  ? 'Synthesized ringtone audio and device vibration are not supported in this browser. The simulated call screen will still appear.'
                  : !audioSupported
                    ? 'Synthesized ringtone audio is not supported in this browser. The simulated call screen will still appear visually.'
                    : 'Device vibration is not supported on this browser or device.'
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
