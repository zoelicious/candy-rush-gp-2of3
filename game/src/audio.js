// audio.js — all sound is synthesized live with WebAudio: an engine hum
// that follows speed, a filtered-noise skid while drifting, countdown beeps
// and two tiny jingles. No audio files, no network, starts on first input.
export function makeSugarAudio() {
  const audio = {
    ctx: null,
    muted: false,
    engineOsc: null,
    engineOsc2: null,
    engineGain: null,
    skidSrc: null,
    skidGain: null,
    skidFilter: null,
  };
  audio.ensureSugarAudio = function ensureSugarAudio() {
    if (audio.ctx) {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
      audio.engineGain = audio.ctx.createGain();
      audio.engineGain.gain.value = 0.0;
      audio.engineGain.connect(audio.ctx.destination);
      audio.engineOsc = audio.ctx.createOscillator();
      audio.engineOsc.type = 'sawtooth';
      audio.engineOsc.frequency.value = 70;
      audio.engineOsc.connect(audio.engineGain);
      audio.engineOsc.start();
      audio.engineOsc2 = audio.ctx.createOscillator();
      audio.engineOsc2.type = 'square';
      audio.engineOsc2.frequency.value = 105;
      const g2 = audio.ctx.createGain();
      g2.gain.value = 0.4;
      audio.engineOsc2.connect(g2);
      g2.connect(audio.engineGain);
      audio.engineOsc2.start();
      // Skid: looped white noise through a band-pass filter.
      const len = audio.ctx.sampleRate;
      const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      audio.skidSrc = audio.ctx.createBufferSource();
      audio.skidSrc.buffer = buf;
      audio.skidSrc.loop = true;
      audio.skidFilter = audio.ctx.createBiquadFilter();
      audio.skidFilter.type = 'bandpass';
      audio.skidFilter.frequency.value = 900;
      audio.skidGain = audio.ctx.createGain();
      audio.skidGain.gain.value = 0.0;
      audio.skidSrc.connect(audio.skidFilter);
      audio.skidFilter.connect(audio.skidGain);
      audio.skidGain.connect(audio.ctx.destination);
      audio.skidSrc.start();
    } catch (err) {
      audio.ctx = null;
    }
  };
  audio.sugarEngine = function sugarEngine(speedKmh, drifting, racing) {
    if (!audio.ctx || audio.muted) {
      if (audio.engineGain) audio.engineGain.gain.value = 0;
      if (audio.skidGain) audio.skidGain.gain.value = 0;
      return;
    }
    const f = 60 + speedKmh * 1.1;
    audio.engineOsc.frequency.setTargetAtTime(f, audio.ctx.currentTime, 0.05);
    audio.engineOsc2.frequency.setTargetAtTime(f * 1.5, audio.ctx.currentTime, 0.05);
    audio.engineGain.gain.setTargetAtTime(racing ? 0.05 + speedKmh / 2400 : 0.0, audio.ctx.currentTime, 0.08);
    audio.skidGain.gain.setTargetAtTime(drifting ? 0.09 : 0.0, audio.ctx.currentTime, 0.05);
  };
  audio.sugarBeep = function sugarBeep(freq) {
    if (!audio.ctx || audio.muted) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  };
  audio.sugarJingleLap = function sugarJingleLap() {
    if (!audio.ctx || audio.muted) return;
    [660, 880].forEach((freq, i) => {
      const t = audio.ctx.currentTime + i * 0.12;
      const osc = audio.ctx.createOscillator();
      const gain = audio.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(audio.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  };
  audio.sugarJingleFinish = function sugarJingleFinish() {
    if (!audio.ctx || audio.muted) return;
    [523, 659, 784, 1047].forEach((freq, i) => {
      const t = audio.ctx.currentTime + i * 0.16;
      const osc = audio.ctx.createOscillator();
      const gain = audio.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(audio.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  };
  audio.sugarToggleMute = function sugarToggleMute() {
    audio.muted = !audio.muted;
    return audio.muted;
  };
  // Soft candy "pop" when the player picks up a sugar bonus puff.
  audio.sugarPop = function sugarPop() {
    if (!audio.ctx || audio.muted) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, t);
    osc.frequency.exponentialRampToValueAtTime(1400, t + 0.09);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.14);
  };
  return audio;
}
