import type { UserProgress, UserSettings, MainTab, LearnSubPage } from '../types';

const DB_NAME = 'violin-academy-db';
const STORE_NAME = 'progress';
const RECORD_KEY = 'user-progress-v1';
const LS_KEY = 'violin_academy_progress_v1';

export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_SETTINGS: UserSettings = {
  visualMode: 'realistic',
  showFingerTapes: true,
  noteDisplay: 'both',
  vibratoEnabled: true,
  volume: 0.78,
  dailyGoalMinutes: 15,
  a4Reference: 440,
};

export function createDefaultProgress(): UserProgress {
  const today = getTodayStr();
  return {
    completedLessons: [],
    lastLessonId: 'fund-ch1',
    lastRoute: { tab: 'learn', subPage: 'fundamentals', itemId: 'fund-ch1' },
    practiceMinutesToday: 0,
    practiceDate: today,
    totalPracticeMinutes: 0,
    streakDays: 1,
    lastActiveDate: today,
    tunerUseCount: 0,
    earTrainingCompleted: [],
    scalesMastered: [],
    fingeringCompleted: [],
    bowingCompleted: [],
    repertoireProgress: {},
    practiceScores: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeProgress(raw: Partial<UserProgress> | null | undefined): UserProgress {
  const base = createDefaultProgress();
  if (!raw) return base;
  const today = getTodayStr();
  const yesterday = getYesterdayStr();

  let streakDays = raw.streakDays ?? 1;
  let practiceMinutesToday = raw.practiceMinutesToday ?? 0;

  if (raw.practiceDate && raw.practiceDate !== today) {
    practiceMinutesToday = 0;
  }

  if (raw.lastActiveDate && raw.lastActiveDate !== today) {
    if (raw.lastActiveDate === yesterday) {
      streakDays = (raw.streakDays ?? 0) + 1;
    } else {
      streakDays = 1;
    }
  }

  return {
    ...base,
    ...raw,
    practiceMinutesToday,
    practiceDate: today,
    streakDays,
    lastActiveDate: today,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings || {}),
    },
  };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function loadProgressSync(): UserProgress {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      return normalizeProgress(JSON.parse(raw));
    }
  } catch {
    // Ignore storage errors
  }
  return createDefaultProgress();
}

export async function loadProgressAsync(): Promise<UserProgress> {
  const db = await openDatabase();
  if (db) {
    try {
      const fromIdb = await new Promise<UserProgress | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(RECORD_KEY);
        req.onsuccess = () => resolve((req.result as UserProgress) || null);
        req.onerror = () => resolve(null);
      });
      if (fromIdb) {
        const normalized = normalizeProgress(fromIdb);
        try {
          localStorage.setItem(LS_KEY, JSON.stringify(normalized));
        } catch {
          // ignore
        }
        return normalized;
      }
    } catch {
      // fall back to localStorage
    }
  }
  return loadProgressSync();
}

export async function saveProgress(progress: UserProgress): Promise<void> {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota error
  }
  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(progress, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function resetAllProgress(): Promise<UserProgress> {
  const fresh = createDefaultProgress();
  await saveProgress(fresh);
  return fresh;
}

export function touchLastRoute(
  prev: UserProgress,
  tab: MainTab,
  subPage?: LearnSubPage,
  itemId?: string
): UserProgress {
  return {
    ...prev,
    lastRoute: { tab, subPage, itemId },
    lastLessonId: itemId ?? prev.lastLessonId,
  };
}
