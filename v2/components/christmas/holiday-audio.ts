// Lightweight Web Audio API holiday music-box chime synthesizer.
// Zero external MP3 files; muted by default until the recipient explicitly toggles sound on.

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new Ctx();
  }
  if (sharedAudioContext.state === "suspended") {
    void sharedAudioContext.resume().catch(() => undefined);
  }
  return sharedAudioContext;
}

function playBellTone(ctx: AudioContext, frequency: number, startTime: number, duration: number, volume: number) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency, startTime);
  overtone.type = "triangle";
  overtone.frequency.setValueAtTime(frequency * 2, startTime);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  overtone.start(startTime);
  osc.stop(startTime + duration + 0.05);
  overtone.stop(startTime + duration + 0.05);
}

export function playHolidayUnwrapChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + 0.03;
  // Sparkling F-major / holiday music-box arpeggio
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
  notes.forEach((freq, i) => {
    playBellTone(ctx, freq, now + i * 0.085, 1.15, i === notes.length - 1 ? 0.09 : 0.065);
  });
}

export function playHolidaySealPop() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;
  playBellTone(ctx, 783.99, now, 0.55, 0.055);
  playBellTone(ctx, 1174.66, now + 0.07, 0.8, 0.06);
}
