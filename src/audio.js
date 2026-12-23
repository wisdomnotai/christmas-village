export function createAudio() {
  let ctx, master, noise;
  let songStarted = false;

  const NOTES = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
  // Jingle Bells chorus as note + number of beats
  const SONG = ('E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 ' +
    'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4').split(' ');

  // Must be called from a tap, or phones stay silent
  function unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);

      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
  }

  function tone(freq, start, length, type, volume, vibrato = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.value = vibrato;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + length);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length);
  }

  function hiss(start, length, freq, volume) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(start, Math.random() * 0.5, length);
  }

  function scheduleSong() {
    const beat = 0.28;
    let t = ctx.currentTime + 0.1;

    SONG.forEach((note) => {
      const freq = NOTES[note[0]];
      const length = Number(note.slice(1)) * beat;
      tone(freq * 2, t, length, 'sine', 0.12);               // music box
      tone(freq / 2, t, length * 0.95, 'triangle', 0.25, 4); // "choir"
      hiss(t, 0.1, 7000, 0.15);                              // sleigh bells
      t += length;
    });

    setTimeout(scheduleSong, (t - ctx.currentTime + 1) * 1000);
  }

  return {
    unlock,
    playSong() {
      if (!ctx || songStarted) return;
      songStarted = true;
      scheduleSong();
    },
    hoHoHo() {
      if (!ctx) return;
      [0, 0.3, 0.6].forEach((d) => tone(150, ctx.currentTime + d, 0.22, 'sawtooth', 0.3, 12));
    },
    step() {
      if (!ctx) return;
      hiss(ctx.currentTime, 0.15, 900, 0.5);
    },
  };
}