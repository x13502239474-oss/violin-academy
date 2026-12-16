import React, { useState } from 'react';
import { Volume2, CheckCircle2, Info } from 'lucide-react';
import { HAND_FRAME_PATTERNS, FINGER_BASICS, SHIFTING_BASICS } from '../data/fingering';
import { VIOLIN_STRINGS, getStringNotes } from '../data/violinMusic';
import type { StringId } from '../types';
import { violinEngine } from '../audio/violinEngine';

interface FingeringPageProps {
  showFingerTapes: boolean;
  onToggleFingerTapes: () => void;
  completedIds: string[];
  onToggleComplete: (id: string) => void;
}

export const FingeringPage: React.FC<FingeringPageProps> = ({
  showFingerTapes,
  onToggleFingerTapes,
  completedIds,
  onToggleComplete,
}) => {
  const [selectedPatternId, setSelectedPatternId] = useState(HAND_FRAME_PATTERNS[0].id);
  const [selectedString, setSelectedString] = useState<StringId>('A');
  const [activeOffset, setActiveOffset] = useState<number | null>(null);

  const pattern =
    HAND_FRAME_PATTERNS.find((p) => p.id === selectedPatternId) ?? HAND_FRAME_PATTERNS[0];
  const stringNotes = getStringNotes(selectedString, 8);
  const stringSpec = VIOLIN_STRINGS.find((s) => s.id === selectedString)!;

  const patternOffsets = [0, ...pattern.semitoneOffsets]; // 0, f1, f2, f3, f4

  const playPatternSequential = () => {
    void violinEngine.unlock();
    patternOffsets.forEach((offset, i) => {
      window.setTimeout(() => {
        setActiveOffset(offset);
        violinEngine.playNote(stringNotes[offset].frequency, 0.55, { stringId: selectedString });
      }, i * 580);
    });
    window.setTimeout(() => setActiveOffset(null), patternOffsets.length * 580 + 200);
  };

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Critical Pedagogical Framing: Fretless Intonation */}
      <div className="wood-banner">
        <span className="tag tag-dark">无品格弦乐器核心理念</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginTop: 6 }}>
          左手指法、手型框架与换把基础
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-on-dark-muted)', marginTop: 6, lineHeight: 1.6 }}>
          小提琴指板上没有任何品格。初学贴指位线仅作阶段性视觉辅助，绝不是所有人的绝对位置——不同琴弦长度、手指粗细与调性色彩都会微调落指点，真正精准的音准永远依靠<strong>耳朵听辨 + 半音/全音指距关系 + 肌肉记忆</strong>建立。
        </p>
      </div>

      {/* Interactive 4 Hand-Frame Patterns Trainer */}
      <section className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem' }}>
              第一把位四大核心手型模拟器
            </strong>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              观察半音（紧靠）与全音（分开）的真实比例间距，点击任意手指听音
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${showFingerTapes ? 'btn-ghost' : 'btn-outline'}`}
            onClick={onToggleFingerTapes}
          >
            {showFingerTapes ? '隐藏参考贴纸' : '显示参考贴纸'}
          </button>
        </div>

        {/* Pattern Tabs */}
        <div className="grid-2">
          {HAND_FRAME_PATTERNS.map((p) => {
            const active = p.id === pattern.id;
            const done = completedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPatternId(p.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1.5px solid ${active ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                  background: active ? 'var(--bg-ebony)' : 'var(--bg-surface-warm)',
                  color: active ? 'var(--text-on-dark)' : 'var(--text-primary)',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.74rem', color: active ? 'var(--gold-light)' : 'var(--gold-deep)', fontWeight: 700 }}>
                    {p.shortTag}
                  </span>
                  {done && <CheckCircle2 size={14} color="#3CA66F" />}
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.84rem', marginTop: 2 }}>
                  {p.name.split('：')[1] || p.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* String Selector */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {VIOLIN_STRINGS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedString(s.id)}
                className={`btn btn-sm ${selectedString === s.id ? 'btn-dark' : 'btn-outline'}`}
              >
                {s.id} 弦 ({s.openNote})
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-sm btn-primary" onClick={playPatternSequential}>
            <Volume2 size={14} />
            顺序试听 0-1-2-3-4 指
          </button>
        </div>

        {/* True Proportional Fretless Single-String Visual */}
        <div
          style={{
            background: '#19130F',
            borderRadius: 'var(--radius-md)',
            padding: '28px 14px 20px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Nut bar */}
          <div style={{ position: 'absolute', left: 54, top: 16, bottom: 16, width: 4, background: '#EDE0C8', borderRadius: 2 }} />
          {/* String wire */}
          <div
            style={{
              position: 'absolute',
              left: 54,
              right: 20,
              top: 56,
              height: stringSpec.thicknessPx + 0.6,
              background: stringSpec.color,
            }}
          />

          <div style={{ position: 'relative', height: 84, width: '100%' }}>
            {/* Optional beginner reference lines at 2, 4, 5, 7 semitones */}
            {showFingerTapes &&
              [2, 4, 5, 7].map((refOff) => {
                const ratio = (1 - Math.pow(2, -refOff / 12)) / (1 - Math.pow(2, -7.8 / 12));
                const leftPct = 14 + ratio * 78;
                return (
                  <div
                    key={refOff}
                    style={{
                      position: 'absolute',
                      left: `${leftPct}%`,
                      top: 0,
                      bottom: 0,
                      width: 1,
                      background: 'rgba(226, 194, 126, 0.35)',
                    }}
                  />
                );
              })}

            {patternOffsets.map((offset, fingerIdx) => {
              const note = stringNotes[offset];
              const ratio =
                offset === 0
                  ? 0
                  : (1 - Math.pow(2, -offset / 12)) / (1 - Math.pow(2, -7.8 / 12));
              const leftPct = offset === 0 ? 5 : 14 + ratio * 78;
              const isPlaying = activeOffset === offset;
              // Check if half-step to previous finger
              const prevOffset = fingerIdx > 0 ? patternOffsets[fingerIdx - 1] : null;
              const isHalfStep = prevOffset !== null && offset - prevOffset === 1;

              return (
                <button
                  key={fingerIdx}
                  type="button"
                  onClick={() => {
                    void violinEngine.unlock();
                    setActiveOffset(offset);
                    violinEngine.playNote(note.frequency, 0.85, { stringId: selectedString });
                    window.setTimeout(() => setActiveOffset(null), 650);
                  }}
                  style={{
                    position: 'absolute',
                    left: `${leftPct}%`,
                    top: 12,
                    transform: 'translateX(-50%)',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: isPlaying ? '#E5B457' : fingerIdx === 0 ? '#2D221B' : stringSpec.color,
                    border: `2px solid ${isHalfStep ? '#7AE2A9' : '#FAF6EE'}`,
                    color: isPlaying ? '#18110C' : '#FAF6EE',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.74rem',
                    lineHeight: 1.1,
                    boxShadow: isPlaying ? '0 0 14px rgba(229,180,87,0.8)' : 'none',
                  }}
                >
                  <span>{fingerIdx === 0 ? '空' : `${fingerIdx}指`}</span>
                  <span style={{ fontSize: '0.64rem', opacity: 0.9 }}>{note.noteName}</span>
                </button>
              );
            })}

            {/* Interval spacing annotation bar at bottom */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.7rem',
                color: 'var(--gold-light)',
                padding: '0 8px',
              }}
            >
              <span>绿框标记 = 半音紧靠位置</span>
              <span>{pattern.halfStepBetween}</span>
            </div>
          </div>
        </div>

        {/* Pattern Detail */}
        <div className="surface-warm" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--bg-varnish)' }}>
            适用调性：{pattern.commonKeys}
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {pattern.explanation}
          </p>
          <div className="callout" style={{ fontSize: '0.82rem' }}>
            <strong>练琴要领：</strong>
            {pattern.practiceTip}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${completedIds.includes(pattern.id) ? 'btn-outline' : 'btn-primary'}`}
              onClick={() => onToggleComplete(pattern.id)}
            >
              <CheckCircle2 size={14} />
              {completedIds.includes(pattern.id) ? '该手型已掌握' : '标记此手型已掌握'}
            </button>
          </div>
        </div>
      </section>

      {/* 0 to 4 Finger Role Guide */}
      <section className="surface" style={{ padding: 16 }}>
        <div className="section-header">
          <h3 className="section-title">左手 0–4 指功能与共鸣校验</h3>
        </div>
        <div className="clean-list">
          {FINGER_BASICS.map((f) => (
            <div key={f.finger} className="clean-list-row" style={{ alignItems: 'flex-start', padding: '12px 4px' }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'var(--bg-ebony)',
                  color: 'var(--gold-light)',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '0.88rem',
                }}
              >
                {f.finger}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{f.label}</div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.55 }}>
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shifting Basics */}
      <section className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h3 className="section-title">换把位入门（向第三把位过渡）</h3>
        </div>
        {SHIFTING_BASICS.map((sb) => (
          <div key={sb.title} className="surface-warm" style={{ padding: 12 }}>
            <strong style={{ fontSize: '0.9rem', color: 'var(--bg-varnish)' }}>{sb.title}</strong>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.65 }}>
              {sb.body}
            </p>
          </div>
        ))}
        <div className="callout" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--gold-deep)' }} />
          <span>
            初学者应先花 3–6 个月将第一把位四根弦的音准彻底稳固，再结合虚拟小提琴工作室的“3把位”切换功能预习高把位音高排列。
          </span>
        </div>
      </section>
    </div>
  );
};
