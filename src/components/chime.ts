/** Le son d'une bulle : une note de carillon ronde, qui s'éteint lentement, avec un léger écho. */

// Gamme pentatonique : toutes les notes vont bien ensemble, même jouées très vite.
const NOTES = [261.6, 293.7, 329.6, 392, 440, 523.3];

export function createChime() {
  const ctx = new AudioContext();
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 1800;
  soft.connect(ctx.destination);

  const echo = ctx.createDelay();
  echo.delayTime.value = 0.28;
  const fade = ctx.createGain();
  fade.gain.value = 0.28;
  echo.connect(fade).connect(echo);
  fade.connect(soft);

  let last = -1;

  return {
    play() {
      void ctx.resume();
      const t = ctx.currentTime;
      // Jamais deux fois la même note de suite.
      let n = Math.floor(Math.random() * (NOTES.length - 1));
      if (n >= last) n++;
      last = n;
      // La note, puis une octave discrète qui s'efface plus vite.
      for (const [ratio, level, length] of [
        [1, 0.11, 2.2],
        [2.005, 0.022, 0.9],
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = NOTES[n] * ratio;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(level, t + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
        osc.connect(gain);
        gain.connect(soft);
        gain.connect(echo);
        osc.start(t);
        osc.stop(t + length + 0.05);
      }
    },
    close: () => void ctx.close(),
  };
}
