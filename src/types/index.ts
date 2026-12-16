export type MainTab = 'home' | 'learn' | 'violin' | 'repertoire' | 'profile';

export type LearnSubPage =
  | 'hub'
  | 'fundamentals'
  | 'theory'
  | 'fingering'
  | 'bowing'
  | 'ear'
  | 'practice';

export type ViolinToolTab = 'studio' | 'tuner' | 'metronome';

export type StringId = 'G' | 'D' | 'A' | 'E';

export type BowDirection = 'down' | 'up';

export type BowArticulation =
  | 'detache'
  | 'legato'
  | 'staccato'
  | 'spiccato'
  | 'pizzicato';

export type VisualMode = 'realistic' | 'digital';

export type NoteDisplayMode = 'letter' | 'solfege' | 'both';

export interface ViolinStringSpec {
  id: StringId;
  name: string;
  openNote: string;
  openMidi: number;
  frequency: number;
  solfege: string;
  color: string;
  thicknessPx: number;
  description: string;
}

export interface FingerboardNote {
  stringId: StringId;
  semitoneOffset: number; // 0 = open string, up to 17
  midi: number;
  noteName: string; // e.g., "A4", "F#4"
  vexKey: string; // e.g., "f#/4"
  solfege: string;
  frequency: number;
  positionRatio: number; // 0..1 logarithmic string stop ratio
  fingerByPosition: Partial<Record<number, number>>; // position -> finger 0..4
}

export interface ScoreNote {
  id: string;
  note: string; // e.g., "A4" or "REST"
  vexKey: string; // e.g., "a/4" or "b/4" (for rest)
  duration: 'w' | 'h' | 'q' | '8' | '16' | 'hd' | 'qd';
  beats: number;
  stringId?: StringId;
  finger?: number; // 0=open, 1-4
  bow?: BowDirection;
  articulation?: BowArticulation;
  slurStart?: boolean;
  slurEnd?: boolean;
  measure: number;
  lyric?: string;
}

export interface RepertoirePiece {
  id: string;
  title: string;
  subtitle: string;
  composer: string;
  stage: 1 | 2 | 3 | 4 | 5;
  stageName: string;
  difficulty: '启蒙' | '初级' | '初阶进阶' | '入门实战' | '综合演奏';
  keySignature: string; // VexFlow key sig, e.g., 'A', 'D', 'G', 'C'
  keyNameZh: string;
  timeSignature: '2/4' | '3/4' | '4/4';
  defaultBpm: number;
  goal: string;
  tips: string[];
  licenseNote: string;
  notes: ScoreNote[];
}

export interface UserSettings {
  visualMode: VisualMode;
  showFingerTapes: boolean;
  noteDisplay: NoteDisplayMode;
  vibratoEnabled: boolean;
  volume: number; // 0..1
  dailyGoalMinutes: number;
  a4Reference: number; // default 440
}

export interface PracticeRecord {
  attempts: number;
  bestAccuracy: number;
  lastAccuracy: number;
  lastDate: string;
}

export interface RepertoireProgress {
  mastery: number; // 0..100
  sessions: number;
  bestBpm: number;
  lastPlayed: string;
}

export interface UserProgress {
  completedLessons: string[];
  lastLessonId: string;
  lastRoute: {
    tab: MainTab;
    subPage?: LearnSubPage;
    itemId?: string;
  };
  practiceMinutesToday: number;
  practiceDate: string; // YYYY-MM-DD
  totalPracticeMinutes: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  tunerUseCount: number;
  earTrainingCompleted: string[];
  scalesMastered: string[];
  fingeringCompleted: string[];
  bowingCompleted: string[];
  repertoireProgress: Record<string, RepertoireProgress>;
  practiceScores: Record<string, PracticeRecord>;
  settings: UserSettings;
}
