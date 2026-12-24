export function createAudio() {
  let ctx, master, noise, songBus;
  let playing = false;
  let muted = false;
  let songIndex = 0;
  let nextSongAt = 0;

  // note:beats
  const jingle = 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2';
  const wish = 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3';
  const deck = 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2';
  const SONGS = [
    { notes: jingle, beat: 0.28 },
    { notes: wish, beat: 0.4 },
    { notes: `${deck} ${deck}`, beat: 0.32 },
  ];

  function frequency(name) {
    const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const octave = Number(name.slice(-1));
    const midi = 12 * (octave + 1) + steps[name[0]] + (name.includes('#') ? 1 : 0);
    return 440 * 2 ** ((midi - 69) / 12);
  }

  function tone(out, freq, start, length, type, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + length);
  }

  function hiss(out, start, length, freq, volume) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(start, Math.random() * 0.5, length);
  }

  function scheduleSong() {
    const { notes, beat } = SONGS[songIndex % SONGS.length];
    songIndex++;
    songBus = ctx.createGain();
    songBus.connect(master);
    let t = ctx.currentTime + 0.1;

    notes.split(' ').forEach((item) => {
      const [name, beats] = item.split(':');
      const length = Number(beats) * beat;
      const freq = frequency(name);
      tone(songBus, freq, t, length * 0.95, 'triangle', 0.22);
      tone(songBus, freq * 2, t, length, 'sine', 0.08);
      hiss(songBus, t, 0.1, 7000, 0.12);
      t += length;
    });
    nextSongAt = t + 1.5;
  }

  function unlock() {
    if (document.hidden) return;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      setInterval(() => {
        if (playing && ctx.state === 'running' && ctx.currentTime >= nextSongAt) scheduleSong();
      }, 200);
    }
    ctx.resume();
  }

  // Silence everything when the user leaves, resume when they return
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
  window.addEventListener('pagehide', () => ctx?.suspend());

  return {
    unlock,
    playSong() {
      playing = true;
    },
    nextSong() {
      if (!ctx || !playing) return;
      songBus?.disconnect();
      scheduleSong();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.6;
      return muted;
    },
    hoHoHo() {
      if (!ctx) return;
      [0, 0.3, 0.6].forEach((d) => tone(master, 150, ctx.currentTime + d, 0.22, 'sawtooth', 0.25));
    },
    cheer() {
  if (!ctx) return;
  for (let i = 0; i < 25; i++) {
    hiss(master, ctx.currentTime + Math.random() * 1.5, 0.08, 1500 + Math.random() * 1500, 0.2);
  }
},
    step() {
      if (ctx) hiss(master, ctx.currentTime, 0.15, 900, 0.4);
    },
  };
}