import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  BookOpen,
  Music,
  Library,
  User,
  ChevronLeft,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type {
  LearnSubPage,
  MainTab,
  UserProgress,
  UserSettings,
  ViolinToolTab,
} from './types';
import {
  getTodayStr,
  loadProgressAsync,
  loadProgressSync,
  resetAllProgress,
  saveProgress,
  touchLastRoute,
} from './storage/progressStore';
import { violinEngine } from './audio/violinEngine';
import { HomePage } from './pages/HomePage';
import { LearnHubPage } from './pages/LearnHubPage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { TheoryPage } from './pages/TheoryPage';
import { FingeringPage } from './pages/FingeringPage';
import { BowingPage } from './pages/BowingPage';
import { EarTrainingPage } from './pages/EarTrainingPage';
import { PracticePage } from './pages/PracticePage';
import { ViolinPage } from './pages/ViolinPage';
import { RepertoirePage } from './pages/RepertoirePage';
import { ProfilePage } from './pages/ProfilePage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const LEARN_TITLES: Record<LearnSubPage, string> = {
  hub: '系统课程学习',
  fundamentals: '小提琴基础知识',
  theory: '五线谱与基础乐理',
  fingering: '指法与把位训练',
  bowing: '右手弓法技巧',
  ear: '音准与听力训练',
  practice: '八大互动练习',
};

