import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { FakeCallConfig, FakeCallPhase } from '../types/shesafe';
import { startFakeRingtone, stopFakeRingtone } from '../utils/audio';

interface FakeCallOverlayProps {
  config: FakeCallConfig;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onAnswer: () => void;
  onDeclineOrEnd: () => void;
}

function formatCallDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FakeCallOverlay: React.FC<FakeCallOverlayProps> = ({
  config,
  soundEnabled,
  vibrationEnabled,
  onAnswer,
  onDeclineOrEnd,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  const isVisible = config.phase === FakeCallPhase.RINGING || config.phase === FakeCallPhase.CONNECTED;

  useEffect(() => {
    if (config.phase === FakeCallPhase.IDLE || config.phase === FakeCallPhase.RINGING) {
      setElapsedSeconds(0);
      setMuted(false);
      setSpeaker(false);
    }
  }, [config.phase]);

  useEffect(() => {
    if (config.phase === FakeCallPhase.RINGING) {
      startFakeRingtone(soundEnabled, vibrationEnabled);
      return () => {
        stopFakeRingtone();
      };
    }
    stopFakeRingtone();
    return undefined;
  }, [config.phase, soundEnabled, vibrationEnabled]);

  useEffect(() => {
    if (config.phase !== FakeCallPhase.CONNECTED) return undefined;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [config.phase]);

  if (!isVisible) return null;

  const initials = config.callerName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'C';

  return (
    <div
      className="fixed inset-0 z-50 bg-gradient-to-b from-[#050B18] via-[#0B1733] to-[#0E1F3A] text-white flex flex-col justify-between px-6 py-10 sm:py-14"
      role="dialog"
      aria-modal="true"
      aria-label="Simulated incoming call"
    >
      {/* Top Disclosure & Caller Info */}
      <div className="flex flex-col items-center text-center mt-4 space-y-4">
        <p className="text-xs font-medium tracking-wide text-slate-300">
          In-App Call Simulation · Not a real cellular call
        </p>

        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-teal-500/80 via-[#193366] to-violet-400/75 flex items-center justify-center shadow-2xl border border-white/20 mt-4">
          <span className="font-display text-3xl font-bold text-white">{initials}</span>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {config.callerName || 'Mom'}
          </h2>
          <p className="text-sm text-slate-300">{config.callerSubtitle || 'Mobile · India'}</p>
          <p className="font-mono tabular-nums text-sm font-medium text-teal-300 pt-1">
            {config.phase === FakeCallPhase.RINGING
              ? 'Simulated incoming call…'
              : `Simulated Call Connected · ${formatCallDuration(elapsedSeconds)}`}
          </p>
        </div>
      </div>

      {/* Middle Helpful Cue when Answered */}
      {config.phase === FakeCallPhase.CONNECTED && (
        <div className="max-w-md mx-auto w-full space-y-6">
          <div className="rounded-2xl bg-white/8 backdrop-blur-md border border-slate-300/15 p-4 text-center space-y-1.5">
            <p className="text-xs font-medium text-violet-200">Suggested spoken cue</p>
            <p className="text-sm text-slate-100 leading-relaxed">
              “Yes, I’m right outside the main gate now — I see you near the counter, walking over in 30 seconds.”
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className={`min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-1.5 text-xs font-medium transition-all duration-200 cursor-pointer border ${
                muted
                  ? 'bg-teal-400/20 border-teal-300/45 text-teal-100'
                  : 'bg-white/8 border-white/10 text-white hover:bg-white/12'
              }`}
            >
              {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSpeaker((s) => !s)}
              className={`min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-1.5 text-xs font-medium transition-all duration-200 cursor-pointer border ${
                speaker
                  ? 'bg-teal-400/20 border-teal-300/45 text-teal-100'
                  : 'bg-white/8 border-white/10 text-white hover:bg-white/12'
              }`}
            >
              {speaker ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              <span>{speaker ? 'Speaker On' : 'Speaker'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Action Controls */}
      <div className="max-w-sm mx-auto w-full pb-4">
        {config.phase === FakeCallPhase.RINGING ? (
          <div className="flex items-center justify-around gap-8">
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={onDeclineOrEnd}
                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 active:scale-95 flex items-center justify-center shadow-lg shadow-red-950/50 transition-all cursor-pointer"
                aria-label="Decline simulated call"
              >
                <PhoneOff className="w-7 h-7 text-white" />
              </button>
              <span className="text-xs font-medium text-slate-200">Decline</span>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={onAnswer}
                className="w-16 h-16 rounded-full bg-teal-600 hover:bg-teal-500 active:scale-95 flex items-center justify-center shadow-lg shadow-teal-950/50 transition-all cursor-pointer"
                aria-label="Answer simulated call"
              >
                <Phone className="w-7 h-7 text-white" />
              </button>
              <span className="text-xs font-medium text-slate-200">Answer</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={onDeclineOrEnd}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 active:scale-95 flex items-center justify-center shadow-lg shadow-red-950/50 transition-all cursor-pointer"
              aria-label="End simulated call"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </button>
            <span className="text-xs font-medium text-slate-200">End Call</span>
          </div>
        )}
      </div>
    </div>
  );
};
