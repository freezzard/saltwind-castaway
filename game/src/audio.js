// Procedural sound for Saltwind Castaway: no audio files, every tone is
// synthesized in WebAudio on first gesture. Mute lives on the M key.
export function createAudio() {
  const audioState = { ctx: null, muted: false, waveGain: null };
  const ensure = () => {
    if (audioState.ctx !== null) return audioState.ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor !== undefined) {
      audioState.ctx = new Ctor();
      const buffer = audioState.ctx.createBuffer(1, audioState.ctx.sampleRate * 2, audioState.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
      const source = audioState.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = audioState.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const gain = audioState.ctx.createGain();
      gain.gain.value = 0.035;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audioState.ctx.destination);
      source.start();
      audioState.waveGain = gain;
    }
    return audioState.ctx;
  };
  const blip = (freq, dur, type, vol) => {
    if (audioState.muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  };
  return {
    unlock: ensure,
    toggleMute() {
      audioState.muted = !audioState.muted;
      return audioState.muted;
    },
    get muted() { return audioState.muted; },
    pickup() { blip(660, 0.12, 'sine', 0.12); blip(990, 0.1, 'sine', 0.07); },
    craft() { blip(523, 0.14, 'triangle', 0.12); blip(784, 0.18, 'triangle', 0.1); },
    hurt() { blip(140, 0.25, 'sawtooth', 0.14); },
    growl() { blip(82, 0.7, 'sawtooth', 0.1); blip(61, 0.7, 'square', 0.06); },
    win() { blip(523, 0.2, 'triangle', 0.12); blip(659, 0.2, 'triangle', 0.12); blip(784, 0.4, 'triangle', 0.12); },
    lose() { blip(330, 0.3, 'triangle', 0.1); blip(220, 0.5, 'triangle', 0.1); },
  };
}
