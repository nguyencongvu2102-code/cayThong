// A locally synthesized Christmas dance remix: 132 BPM, bass, kick and hats.
(() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  let context;
  let output;
  let timer;
  let nextNote = 0;
  let position = 0;
  const beat = 60 / 132;
  let nextDrum = 0;
  let drumStep = 0;
  let noise;
  const roots = [36, 36, 41, 43];

  function tone(note, time, duration, volume, type = 'triangle') {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain);
    gain.connect(output);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.01);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }

  function percussion(time, snare) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = snare ? 1400 : 7500;
    const gain = context.createGain();
    gain.gain.setValueAtTime(snare ? 0.14 : 0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (snare ? 0.14 : 0.045));
    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start(time);
    source.stop(time + 0.16);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }

  function drums() {
    nextDrum = Math.max(nextDrum, context.currentTime + 0.02);
    while (nextDrum < context.currentTime + 0.3) {
      const step = drumStep % 8;
      const root = roots[Math.floor(drumStep / 32) % roots.length];
      if (step % 2 === 0) {
        const kick = context.createOscillator();
        const gain = context.createGain();
        kick.frequency.setValueAtTime(145, nextDrum);
        kick.frequency.exponentialRampToValueAtTime(42, nextDrum + 0.12);
        gain.gain.setValueAtTime(0.5, nextDrum);
        gain.gain.exponentialRampToValueAtTime(0.001, nextDrum + 0.22);
        kick.connect(gain);
        gain.connect(output);
        kick.start(nextDrum);
        kick.stop(nextDrum + 0.24);
        kick.onended = () => { kick.disconnect(); gain.disconnect(); };
      } else {
        tone(root, nextDrum, beat * 0.4, 0.23, 'triangle');
        tone(root + 12, nextDrum, beat * 0.22, 0.045, 'sawtooth');
      }
      percussion(nextDrum, step === 2 || step === 6);
      nextDrum += beat / 2;
      drumStep++;
    }
  }
  const melody = [
    [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],
    [64,1],[67,1],[60,1.5],[62,.5],[64,4],
    [65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],
    [64,1],[62,1],[62,1],[64,1],[62,2],[67,2],
    [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],
    [64,1],[67,1],[60,1.5],[62,.5],[64,4],
    [65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],
    [67,1],[67,1],[65,1],[62,1],[60,4],[null,2]
  ];

  function schedule() {
    if (context.state !== 'running') return;
    drums();
    nextNote = Math.max(nextNote, context.currentTime + 0.02);
    while (nextNote < context.currentTime + 0.3) {
      const [note, length] = melody[position];
      if (note !== null) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
        gain.gain.setValueAtTime(0, nextNote);
        gain.gain.linearRampToValueAtTime(0.1, nextNote + 0.012);
        tone(note + 12, nextNote, Math.min(length * beat * 0.7, 0.3), 0.035, 'sine');
        gain.gain.exponentialRampToValueAtTime(0.001, nextNote + length * beat * 0.95);
        oscillator.connect(gain);
        gain.connect(output);
        oscillator.start(nextNote);
        oscillator.stop(nextNote + length * beat);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      }
      nextNote += length * beat;
      position = (position + 1) % melody.length;
    }
  }

  function start() {
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createGain();
        output.gain.value = window.christmasYouTubePlaying ? 0 : 1;
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.ratio.value = 5;
        output.connect(compressor);
        compressor.connect(context.destination);
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.2), context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      context.resume().then(() => {
        if (context.state !== 'running') return;
        if (!timer) { schedule(); timer = window.setInterval(schedule, 100); }
      }).catch(() => {});
    } catch (_) { /* Retry on the next user interaction. */ }
  }

  document.addEventListener('pointerdown', start, { passive: true });
  document.addEventListener('keydown', start);
  window.addEventListener('christmas-music-state', ({ detail }) => {
    if (output) output.gain.setTargetAtTime(detail.playing ? 0 : 1, context.currentTime, 0.08);
  });
  start();
})();