export const App: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressSync());
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [learnSub, setLearnSub] = useState<LearnSubPage>('hub');
  const [violinTool, setViolinTool] = useState<ViolinToolTab>('studio');
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() => violinEngine.isUnlocked());
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const installPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);

  // Hydrate from IndexedDB asynchronously on mount
  useEffect(() => {
    void loadProgressAsync().then((loaded) => {
      setProgress(loaded);
      violinEngine.setVolume(loaded.settings.volume);
      violinEngine.setVibrato(loaded.settings.vibratoEnabled);
    });
  }, []);

  // Persist changes cleanly
  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      void saveProgress(next);
      return next;
    });
  };

  // Sync audio engine state + global first-gesture unlock for iOS Safari
  useEffect(() => {
    const unsub = violinEngine.onStateChange(() => {
      setAudioUnlocked(violinEngine.isUnlocked());
    });
    const handleGesture = () => {
      void violinEngine.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  // Online / offline status listener
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // PWA beforeinstallprompt capture
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      installPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Active study time tracker (increments 1 min every 60s while visible)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        updateProgress((prev) => ({
          ...prev,
          practiceDate: getTodayStr(),
          practiceMinutesToday: prev.practiceMinutesToday + 1,
          totalPracticeMinutes: prev.totalPracticeMinutes + 1,
        }));
      }
    }, 60000);
    return () => clearInterval(id);
  }, []);

  const navigateTab = (
    tab: MainTab,
    opts?: { learnSub?: LearnSubPage; violinTool?: ViolinToolTab; pieceId?: string }
  ) => {
    violinEngine.stopAll(0.06);
    setActiveTab(tab);
    if (tab === 'learn') {
      const sub = opts?.learnSub ?? 'hub';
      setLearnSub(sub);
      if (sub !== 'hub') {
        updateProgress((p) => touchLastRoute(p, 'learn', sub));
      }
    } else if (tab === 'violin') {
      setViolinTool(opts?.violinTool ?? 'studio');
    } else if (tab === 'repertoire') {
      setSelectedPieceId(opts?.pieceId ?? null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleContinueLast = () => {
    const lr = progress.lastRoute;
    if (lr.tab === 'learn' && lr.subPage) {
      navigateTab('learn', { learnSub: lr.subPage });
    } else if (lr.tab === 'repertoire' && lr.itemId) {
      navigateTab('repertoire', { pieceId: lr.itemId });
    } else {
      navigateTab('learn', { learnSub: 'fundamentals' });
    }
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    if (patch.volume !== undefined) violinEngine.setVolume(patch.volume);
    if (patch.vibratoEnabled !== undefined) violinEngine.setVibrato(patch.vibratoEnabled);
    updateProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const toggleInArray = (arr: string[], id: string) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];

  const handlePromptInstall = async () => {
    const ev = installPromptRef.current;
    if (!ev) return;
    await ev.prompt();
    await ev.userChoice;
    installPromptRef.current = null;
    setCanInstallPwa(false);
  };

  // Determine top-bar title & clear back action for EVERY secondary view
  let headerTitle = 'Violin Academy';
  let headerSubtitle = '小提琴自学课堂';
  let backAction: (() => void) | null = null;

  if (activeTab === 'learn') {
    headerTitle = LEARN_TITLES[learnSub];
    headerSubtitle = learnSub === 'hub' ? '系统自学体系' : '返回课程总览';
    if (learnSub !== 'hub') {
      backAction = () => {
        violinEngine.stopAll(0.06);
        setLearnSub('hub');
        window.scrollTo({ top: 0 });
      };
    }
  } else if (activeTab === 'violin') {
    headerTitle =
      violinTool === 'studio'
        ? '虚拟小提琴工作室'
        : violinTool === 'tuner'
        ? '小提琴专业调音器'
        : '精准节拍器';
    headerSubtitle = '声学练习工具';
  } else if (activeTab === 'repertoire') {
    headerTitle = selectedPieceId ? '曲目乐谱同步练习' : '曲目学习中心';
    headerSubtitle = selectedPieceId ? '返回曲目列表' : '五阶段入门曲库';
    if (selectedPieceId) {
      backAction = () => {
        violinEngine.stopAll(0.06);
        setSelectedPieceId(null);
        window.scrollTo({ top: 0 });
      };
    }
  } else if (activeTab === 'profile') {
    headerTitle = '我的学习档案';
    headerSubtitle = '进度与设置';
  }

  return (
    <div className="app-shell">
      {/* Safe-Area Aware Sticky Header */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="top-bar-left">
            {backAction && (
              <button
                type="button"
                className="back-btn"
                onClick={backAction}
                aria-label="返回上一页"
              >
                <ChevronLeft size={18} />
                返回
              </button>
            )}
            <div style={{ minWidth: 0 }}>
              <div className="top-bar-title">{headerTitle}</div>
              <div className="top-bar-subtitle">{headerSubtitle}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isOffline && (
              <span className="tag tag-dark" style={{ fontSize: '0.68rem' }}>
                <WifiOff size={12} /> 离线模式
              </span>
            )}
            {!audioUnlocked && (
              <button
                type="button"
                onClick={() => void violinEngine.unlock()}
                style={{
                  minHeight: 32,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'rgba(198, 156, 83, 0.22)',
                  border: '1px solid rgba(226, 194, 126, 0.45)',
                  color: 'var(--gold-light)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Volume2 size={13} /> 开启声音
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {activeTab === 'home' && (
          <HomePage
            progress={progress}
            onNavigateTab={navigateTab}
            onContinueLast={handleContinueLast}
          />
        )}

        {activeTab === 'learn' && learnSub === 'hub' && (
          <LearnHubPage
            progress={progress}
            onOpenSubPage={(sub) => navigateTab('learn', { learnSub: sub })}
          />
        )}

        {activeTab === 'learn' && learnSub === 'fundamentals' && (
          <FundamentalsPage
            initialChapterId={progress.lastLessonId}
            completedLessons={progress.completedLessons}
            onToggleComplete={(id) =>
              updateProgress((p) => ({
                ...p,
                completedLessons: toggleInArray(p.completedLessons, id),
              }))
            }
            onChapterSelect={(id) =>
              updateProgress((p) => touchLastRoute(p, 'learn', 'fundamentals', id))
            }
          />
        )}

        {activeTab === 'learn' && learnSub === 'theory' && (
          <TheoryPage
            completedLessons={progress.completedLessons}
            scalesMastered={progress.scalesMastered}
            onToggleComplete={(id) =>
              updateProgress((p) => ({
                ...p,
                completedLessons: toggleInArray(p.completedLessons, id),
              }))
            }
            onMarkScaleMastered={(scaleId) =>
              updateProgress((p) => ({
                ...p,
                scalesMastered: toggleInArray(p.scalesMastered, scaleId),
              }))
            }
          />
        )}

        {activeTab === 'learn' && learnSub === 'fingering' && (
          <FingeringPage
            showFingerTapes={progress.settings.showFingerTapes}
            onToggleFingerTapes={() =>
              handleUpdateSettings({ showFingerTapes: !progress.settings.showFingerTapes })
            }
            completedIds={progress.fingeringCompleted}
            onToggleComplete={(id) =>
              updateProgress((p) => ({
                ...p,
                fingeringCompleted: toggleInArray(p.fingeringCompleted, id),
              }))
            }
          />
        )}

        {activeTab === 'learn' && learnSub === 'bowing' && (
          <BowingPage
            completedIds={progress.bowingCompleted}
            onToggleComplete={(id) =>
              updateProgress((p) => ({
                ...p,
                bowingCompleted: toggleInArray(p.bowingCompleted, id),
              }))
            }
          />
        )}

        {activeTab === 'learn' && learnSub === 'ear' && (
          <EarTrainingPage
            a4Reference={progress.settings.a4Reference}
            completedModes={progress.earTrainingCompleted}
            onCompleteMode={(modeId) =>
              updateProgress((p) => ({
                ...p,
                earTrainingCompleted: p.earTrainingCompleted.includes(modeId)
                  ? p.earTrainingCompleted
                  : [...p.earTrainingCompleted, modeId],
              }))
            }
          />
        )}

        {activeTab === 'learn' && learnSub === 'practice' && (
          <PracticePage
            practiceScores={progress.practiceScores}
            onRecordScore={(drillId, accuracy) =>
              updateProgress((p) => {
                const prev = p.practiceScores[drillId];
                return {
                  ...p,
                  practiceScores: {
                    ...p.practiceScores,
                    [drillId]: {
                      attempts: (prev?.attempts ?? 0) + 1,
                      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
                      lastAccuracy: accuracy,
                      lastDate: getTodayStr(),
                    },
                  },
                };
              })
            }
          />
        )}

        {activeTab === 'violin' && (
          <ViolinPage
            activeTool={violinTool}
            onToolChange={setViolinTool}
            settings={progress.settings}
            onUpdateSettings={handleUpdateSettings}
            onTunerStarted={() =>
              updateProgress((p) => ({ ...p, tunerUseCount: p.tunerUseCount + 1 }))
            }
          />
        )}

        {activeTab === 'repertoire' && (
          <RepertoirePage
            selectedPieceId={selectedPieceId}
            onSelectPiece={(id) => {
              setSelectedPieceId(id);
              if (id) {
                updateProgress((p) => touchLastRoute(p, 'repertoire', undefined, id));
              }
            }}
            repertoireProgress={progress.repertoireProgress}
            onRecordPractice={(pieceId, bpm, delta) =>
              updateProgress((p) => {
                const prev = p.repertoireProgress[pieceId];
                return {
                  ...p,
                  repertoireProgress: {
                    ...p.repertoireProgress,
                    [pieceId]: {
                      mastery: Math.min(100, (prev?.mastery ?? 0) + delta),
                      sessions: (prev?.sessions ?? 0) + 1,
                      bestBpm: Math.max(prev?.bestBpm ?? 0, bpm),
                      lastPlayed: new Date().toISOString(),
                    },
                  },
                };
              })
            }
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            progress={progress}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={() => {
              void resetAllProgress().then((fresh) => setProgress(fresh));
            }}
            canInstallPwa={canInstallPwa}
            onPromptInstall={() => void handlePromptInstall()}
          />
        )}
      </main>

      {/* Safe-Area Aware 5-Tab Bottom Navigation */}
      <nav className="bottom-nav" aria-label="主导航">
        <div className="bottom-nav-inner">
          {(
            [
              { id: 'home', label: '首页', icon: Home },
              { id: 'learn', label: '学习', icon: BookOpen },
              { id: 'violin', label: '小提琴', icon: Music },
              { id: 'repertoire', label: '曲目', icon: Library },
              { id: 'profile', label: '我的', icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => navigateTab(item.id)}
              >
                <Icon size={20} strokeWidth={active ? 2.3 : 1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
