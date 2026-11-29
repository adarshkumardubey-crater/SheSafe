let audioCtx: AudioContext | null = null;
let ringIntervalId: number | null = null;
let vibrateIntervalId: number | null = null;

function playRingBurst(ctx: AudioContext) {
  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.14, now + 0.05);
  masterGain.gain.setValueAtTime(0.14, now + 0.85);
  masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
  masterGain.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sine';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(440, now);
  osc2.frequency.setValueAtTime(480, now);

  osc1.connect(masterGain);
  osc2.connect(masterGain);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 1.1);
  osc2.stop(now + 1.1);
}

export function startFakeRingtone(enableSound: boolean, enableVibration: boolean): void {
  stopFakeRingtone();

  if (enableSound && typeof window !== 'undefined') {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {
            // Audio playback blocked by browser autoplay policy
          });
        }
        playRingBurst(audioCtx);
        ringIntervalId = window.setInterval(() => {
          if (audioCtx && audioCtx.state !== 'closed') {
            try {
              playRingBurst(audioCtx);
            } catch {
              // Ignore audio node errors
            }
          }
        }, 2600);
      }
    } catch {
      // Audio playback blocked or unavailable in browser; visual ring continues smoothly.
    }
  }

  if (enableVibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([400, 200, 400]);
      vibrateIntervalId = window.setInterval(() => {
        try {
          navigator.vibrate([400, 200, 400]);
        } catch {
          // Ignore
        }
      }, 2600);
    } catch {
      // Vibration unsupported or blocked.
    }
  }
}

export function stopFakeRingtone(): void {
  if (ringIntervalId !== null) {
    window.clearInterval(ringIntervalId);
    ringIntervalId = null;
  }
  if (vibrateIntervalId !== null) {
    window.clearInterval(vibrateIntervalId);
    vibrateIntervalId = null;
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore
    }
  }
  if (audioCtx) {
    const ctxToClose = audioCtx;
    audioCtx = null;
    try {
      ctxToClose.close().catch(() => {
        // Ignore AudioContext close rejections
      });
    } catch {
      // Ignore
    }
  }
}
