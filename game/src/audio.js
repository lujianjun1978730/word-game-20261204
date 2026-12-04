// LETTER LOOT sounds: tiny WebAudio blips, generated in code — no audio
// files, no network. The context starts on the first user gesture, and every
// call is guarded so a browser without audio still plays fine.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function unlockAudio() {
  const ac = audio();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function blip(freq, seconds, type = 'sine', when = 0, volume = 0.08) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + seconds);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

export const sfx = {
  tap() { blip(660, 0.05, 'triangle', 0, 0.04); },
  good() { blip(523, 0.09, 'sine'); blip(784, 0.12, 'sine', 0.08); },
  bad() { blip(160, 0.16, 'square', 0, 0.05); },
  shuffle() { blip(392, 0.07, 'triangle'); blip(523, 0.07, 'triangle', 0.06); blip(659, 0.09, 'triangle', 0.12); },
  end() { blip(523, 0.12, 'sine'); blip(392, 0.12, 'sine', 0.12); blip(262, 0.2, 'sine', 0.24); },
};
