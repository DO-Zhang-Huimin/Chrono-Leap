
export class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isMuted: boolean = false;
  private isRewinding: boolean = false;
  private nextNoteTimer: number | null = null;
  private activeNodes: { stop: (t: number) => void }[] = [];

  // C Minor Pentatonic + extensions (C, D, Eb, G, Bb, D) - Melancholic/Braid-like
  private scale: number[] = [130.81, 146.83, 155.56, 196.00, 233.08, 261.63, 293.66, 311.13]; 
  private bassNotes: number[] = [65.41, 58.27, 48.99]; // Low C, Bb, G

  init() {
    if (this.ctx) return;
    
    // Cross-browser support
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.3; // Base volume
    
    // Global filter for the "underwater/rewind" effect
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 20000;
    this.filter.Q.value = 1;

    this.masterGain.connect(this.filter);
    this.filter.connect(this.ctx.destination);

    this.startProceduralMusic();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.3, now, 0.2);
    }
    return this.isMuted;
  }

  setRewind(active: boolean) {
    if (!this.ctx || !this.filter || this.isRewinding === active) return;
    this.isRewinding = active;
    
    const now = this.ctx.currentTime;
    // Muffle sound heavily
    this.filter.frequency.setTargetAtTime(active ? 300 : 20000, now, 0.3);
    
    // If rewinding, maybe stop new notes from scheduling to create a "pause" effect, 
    // or just let them sound weird/detuned. Detuning active nodes is complex, 
    // so the filter does most of the heavy lifting here.
  }

  private startProceduralMusic() {
     this.scheduleNextNote();
     this.scheduleBassDrone();
  }

  // Simulates a bowed string instrument (Violin/Viola)
  private playStringNote(freq: number, duration: number, isBass: boolean = false) {
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const timbreFilter = this.ctx.createBiquadFilter();

      // Sawtooth wave is good for strings
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      
      // Slight random detune for organic feel
      osc.detune.value = (Math.random() - 0.5) * 15;

      // Filter to cut the harsh buzz of the sawtooth
      timbreFilter.type = 'lowpass';
      timbreFilter.frequency.value = isBass ? 400 : 1200;
      timbreFilter.Q.value = 1;

      // ADSR Envelope (Slow attack like a bow)
      const now = this.ctx.currentTime;
      const attack = isBass ? 2.0 : 0.8 + Math.random() * 0.5;
      const release = 2.0;

      gain.gain.setValueAtTime(0, now);
      // Swell in
      gain.gain.linearRampToValueAtTime(isBass ? 0.15 : 0.08, now + attack); 
      // Fade out
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration + release);

      osc.connect(timbreFilter);
      timbreFilter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(now + duration + release + 1);

      // Keep track to stop if needed (optional)
      const node = { stop: (t: number) => { try { osc.stop(t); } catch(e){} } };
      this.activeNodes.push(node);
      
      // Cleanup wrapper
      setTimeout(() => {
          this.activeNodes = this.activeNodes.filter(n => n !== node);
      }, (duration + release + 1) * 1000);
  }

  private scheduleNextNote = () => {
      if (!this.ctx) return;

      // Pick a random note from the scale
      const freq = this.scale[Math.floor(Math.random() * this.scale.length)];
      // Random duration
      const duration = 2 + Math.random() * 3;
      
      // 30% chance to play a harmony (two notes)
      if (Math.random() > 0.7) {
          const harmonyIndex = (this.scale.indexOf(freq) + 2) % this.scale.length;
          this.playStringNote(this.scale[harmonyIndex], duration);
      }

      this.playStringNote(freq, duration);

      // Schedule next call
      const nextDelay = (1.5 + Math.random() * 2) * 1000;
      this.nextNoteTimer = window.setTimeout(this.scheduleNextNote, nextDelay);
  }

  private scheduleBassDrone = () => {
      if (!this.ctx) return;
      
      // Change bass note every 8-12 seconds
      const freq = this.bassNotes[Math.floor(Math.random() * this.bassNotes.length)];
      this.playStringNote(freq, 10, true);

      setTimeout(this.scheduleBassDrone, 8000 + Math.random() * 4000);
  }

  // --- SFX (unchanged mostly, slightly softened) ---

  playJump() {
     // Softer flute-like jump
     this.playTone(300, 'triangle', 0.15, 0.1, 600);
  }

  playCollect() {
      // Glittery
      this.playTone(880, 'sine', 0.1, 0.15);
      setTimeout(() => this.playTone(1318, 'sine', 0.2, 0.15), 60);
  }

  playDead() {
      // Dissonant Cluster
      this.playTone(100, 'sawtooth', 0.8, 0.3, 80);
      setTimeout(() => this.playTone(145, 'sawtooth', 0.8, 0.3, 100), 50);
  }

  playWin() {
      // Major Chord Arpeggio
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
          setTimeout(() => this.playTone(f, 'triangle', 0.6, 0.3), i * 120);
      });
  }

  private playTone(startFreq: number, type: OscillatorType, duration: number, vol: number, endFreq?: number) {
      if (!this.ctx || this.isMuted || !this.masterGain) return;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      if (endFreq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
      }
      
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
  }
}

export const musicEngine = new MusicEngine();
