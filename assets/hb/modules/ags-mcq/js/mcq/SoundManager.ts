import { MCQConfig } from '../config/mcq.config';
import log from '../utils/mcqlogger';

export class SoundManager {
  private clickSound: HTMLAudioElement;
  private audioLoaded = false;
  private audioCtx: AudioContext | null = null;

  constructor(soundSrc = '/sounds/click.mp3') {
    this.clickSound = new Audio(soundSrc);
    this.clickSound.volume = MCQConfig.soundVolume;
    this.clickSound.preload = 'auto';
    this.initializeSound();
  }

  private initializeSound() {
    try {
      this.clickSound.addEventListener('canplaythrough', () => {
        this.audioLoaded = true;
        log.debug('SoundManager: Click sound loaded successfully');
      });
      this.clickSound.addEventListener('error', () => {
        this.audioLoaded = false;
        log.warn('SoundManager: Error loading click sound, will use gentle Web Audio fallback');
      });
    } catch (error) {
      log.error('SoundManager: Failed to initialize sound', error);
    }
  }

  private playGentleTone() {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        log.debug('SoundManager: Web Audio API not available');
        return;
      }
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.055);

      const peakGain = Math.min(0.12, MCQConfig.soundVolume * 0.35);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
      log.debug('SoundManager: Played gentle Web Audio click tone');
    } catch (error) {
      log.error('SoundManager: Failed to play Web Audio fallback', error);
    }
  }

  public playClickSound() {
    try {
      this.clickSound.volume = MCQConfig.soundVolume;
      this.clickSound.currentTime = 0;

      if (!this.audioLoaded && this.clickSound.readyState < 2) {
        log.debug('SoundManager: Audio file not ready, using gentle Web Audio tone');
        this.playGentleTone();
        return;
      }

      log.debug(`SoundManager: Playing gentle click sound (volume=${this.clickSound.volume})`);
      const playPromise = this.clickSound.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          log.debug(`SoundManager: Audio play rejected (${String(error)}), falling back to gentle tone`);
          this.playGentleTone();
        });
      }
    } catch (error) {
      log.error('SoundManager: Failed to play click sound', error);
      this.playGentleTone();
    }
  }

  public getClickSound(): HTMLAudioElement {
    return this.clickSound;
  }
}
