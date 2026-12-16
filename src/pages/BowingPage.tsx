import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { BOWING_LESSONS, type BowingLesson } from '../data/bowing';
import { violinEngine } from '../audio/violinEngine';
import { RichText } from '../components/RichText';

interface BowingPageProps {
  completedIds: string[];
  onToggleComplete: (id: string) => void;
}

const BowTrajectoryVisualizer: React.FC<{ lesson: BowingLesson; activeStep: number }> = ({
  lesson,
  activeStep,
}) => {
  const step = activeStep >= 0 ? lesson.demoSequence[activeStep % lesson.demoSequence.length] : null;
  const isDown = step ? step.bow === 'down' : true;
  const isBounce = lesson.animationStyle === 'spiccato' || lesson.animationStyle === 'ricochet';

  const segmentRange: Record<BowingLesson['bowSegment'], [number, number]> = {
    全弓: [48, 372],
    中弓: [135, 295],
    下半弓: [52, 220],
    上半弓: [210, 368],
    弓根至中弓: [56, 250],
    中下弓平衡点: [115, 215],
  };

  const [xStart, xEnd] = segmentRange[lesson.bowSegment];
  const cursorX = activeStep < 0 ? (xStart + xEnd) / 2 : isDown ? xEnd - 14 : xStart + 14;

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #24160F 0%, #140D09 100%)',
        borderRadius: 'var(--radius-md)',
        padding: 14,
        border: '1px solid rgba(198,156,83,0.3)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--gold-light)', marginBottom: 8 }}>
        <span>动态运弓轨迹示意：{lesson.bowSegment}</span>
        <span>{step ? (isDown ? '当前：∏ 下弓 →' : '当前：← V 上弓') : `弓法符号：${lesson.symbol || '—'}`}</span>
      </div>

      <svg viewBox="0 0 420 124" style={{ width: '100%', height: 'auto', display: 'block' }}>
        {/* Active Segment Highlight */}
        <rect
          x={xStart}
          y={20}
          width={xEnd - xStart}
          height={68}
          rx={8}
          fill="rgba(198, 156, 83, 0.14)"
          stroke="rgba(226, 194, 126, 0.45)"
          strokeDasharray="4 3"
        />

        {/* String Baseline */}
        <line x1="28" y1="84" x2="392" y2="84" stroke="#E8D8BA" strokeWidth="2.5" />
        <text x="34" y="104" fill="rgba(250,246,238,0.6)" fontSize="10">
          弓根 (重/稳)
        </text>
        <text x="190" y="104" fill="rgba(250,246,238,0.6)" fontSize="10">
          中弓 (平衡)
        </text>
        <text x="336" y="104" fill="rgba(250,246,238,0.6)" fontSize="10">
          弓尖 (轻/灵)
        </text>

        {/* Trajectory Path */}
        {isBounce ? (
          <path
            d={`M ${xStart + 10},42 Q ${(xStart + xEnd) / 2 - 20},86 ${(xStart + xEnd) / 2},44 Q ${(xStart + xEnd) / 2 + 25},86 ${xEnd - 10},42`}
            fill="none"
            stroke="#E5B457"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
        ) : (
          <path
            d={`M ${xStart + 10},64 L ${xEnd - 10},64`}
            fill="none"
            stroke="#E5B457"
            strokeWidth="3"
          />
        )}

        {/* Animated Contact Dot */}
        <circle
          cx={cursorX}
          cy={isBounce && activeStep >= 0 ? (activeStep % 2 === 0 ? 78 : 48) : 64}
          r={activeStep >= 0 ? 11 : 8}
          fill="#E5B457"
          stroke="#FFF9ED"
          strokeWidth="2.5"
          style={{ transition: 'cx 0.36s cubic-bezier(0.22, 1, 0.36, 1), cy 0.18s ease-out' }}
        />
        <text
          x={cursorX}
          y={isBounce && activeStep >= 0 ? (activeStep % 2 === 0 ? 82 : 52) : 68}
          textAnchor="middle"
          fill="#1A120D"
          fontSize="10"
          fontWeight="800"
          style={{ transition: 'x 0.36s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          {isDown ? '∏' : 'V'}
        </text>
      </svg>
    </div>
  );
};

