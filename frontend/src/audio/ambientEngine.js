// Offline Web Audio API synthesizer for PROMPTSHIELD Focus Audio & scan chimes.
// Remains muted/off by default so browsers never block autoplay.

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.rainTimer = null;
    this.isPlaying = false;
    this.mode = 'calm';
    this.volume = 0.4;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.45;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _stopGenerators() {
    this.nodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // ignore already stopped nodes
      }
      try {
        node.disconnect();
      } catch {
        // ignore disconnect issues
      }
    });
    this.nodes = [];
    if (this.rainTimer) {
      clearInterval(this.rainTimer);
      this.rainTimer = null;
    }
  }

  _startGenerators() {
    this._stopGenerators();
    if (!this.ctx || !this.master) return;

    if (this.mode === 'calm') {
      // Deep Abyss Calm: warm low-pass filtered harmonic chord + slow breathing LFO
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;
      filter.connect(this.master);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 280;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.nodes.push(lfo);

      const freqs = [110, 164.81, 220, 277.18, 329.63];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 2) * 5;
        gain.gain.value = 0.11;
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
        this.nodes.push(osc);
      });
    } else {
      // Bioluminescent Rain: soft bandpass-filtered ocean rain + delicate pentatonic droplets
      const length = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 2200;
      bandpass.Q.value = 0.45;

      const rainGain = this.ctx.createGain();
      rainGain.gain.value = 0.16;

      noise.connect(bandpass);
      bandpass.connect(rainGain);
      rainGain.connect(this.master);
      noise.start();
      this.nodes.push(noise);

      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
      this.rainTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || !this.master) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const now = this.ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.value = pentatonic[Math.floor(Math.random() * pentatonic.length)];
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.075, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 1.6);
      }, 950);
    }
  }

  toggle() {
    this._ensureContext();
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this._startGenerators();
    } else {
      this._stopGenerators();
    }
    return this.isPlaying;
  }

  setMode(mode) {
    this.mode = mode;
    if (this.isPlaying) {
      this._ensureContext();
      this._startGenerators();
    }
  }

  setVolume(val0to100) {
    this.volume = Math.max(0, Math.min(1, val0to100 / 100));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.04);
    }
  }

  playScanChime(decision) {
    if (!this.isPlaying || !this.ctx || !this.master) return;
    const seq =
      decision === 'BLOCK'
        ? [392.0, 311.13]
        : decision === 'WARN'
        ? [440.0, 440.0]
        : [523.25, 659.25, 783.99];

    seq.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const start = this.ctx.currentTime + idx * 0.12;
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(0.18, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
      osc.connect(g);
      g.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.85);
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
