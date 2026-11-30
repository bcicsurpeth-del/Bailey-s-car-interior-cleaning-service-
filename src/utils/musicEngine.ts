// Background music player powered by the uploaded MP3 tracks.
// Plays each track for half its duration with a smooth fade-out, then shuffles to another track.

interface Track {
  url: string;
  label: string;
}

const TRACKS: readonly Track[] = [
  {
    url: '/assets/aistudio/cupcakKe_-_Moan-a_Lisa__Instrumental__-_SmolCat_Mashups__1__12932eb9.mp3',
    label: 'Lisa',
  },
  {
    url: '/assets/aistudio/flo-milli-like-that-bitch-instrumental-128-ytshorts.savetube.me__1__941caba3.mp3',
    label: 'Like That',
  },
  {
    url: '/assets/aistudio/megan-thee-stallion-lover-girl-instrumental-128-ytshorts.savetube.me__1__30c254fa.mp3',
    label: 'Snow',
  },
];

const DEFAULT_VOLUME = 0.42;
const FADE_OUT_WINDOW_SECONDS = 0.8;

class BackgroundMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private currentIndex = Math.floor(Math.random() * TRACKS.length);
  private hasTriggeredHalfwaySwitch = false;
  private listeners = new Set<(label: string) => void>();

  private notifyTrackChange(label: string): void {
    for (const listener of this.listeners) {
      listener(label);
    }
  }

  public onTrackChange(listener: (label: string) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getCurrentLabel(): string {
    return TRACKS[this.currentIndex].label;
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }

    if (!this.audio) {
      const track = TRACKS[this.currentIndex];
      const el = new Audio(track.url);
      el.preload = 'auto';
      el.volume = DEFAULT_VOLUME;

      // Cut each song at half its duration and smoothly shuffle to the next track
      el.addEventListener('timeupdate', () => {
        if (!this.isPlaying || this.hasTriggeredHalfwaySwitch) return;
        const dur = el.duration;
        if (!Number.isFinite(dur) || dur <= 10) return;

        const halfPoint = dur / 2;
        const remaining = halfPoint - el.currentTime;

        if (remaining <= 0) {
          this.hasTriggeredHalfwaySwitch = true;
          this.shuffleToNextInternal(true);
          return;
        }

        if (remaining < FADE_OUT_WINDOW_SECONDS) {
          const ratio = Math.max(0.08, remaining / FADE_OUT_WINDOW_SECONDS);
          el.volume = DEFAULT_VOLUME * ratio;
        } else if (el.volume !== DEFAULT_VOLUME) {
          el.volume = DEFAULT_VOLUME;
        }
      });

      // Fallback safety net if a short clip reaches the end directly
      el.addEventListener('ended', () => {
        if (this.hasTriggeredHalfwaySwitch) return;
        this.hasTriggeredHalfwaySwitch = true;
        this.shuffleToNextInternal(true);
      });

      this.audio = el;
    }

    return this.audio;
  }

  public preload(): void {
    this.ensureAudio();
  }

  private shuffleToNextInternal(autoPlayAfterSwitch: boolean): string {
    if (TRACKS.length > 1) {
      let nextIdx = Math.floor(Math.random() * TRACKS.length);
      if (nextIdx === this.currentIndex) {
        nextIdx = (this.currentIndex + 1) % TRACKS.length;
      }
      this.currentIndex = nextIdx;
    }

    this.hasTriggeredHalfwaySwitch = false;
    const track = TRACKS[this.currentIndex];
    if (this.audio) {
      this.audio.src = track.url;
      this.audio.currentTime = 0;
      this.audio.volume = DEFAULT_VOLUME;
      this.audio.load();
      if (autoPlayAfterSwitch && this.isPlaying) {
        const p = this.audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    }
    this.notifyTrackChange(track.label);
    return track.label;
  }

  public shuffleToNext(): string {
    return this.shuffleToNextInternal(this.isPlaying);
  }

  public start(): boolean {
    const audio = this.ensureAudio();
    if (!audio) return false;

    this.isPlaying = true;
    this.hasTriggeredHalfwaySwitch = false;
    audio.volume = DEFAULT_VOLUME;

    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Browser may require an extra user gesture before playing audio
        });
      }
    }

    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.audio) {
      this.audio.pause();
    }
  }

  public ensureResumed(): void {
    if (!this.isPlaying) return;
    const audio = this.ensureAudio();
    if (audio && audio.paused) {
      audio.volume = DEFAULT_VOLUME;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }
}

export const musicEngine = new BackgroundMusicPlayer();