export const BowingPage: React.FC<BowingPageProps> = ({ completedIds, onToggleComplete }) => {
  const [selectedPart, setSelectedPart] = useState<1 | 2 | 3>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(BOWING_LESSONS[0].id);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const timersRef = useRef<number[]>([]);

  const stopDemo = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    violinEngine.stopAll(0.08);
    setPlayingId(null);
    setActiveStep(-1);
  };

  useEffect(() => () => stopDemo(), []);

  const lessonsInPart = BOWING_LESSONS.filter((l) => l.part === selectedPart);
  const lesson =
    BOWING_LESSONS.find((l) => l.id === selectedLessonId) ?? lessonsInPart[0];

  const handlePartChange = (p: 1 | 2 | 3) => {
    stopDemo();
    setSelectedPart(p);
    const first = BOWING_LESSONS.find((l) => l.part === p);
    if (first) setSelectedLessonId(first.id);
  };

  const playDemo = (l: BowingLesson) => {
    if (playingId === l.id) {
      stopDemo();
      return;
    }
    stopDemo();
    void violinEngine.unlock();
    setPlayingId(l.id);

    let offsetMs = 0;
    l.demoSequence.forEach((ev, idx) => {
      const t = window.setTimeout(() => {
        setActiveStep(idx);
        violinEngine.playNote(ev.note, ev.durationSec * 0.9, {
          articulation: ev.articulation,
          stringId: ev.stringId,
        });
      }, offsetMs);
      timersRef.current.push(t);
      offsetMs += ev.durationSec * 1000;
    });

    const endT = window.setTimeout(() => {
      setPlayingId(null);
      setActiveStep(-1);
    }, offsetMs + 220);
    timersRef.current.push(endT);
  };

  const isDone = completedIds.includes(lesson.id);

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 3-Part Segmented Filter */}
      <div className="segmented">
        {[
          { part: 1 as const, label: '空弦练习' },
          { part: 2 as const, label: '基础弓法' },
          { part: 3 as const, label: '进阶弓法' },
        ].map((item) => (
          <button
            key={item.part}
            type="button"
            className={`segmented-btn ${selectedPart === item.part ? 'active' : ''}`}
            onClick={() => handlePartChange(item.part)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Lesson Pills within Part */}
      <div className="scroll-x-contained" style={{ display: 'flex', gap: 8, paddingBottom: 2 }}>
        {lessonsInPart.map((l) => {
          const active = l.id === lesson.id;
          const done = completedIds.includes(l.id);
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                stopDemo();
                setSelectedLessonId(l.id);
              }}
              style={{
                flexShrink: 0,
                minHeight: 38,
                padding: '0 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.82rem',
                fontWeight: 600,
                background: active ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: active ? 'var(--gold-light)' : 'var(--text-primary)',
                border: `1.5px solid ${active ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {l.name.split('（')[0]}
              {done && <CheckCircle2 size={13} color="#3CA66F" />}
            </button>
          );
        })}
      </div>

      {/* Main Bowing Lesson Card */}
      <div className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <span className="tag tag-gold">{lesson.partTitle}</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.26rem', marginTop: 6 }}>
              {lesson.name}
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lesson.enName}</div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${playingId === lesson.id ? 'btn-dark' : 'btn-primary'}`}
            onClick={() => playDemo(lesson)}
          >
            {playingId === lesson.id ? <Square size={14} /> : <Play size={14} />}
            {playingId === lesson.id ? '停止示范' : '动态听觉示范'}
          </button>
        </div>

        {/* Animated Trajectory */}
        <BowTrajectoryVisualizer
          lesson={lesson}
          activeStep={playingId === lesson.id ? activeStep : -1}
        />

        {/* Bow Physics Triad Summary */}
        <div className="grid-3" style={{ gap: 8 }}>
          <div className="surface-warm" style={{ padding: 10 }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>核心弓段</div>
            <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 2 }}>{lesson.bowSegment}</div>
          </div>
          <div className="surface-warm" style={{ padding: 10 }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>弓速控制</div>
            <div style={{ fontWeight: 700, fontSize: '0.78rem', marginTop: 2 }}>{lesson.speedDesc}</div>
          </div>
          <div className="surface-warm" style={{ padding: 10 }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>接触点</div>
            <div style={{ fontWeight: 700, fontSize: '0.78rem', marginTop: 2 }}>{lesson.contactPointDesc}</div>
          </div>
        </div>

        <div>
          <strong style={{ fontSize: '0.9rem', color: 'var(--bg-varnish)' }}>原理解析</strong>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: 4 }}>
            <RichText text={lesson.principle} />
          </p>
        </div>

        <div className="grid-responsive-2">
          <div style={{ background: 'var(--color-success-soft)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-success)', marginBottom: 6 }}>
              <Sparkles size={14} /> 正确动作要领
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {lesson.correctCues.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div style={{ background: 'var(--color-danger-soft)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-danger)', marginBottom: 6 }}>
              <AlertCircle size={14} /> 常见错误警示
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {lesson.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="callout">
          <strong>专项实操练习：</strong>
          {lesson.exerciseDesc}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            弓压提示：{lesson.weightDesc}
          </span>
          <button
            type="button"
            className={`btn btn-sm ${isDone ? 'btn-outline' : 'btn-primary'}`}
            onClick={() => onToggleComplete(lesson.id)}
          >
            <CheckCircle2 size={15} />
            {isDone ? '已完成本弓法' : '标记已掌握'}
          </button>
        </div>
      </div>
    </div>
  );
};
