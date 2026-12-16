import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, CheckCircle2, Music } from 'lucide-react';
import { THEORY_PARTS, CORE_SCALES } from '../data/theory';
import { VexScore } from '../components/VexScore';
import { RichText } from '../components/RichText';
import { violinEngine } from '../audio/violinEngine';
import type { ScoreNote } from '../types';

interface TheoryPageProps {
  completedLessons: string[];
  scalesMastered: string[];
  onToggleComplete: (id: string) => void;
  onMarkScaleMastered: (scaleId: string) => void;
}

export const TheoryPage: React.FC<TheoryPageProps> = ({
  completedLessons,
  scalesMastered,
  onToggleComplete,
  onMarkScaleMastered,
}) => {
  const [activePartId, setActivePartId] = useState(THEORY_PARTS[0].id);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [activeNoteIdx, setActiveNoteIdx] = useState<number>(-1);
  const [selectedScaleId, setSelectedScaleId] = useState(CORE_SCALES[0].id);
  const timersRef = useRef<number[]>([]);

  const clearPlayback = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    violinEngine.stopAll(0.08);
    setPlayingKey(null);
    setActiveNoteIdx(-1);
  };

  useEffect(() => {
    return () => clearPlayback();
  }, []);

  const playSequence = (key: string, notes: ScoreNote[], bpm = 76) => {
    if (playingKey === key) {
      clearPlayback();
      return;
    }
    clearPlayback();
    void violinEngine.unlock();
    setPlayingKey(key);

    const secPerBeat = 60 / bpm;
    let offsetMs = 0;

    notes.forEach((note, idx) => {
      const durSec = note.beats * secPerBeat;
      const t = window.setTimeout(() => {
        setActiveNoteIdx(idx);
        violinEngine.playNote(note.note, Math.max(0.25, durSec * 0.9), {
          articulation: 'detache',
          stringId: note.stringId,
        });
      }, offsetMs);
      timersRef.current.push(t);
      offsetMs += durSec * 1000;
    });

    const endT = window.setTimeout(() => {
      setPlayingKey(null);
      setActiveNoteIdx(-1);
    }, offsetMs + 220);
    timersRef.current.push(endT);
  };

  const part = THEORY_PARTS.find((p) => p.id === activePartId) ?? THEORY_PARTS[0];
  const isPartDone = completedLessons.includes(part.id);
  const selectedScale = CORE_SCALES.find((s) => s.id === selectedScaleId) ?? CORE_SCALES[0];

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Part Tabs */}
      <div className="scroll-x-contained" style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
        {THEORY_PARTS.map((p) => {
          const active = p.id === part.id;
          const done = completedLessons.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                clearPlayback();
                setActivePartId(p.id);
              }}
              style={{
                flexShrink: 0,
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: active ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: active ? 'var(--text-on-dark)' : 'var(--text-primary)',
                border: `1.5px solid ${active ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontSize: '0.7rem', color: active ? 'var(--gold-light)' : 'var(--text-muted)' }}>
                <span>{p.partNum}</span>
                {done && <CheckCircle2 size={13} color="#3CA66F" />}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.86rem', marginTop: 2 }}>{p.title}</div>
            </button>
          );
        })}
      </div>

      {/* Header */}
      <div className="wood-banner">
        <span className="tag tag-dark">{part.partNum}</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginTop: 6 }}>
          {part.title}
        </h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
          {part.subtitle}
        </p>
      </div>

      {/* Sections with Live VexFlow Score Demos */}
      {part.sections.map((sec) => (
        <section key={sec.id} className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem' }}>{sec.heading}</h3>

          {sec.body.map((b, i) => (
            <p key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              <RichText text={b} />
            </p>
          ))}

          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem' }}>
            {sec.bullets.map((bl, i) => (
              <li key={i}>
                <RichText text={bl} />
              </li>
            ))}
          </ul>

          {sec.example && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--bg-varnish)' }}>{sec.example.title}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {sec.example.description}（点击五线谱单个音符也可单独发声）
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${playingKey === sec.id ? 'btn-dark' : 'btn-primary'}`}
                  onClick={() => playSequence(sec.id, sec.example!.notes, sec.example!.bpm ?? 72)}
                >
                  {playingKey === sec.id ? <Square size={14} /> : <Play size={14} />}
                  {playingKey === sec.id ? '停止示范' : '播放谱例示范'}
                </button>
              </div>

              <VexScore
                notes={sec.example.notes}
                keySignature={sec.example.keySignature ?? 'C'}
                timeSignature={sec.example.timeSignature ?? '4/4'}
                activeIndex={playingKey === sec.id ? activeNoteIdx : -1}
                onNoteClick={(n) => {
                  void violinEngine.unlock();
                  violinEngine.playNote(n.note, 0.85, { stringId: n.stringId });
                }}
              />
            </div>
          )}
        </section>
      ))}

      {/* Part 5 Interactive Scale Lab */}
      {part.id === 'theory-5' && (
        <section className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Music size={18} color="var(--gold-deep)" />
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.06rem' }}>
                五大入门核心音阶互动练习台
              </strong>
            </div>
            <span className="tag tag-gold">已掌握 {scalesMastered.length}/5</span>
          </div>

          <div className="scroll-x-contained" style={{ display: 'flex', gap: 6, paddingBottom: 2 }}>
            {CORE_SCALES.map((sc) => {
              const active = sc.id === selectedScale.id;
              const mastered = scalesMastered.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    clearPlayback();
                    setSelectedScaleId(sc.id);
                  }}
                  style={{
                    flexShrink: 0,
                    minHeight: 36,
                    padding: '0 12px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    background: active ? 'var(--bg-ebony)' : 'var(--bg-parchment)',
                    color: active ? 'var(--gold-light)' : 'var(--text-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  {sc.name.split('（')[0]}
                  {mastered && <CheckCircle2 size={13} color="#3CA66F" />}
                </button>
              );
            })}
          </div>

          <div className="surface-warm" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong>{selectedScale.name}</strong>
              <span className="tag tag-gold">{selectedScale.keySignatureDesc}</span>
            </div>
            <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              <strong>指法手型要点：</strong>
              {selectedScale.handFrameHint}
            </div>
          </div>

          <VexScore
            notes={selectedScale.notes}
            keySignature={selectedScale.keySignature}
            timeSignature="4/4"
            activeIndex={playingKey === selectedScale.id ? activeNoteIdx : -1}
            onNoteClick={(n) => {
              void violinEngine.unlock();
              violinEngine.playNote(n.note, 0.85, { stringId: n.stringId });
            }}
          />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${playingKey === selectedScale.id ? 'btn-dark' : 'btn-primary'}`}
              onClick={() => playSequence(selectedScale.id, selectedScale.notes, 72)}
            >
              {playingKey === selectedScale.id ? <Square size={14} /> : <Play size={14} />}
              {playingKey === selectedScale.id ? '停止音阶播放' : '跟听完整音阶'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${scalesMastered.includes(selectedScale.id) ? 'btn-outline' : 'btn-ghost'}`}
              onClick={() => onMarkScaleMastered(selectedScale.id)}
            >
              <CheckCircle2 size={14} />
              {scalesMastered.includes(selectedScale.id) ? '已掌握该音阶' : '标记音阶已掌握'}
            </button>
          </div>
        </section>
      )}

      {/* Complete Part Footer */}
      <div className="surface" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            {isPartDone ? '已完成本部分乐理学习' : '完成本部分识谱与乐理'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            结合虚拟小提琴和曲目练习，识谱速度会翻倍提升
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${isPartDone ? 'btn-outline' : 'btn-primary'}`}
          onClick={() => onToggleComplete(part.id)}
        >
          <CheckCircle2 size={15} />
          {isPartDone ? '已完成' : '标记完成'}
        </button>
      </div>
    </div>
  );
};
