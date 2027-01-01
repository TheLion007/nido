/** Un chat qui ronronne, puis un petit ronflement. Tout est fabriqué ici, sans fichier son. */
export function purr() {
  const ctx = new AudioContext();
  const t = ctx.currentTime;

  // Le ronron : un grondement grave qui bat environ vingt-cinq fois par seconde.
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 260;
  const beat = ctx.createGain();
  beat.gain.value = 0.5;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 25;
  const depth = ctx.createGain();
  depth.gain.value = 0.5;
  lfo.connect(depth).connect(beat.gain);
  const body = ctx.createOscillator();
  body.type = "sawtooth";
  body.frequency.value = 52;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.16, t + 0.3);
  out.gain.linearRampToValueAtTime(0.09, t + 1.1);
  out.gain.linearRampToValueAtTime(0.16, t + 1.5);
  out.gain.linearRampToValueAtTime(0, t + 2.4);
  body.connect(low).connect(beat).connect(out).connect(ctx.destination);

  // Le ronflement : un souffle doux, à la fin.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));
  const breath = ctx.createBufferSource();
  breath.buffer = noise;
  const hush = ctx.createBiquadFilter();
  hush.type = "bandpass";
  hush.frequency.value = 420;
  const swell = ctx.createGain();
  swell.gain.setValueAtTime(0, t + 2.4);
  swell.gain.linearRampToValueAtTime(0.07, t + 2.9);
  swell.gain.linearRampToValueAtTime(0, t + 3.4);
  breath.connect(hush).connect(swell).connect(ctx.destination);

  lfo.start(t);
  body.start(t);
  body.stop(t + 2.5);
  lfo.stop(t + 2.5);
  breath.start(t + 2.4);
  setTimeout(() => void ctx.close(), 3700);
}
