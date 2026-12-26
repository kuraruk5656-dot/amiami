export type PastelColor =
  | 'sky'
  | 'sage'
  | 'peach'
  | 'lavender'
  | 'blush'
  | 'stone';

export type ProjectIconType =
  | 'sweater'
  | 'socks'
  | 'hat'
  | 'cardigan'
  | 'gloves'
  | 'scarf'
  | 'bag'
  | 'yarn';

export type ReminderPresetType =
  | 'increase'
  | 'decrease'
  | 'change_yarn'
  | 'change_hook'
  | 'change_needle'
  | 'break'
  | 'finish'
  | 'custom';

export interface Reminder {
  id: string;
  targetRow: number;
  label: string;
  type: ReminderPresetType;
  repeat: boolean;
  repeatInterval?: number;
  completed?: boolean;
}

export interface CountHistoryItem {
  id: string;
  partId: string;
  target: 'row' | 'stitch';
  from: number;
  to: number;
  delta: number;
  timestamp: number;
}

export interface PartCounter {
  id: string;
  name: string;
  color: PastelColor;
  rows: number;
  targetRows: number;
  stitches: number;
  targetStitches: number;
  reminders: Reminder[];
  memo: string;
}

export interface Project {
  id: string;
  name: string;
  icon: ProjectIconType;
  color: PastelColor;
  status: 'in_progress' | 'completed';
  startDate: string; // YYYY-MM-DD
  completedDate?: string; // YYYY-MM-DD
  needleSize: string;
  yarnNote: string;
  elapsedSeconds: number;
  activePartId: string;
  linkedPatternId?: string;
  parts: PartCounter[];
  history: CountHistoryItem[];
}

export type PatternCategory =
  | 'sweater'
  | 'hat'
  | 'youtube'
  | 'accessories'
  | 'unsorted';

export type PatternMediaType = 'image' | 'pdf' | 'youtube' | 'web';

export interface PatternItem {
  id: string;
  title: string;
  category: PatternCategory;
  mediaType: PatternMediaType;
  url: string; // data URL for uploaded image or http(s) URL
  note?: string;
  createdAt: string;
}

export interface DailyProgressLog {
  id: string;
  date: string; // YYYY-MM-DD
  projectId: string;
  projectName: string;
  partName: string;
  partColor: PastelColor;
  rowsAdded: number;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  projectId?: string;
}

export interface YarnItem {
  id: string;
  name: string;
  brand: string;
  colorHex: string;
  colorGroup: 'warm' | 'cool' | 'green' | 'neutral' | 'pink';
  balls: number;
  weight: string;
  note: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  hapticEnabled: boolean;
}

export interface AppState {
  projects: Project[];
  patterns: PatternItem[];
  diaryEntries: DiaryEntry[];
  dailyLogs: DailyProgressLog[];
  yarns: YarnItem[];
  settings: AppSettings;
}

export type ActiveScreen =
  | 'projects'
  | 'counter'
  | 'patterns'
  | 'calendar'
  | 'yarn'
  | 'settings';
