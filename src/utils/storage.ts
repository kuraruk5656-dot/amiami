import { AppState, PastelColor } from '../types';

const STORAGE_KEY = 'amiami_app_state_v1';

export const PASTEL_STYLES: Record<
  PastelColor,
  { bg: string; text: string; border: string; bar: string; label: string }
> = {
  sky: {
    bg: 'var(--pastel-sky-bg)',
    text: 'var(--pastel-sky-text)',
    border: 'var(--pastel-sky-border)',
    bar: '#7FA9C9',
    label: 'スカイ',
  },
  sage: {
    bg: 'var(--pastel-sage-bg)',
    text: 'var(--pastel-sage-text)',
    border: 'var(--pastel-sage-border)',
    bar: '#88A98B',
    label: 'セージ',
  },
  peach: {
    bg: 'var(--pastel-peach-bg)',
    text: 'var(--pastel-peach-text)',
    border: 'var(--pastel-peach-border)',
    bar: '#D99B78',
    label: 'ピーチ',
  },
  lavender: {
    bg: 'var(--pastel-lavender-bg)',
    text: 'var(--pastel-lavender-text)',
    border: 'var(--pastel-lavender-border)',
    bar: '#A693C4',
    label: 'ラベンダー',
  },
  blush: {
    bg: 'var(--pastel-blush-bg)',
    text: 'var(--pastel-blush-text)',
    border: 'var(--pastel-blush-border)',
    bar: '#D88F98',
    label: 'ブラッシュ',
  },
  stone: {
    bg: 'var(--pastel-stone-bg)',
    text: 'var(--pastel-stone-text)',
    border: 'var(--pastel-stone-border)',
    bar: '#A69888',
    label: 'ストーン',
  },
};

export function loadState(fallback: AppState): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      projects: parsed.projects ?? fallback.projects,
      patterns: parsed.patterns ?? fallback.patterns,
      diaryEntries: parsed.diaryEntries ?? fallback.diaryEntries,
      dailyLogs: parsed.dailyLogs ?? fallback.dailyLogs,
      yarns: parsed.yarns ?? fallback.yarns,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDateISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${y}/${Number(m)}/${Number(d)}`;
}

export function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 5) return 'たった今';
  if (diffSec < 60) return `${diffSec}秒前`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}分前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}時間前`;
  return `${Math.floor(diffHr / 24)}日前`;
}

export function extractYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith('/embed/')) return url;
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.replace('/shorts/', '').split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

let audioCtx: AudioContext | null = null;

export function playTapSound(kind: 'plus' | 'minus' | 'milestone' = 'plus'): void {
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (kind === 'milestone') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'plus' ? 520 : 340, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  } catch {
    // Ignore audio errors
  }
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration errors
  }
}
