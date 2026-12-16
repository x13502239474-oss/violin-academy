import React from 'react';
import {
  Play,
  SlidersHorizontal,
  Music,
  ChevronRight,
  Flame,
  Clock,
  CheckCircle2,
  BookOpen,
  Compass,
} from 'lucide-react';
import type { LearnSubPage, MainTab, UserProgress, ViolinToolTab } from '../types';
import { FUNDAMENTAL_CHAPTERS } from '../data/fundamentals';
import { THEORY_PARTS } from '../data/theory';
import { BOWING_LESSONS } from '../data/bowing';
import { HAND_FRAME_PATTERNS } from '../data/fingering';
import { REPERTOIRE_PIECES } from '../data/repertoire';

interface HomePageProps {
  progress: UserProgress;
  onNavigateTab: (tab: MainTab, opts?: { learnSub?: LearnSubPage; violinTool?: ViolinToolTab; pieceId?: string }) => void;
  onContinueLast: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  progress,
  onNavigateTab,
  onContinueLast,
}) => {
  const totalCurriculumItems =
    FUNDAMENTAL_CHAPTERS.length +
    THEORY_PARTS.length +
    HAND_FRAME_PATTERNS.length +
    BOWING_LESSONS.length;

  const doneCurriculumItems =
    progress.completedLessons.length +
    progress.fingeringCompleted.length +
    progress.bowingCompleted.length;

  const overallPercent = Math.min(
    100,
    Math.round((doneCurriculumItems / Math.max(1, totalCurriculumItems)) * 100)
  );

  const stageLabel =
    overallPercent < 20
      ? '第一阶段 · 认识小提琴与空弦基础'
      : overallPercent < 45
      ? '第二阶段 · 识谱与第一把位指法'
      : overallPercent < 70
      ? '第三阶段 · 音阶与基础弓法控制'
      : overallPercent < 90
      ? '第四阶段 · 音准精修与连弓乐句'
      : '第五阶段 · 完整入门曲目演奏';

  const dailyPct = Math.min(
    100,
    Math.round((progress.practiceMinutesToday / Math.max(1, progress.settings.dailyGoalMinutes)) * 100)
  );

  const todayTasks = [
    {
      title: '使用调音器校准 G / D / A / E 四根琴弦',
      done: progress.tunerUseCount > 0,
      action: () => onNavigateTab('violin', { violinTool: 'tuner' }),
      actionText: '去调音',
    },
    {
      title: '学习 1 节基础知识或五线谱核心课程',
      done: progress.completedLessons.length > 0,
      action: () => onNavigateTab('learn', { learnSub: 'fundamentals' }),
      actionText: '去上课',
    },
    {
      title: '在虚拟小提琴或实琴上跟练一首入门曲目',
      done: Object.keys(progress.repertoireProgress).length > 0,
      action: () => onNavigateTab('repertoire', { pieceId: 'rep-twinkle' }),
      actionText: '练曲目',
    },
  ];

  // Recent repertoire (sorted by lastPlayed or recommended starter pieces)
  const recentPieces = [...REPERTOIRE_PIECES]
    .sort((a, b) => {
      const pa = progress.repertoireProgress[a.id]?.lastPlayed ?? '';
      const pb = progress.repertoireProgress[b.id]?.lastPlayed ?? '';
      return pb.localeCompare(pa);
    })
    .slice(0, 3);

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Conservatory Hero Control Banner */}
      <section className="wood-banner" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--gold-light)', textTransform: 'uppercase' }}>
              Violin Academy · 小提琴自学课堂
            </div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.48rem', marginTop: 4 }}>
              从零开始，拉响你的第一首曲子
            </h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
              当前阶段：{stageLabel}
            </div>
          </div>
          <div
            style={{
              background: 'rgba(198, 156, 83, 0.16)',
              border: '1px solid rgba(226, 194, 126, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#F0CA7B', fontWeight: 800, fontSize: '1.08rem' }}>
              <Flame size={16} />
              {progress.streakDays} 天
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-on-dark-muted)' }}>连续学习</div>
          </div>
        </div>

        {/* Today's Goal & Overall Progress */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 10,
            background: 'rgba(0, 0, 0, 0.24)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 10px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> 今日练习
            </div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 2 }}>
              {progress.practiceMinutesToday}
              <span style={{ fontSize: '0.72rem', fontWeight: 400, opacity: 0.78 }}>
                /{progress.settings.dailyGoalMinutes} 分钟
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6, height: 5, background: 'rgba(255,255,255,0.14)' }}>
              <div className="progress-fill" style={{ width: `${dailyPct}%` }} />
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <BookOpen size={12} /> 已完成课程
            </div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 2 }}>
              {doneCurriculumItems}
              <span style={{ fontSize: '0.72rem', fontWeight: 400, opacity: 0.78 }}>
                /{totalCurriculumItems} 节
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6, height: 5, background: 'rgba(255,255,255,0.14)' }}>
              <div className="progress-fill" style={{ width: `${overallPercent}%` }} />
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Compass size={12} /> 总学习进度
            </div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 2, color: '#F0CA7B' }}>
              {overallPercent}%
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
              已掌握 {progress.scalesMastered.length} 个音阶
            </div>
          </div>
        </div>

        {/* 3 Core Primary Actions: Continue Learning, Virtual Violin, Tuner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" className="btn btn-primary" onClick={onContinueLast} style={{ width: '100%' }}>
            <Play size={17} />
            继续上次课程
          </button>
          <div className="grid-2" style={{ gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{
                background: 'rgba(250, 246, 238, 0.1)',
                color: '#FAF6EE',
                borderColor: 'rgba(226, 194, 126, 0.32)',
              }}
              onClick={() => onNavigateTab('violin', { violinTool: 'studio' })}
            >
              <Music size={16} />
              虚拟小提琴
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{
                background: 'rgba(250, 246, 238, 0.1)',
                color: '#FAF6EE',
                borderColor: 'rgba(226, 194, 126, 0.32)',
              }}
              onClick={() => onNavigateTab('violin', { violinTool: 'tuner' })}
            >
              <SlidersHorizontal size={16} />
              小提琴调音器
            </button>
          </div>
        </div>
      </section>

      {/* Today's Guided Practice Tasks */}
      <section>
        <div className="section-header">
          <h2 className="section-title">今日练习任务</h2>
          <span className="section-meta">
            每日目标 {progress.settings.dailyGoalMinutes} 分钟
          </span>
        </div>
        <div className="surface clean-list">
          {todayTasks.map((task) => (
            <div key={task.title} className="clean-list-row" style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                <CheckCircle2
                  size={18}
                  color={task.done ? 'var(--color-success)' : 'var(--border-strong)'}
                  style={{ flexShrink: 0 }}
                />
                <span
                  style={{
                    fontSize: '0.88rem',
                    color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: task.done ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </span>
              </div>
              <button type="button" className="btn btn-sm btn-ghost" onClick={task.action}>
                {task.actionText}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Recent / Starter Repertoire */}
      <section>
        <div className="section-header">
          <h2 className="section-title">最近学习与入门曲目</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('repertoire')}
            style={{ fontSize: '0.8rem', color: 'var(--gold-deep)', fontWeight: 600 }}
          >
            查看全部曲库 →
          </button>
        </div>
        <div className="surface clean-list">
          {recentPieces.map((piece) => {
            const p = progress.repertoireProgress[piece.id];
            return (
              <button
                key={piece.id}
                type="button"
                className="clean-list-row"
                onClick={() => onNavigateTab('repertoire', { pieceId: piece.id })}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="tag tag-gold">{piece.difficulty}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {piece.keyNameZh.split('（')[0]} · {piece.timeSignature}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 4 }}>{piece.title}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {p ? `已练习 ${p.sessions} 次 · 熟练度 ${p.mastery}%` : piece.subtitle}
                  </div>
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
