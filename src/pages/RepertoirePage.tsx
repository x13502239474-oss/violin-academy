import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  CheckCircle2,
  Music2,
  ChevronRight,
  Sliders,
} from 'lucide-react';
import { REPERTOIRE_PIECES, REPERTOIRE_STAGES } from '../data/repertoire';
import { findNoteOnFingerboard, VIOLIN_STRINGS, getStringNotes } from '../data/violinMusic';
import type { RepertoirePiece, RepertoireProgress, StringId } from '../types';
import { VexScore } from '../components/VexScore';
import { violinEngine } from '../audio/violinEngine';

interface RepertoirePageProps {
  selectedPieceId: string | null;
  onSelectPiece: (id: string | null) => void;
  repertoireProgress: Record<string, RepertoireProgress>;
  onRecordPractice: (pieceId: string, bpm: number, masteryDelta: number) => void;
}

const SyncMiniFingerboard: React.FC<{
  activeString?: StringId;
  activeOffset?: number;
  activeFinger?: number;
  activeNoteName?: string;
}> = ({ activeString, activeOffset, activeFinger, activeNoteName }) => {
  return (
    <div
      style={{
        background: '#19130F',
        borderRadius: 'var(--radius-md)',
        padding: '12px 12px 10px',
        border: '1px solid rgba(198,156,83,0.32)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--gold-light)', fontWeight: 600 }}>
          五线谱同步指板（第一把位实时指位指示）
        </span>
        <span style={{ fontSize: '0.76rem', color: '#FAF6EE', fontWeight: 700 }}>
          {activeNoteName
            ? `${activeNoteName} · ${activeString}弦 · ${activeFinger === 0 ? '空弦(0)' : `${activeFinger}指`}`
            : '点击播放或点击谱面音符查看指位'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {VIOLIN_STRINGS.map((str) => {
          const notes = getStringNotes(str.id, 7);
          const isRowActive = activeString === str.id;
          return (
            <div key={str.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 34,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: isRowActive ? '#E5B457' : 'rgba(250,246,238,0.65)',
                  flexShrink: 0,
                }}
              >
                {str.id} 弦
              </span>
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  height: 22,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {/* String wire */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: isRowActive ? str.thicknessPx + 0.6 : str.thicknessPx * 0.7,
                    background: isRowActive ? '#E5B457' : str.color,
                    opacity: isRowActive ? 1 : 0.6,
                  }}
                />
                {/* Positions 0..7 */}
                {notes.map((n) => {
                  const ratio =
                    n.semitoneOffset === 0
                      ? 0
                      : (1 - Math.pow(2, -n.semitoneOffset / 12)) / (1 - Math.pow(2, -7.4 / 12));
                  const leftPct = n.semitoneOffset === 0 ? 4 : 12 + ratio * 84;
                  const isHit = isRowActive && activeOffset === n.semitoneOffset;
                  return (
                    <div
                      key={n.semitoneOffset}
                      style={{
                        position: 'absolute',
                        left: `${leftPct}%`,
                        transform: 'translateX(-50%)',
                        width: isHit ? 22 : 7,
                        height: isHit ? 22 : 7,
                        borderRadius: '50%',
                        background: isHit ? '#E5B457' : 'rgba(250,246,238,0.22)',
                        border: isHit ? '2px solid #FFFFFF' : 'none',
                        color: '#18110C',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.1s ease-out',
                        boxShadow: isHit ? '0 0 10px rgba(229,180,87,0.9)' : 'none',
                        zIndex: isHit ? 4 : 1,
                      }}
                    >
                      {isHit ? activeFinger ?? 0 : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const RepertoirePage: React.FC<RepertoirePageProps> = ({
  selectedPieceId,
  onSelectPiece,
  repertoireProgress,
  onRecordPractice,
}) => {
  const [stageFilter, setStageFilter] = useState<number>(0); // 0 = all
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [speedRatio, setSpeedRatio] = useState<number>(1.0); // 0.5 .. 1.2
  const [loopEnabled, setLoopEnabled] = useState<boolean>(false);
  const [loopStartMeasure, setLoopStartMeasure] = useState<number>(1);
  const [loopEndMeasure, setLoopEndMeasure] = useState<number>(4);

  const timersRef = useRef<number[]>([]);
  const loopRef = useRef(loopEnabled);
  loopRef.current = loopEnabled;

  const piece: RepertoirePiece | null = useMemo(
    () => REPERTOIRE_PIECES.find((p) => p.id === selectedPieceId) ?? null,
    [selectedPieceId]
  );

  const maxMeasure = useMemo(() => {
    if (!piece) return 1;
    return Math.max(...piece.notes.map((n) => n.measure));
  }, [piece]);

  const stopPlayback = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    violinEngine.stopAll(0.08);
    setIsPlaying(false);
  };

  useEffect(() => {
    stopPlayback();
    setActiveIndex(-1);
    setSpeedRatio(1.0);
    setLoopEnabled(false);
    setLoopStartMeasure(1);
    setLoopEndMeasure(Math.min(4, maxMeasure));
  }, [selectedPieceId, maxMeasure]);

  useEffect(() => () => stopPlayback(), []);

  const startPlayback = (startIdxOverride?: number) => {
    if (!piece) return;
    stopPlayback();
    void violinEngine.unlock();
    setIsPlaying(true);

    const effectiveBpm = Math.round(piece.defaultBpm * speedRatio);
    const secPerBeat = 60 / effectiveBpm;

    const indicesToPlay = piece.notes
      .map((n, idx) => ({ n, idx }))
      .filter(({ n, idx }) => {
        if (loopRef.current) {
          return n.measure >= loopStartMeasure && n.measure <= loopEndMeasure;
        }
        return startIdxOverride !== undefined ? idx >= startIdxOverride : true;
      });

    if (indicesToPlay.length === 0) {
      setIsPlaying(false);
      return;
    }

    let offsetMs = 0;
    indicesToPlay.forEach(({ n, idx }) => {
      const durSec = n.beats * secPerBeat;
      const t = window.setTimeout(() => {
        setActiveIndex(idx);
        violinEngine.playNote(n.note, Math.max(0.22, durSec * 0.92), {
          articulation: n.articulation ?? 'detache',
          stringId: n.stringId,
        });
      }, offsetMs);
      timersRef.current.push(t);
      offsetMs += durSec * 1000;
    });

    const endT = window.setTimeout(() => {
      if (loopRef.current) {
        startPlayback();
      } else {
        setIsPlaying(false);
        setActiveIndex(-1);
        onRecordPractice(piece.id, effectiveBpm, 15);
      }
    }, offsetMs + 220);
    timersRef.current.push(endT);
  };

  // List of Repertoire Pieces
  if (!piece) {
    const visiblePieces =
      stageFilter === 0
        ? REPERTOIRE_PIECES
        : REPERTOIRE_PIECES.filter((p) => p.stage === stageFilter);

    return (
      <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="wood-banner">
          <span className="tag tag-dark">五阶段循序渐进曲库</span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginTop: 6 }}>
            曲目学习与乐谱同步演奏中心
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
            全部收录公有领域经典与原创入门曲目，支持 VexFlow 五线谱、指板实时同步、慢速练习与分段循环。
          </p>
        </div>

        {/* Stage Filter Pills */}
        <div className="scroll-x-contained" style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
          <button
            type="button"
            onClick={() => setStageFilter(0)}
            style={{
              flexShrink: 0,
              minHeight: 36,
              padding: '0 14px',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.8rem',
              fontWeight: 600,
              background: stageFilter === 0 ? 'var(--bg-ebony)' : 'var(--bg-surface)',
              color: stageFilter === 0 ? 'var(--gold-light)' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            全部曲目（{REPERTOIRE_PIECES.length}）
          </button>
          {REPERTOIRE_STAGES.map((st) => (
            <button
              key={st.stage}
              type="button"
              onClick={() => setStageFilter(st.stage)}
              style={{
                flexShrink: 0,
                minHeight: 36,
                padding: '0 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8rem',
                fontWeight: 600,
                background: stageFilter === st.stage ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: stageFilter === st.stage ? 'var(--gold-light)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Piece List */}
        <div className="surface clean-list">
          {visiblePieces.map((item) => {
            const prog = repertoireProgress[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className="clean-list-row"
                onClick={() => onSelectPiece(item.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: 'var(--bg-parchment)',
                      color: 'var(--bg-varnish)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Music2 size={20} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag tag-gold">{item.difficulty}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {item.timeSignature} · {item.keyNameZh.split('（')[0]} · {item.defaultBpm} BPM
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', marginTop: 4 }}>{item.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {item.subtitle}
                    </div>
                    {prog && (
                      <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-track" style={{ maxWidth: 120, height: 5 }}>
                          <div className="progress-fill" style={{ width: `${prog.mastery}%` }} />
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--color-success)', fontWeight: 600 }}>
                          熟练度 {prog.mastery}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Piece Detail & Interactive Synchronized Player
  const activeNote = activeIndex >= 0 ? piece.notes[activeIndex] : null;
  const activeBoardPos = activeNote
    ? findNoteOnFingerboard(activeNote.note, activeNote.stringId)
    : null;
  const prog = repertoireProgress[piece.id];
  const currentBpm = Math.round(piece.defaultBpm * speedRatio);

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Piece Header */}
      <div className="wood-banner">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="tag tag-dark">
            {piece.stageName} · {piece.difficulty}
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--gold-light)' }}>
            {piece.keyNameZh} · {piece.timeSignature}
          </span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginTop: 8 }}>
          {piece.title}
        </h2>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-on-dark-muted)', marginTop: 3 }}>
          {piece.composer} · {piece.licenseNote}
        </div>
      </div>

      {/* Synchronized VexFlow Sheet Music */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          <span>五线谱（含 ∏下弓 / V上弓、0–4 指法与弦号标注，可横向滑动并点音试听）</span>
          <span>共 {maxMeasure} 小节</span>
        </div>
        <VexScore
          notes={piece.notes}
          keySignature={piece.keySignature}
          timeSignature={piece.timeSignature}
          activeIndex={activeIndex}
          highlightRange={loopEnabled ? [loopStartMeasure, loopEndMeasure] : null}
          onNoteClick={(note, idx) => {
            void violinEngine.unlock();
            setActiveIndex(idx);
            violinEngine.playNote(note.note, 0.85, {
              articulation: note.articulation ?? 'detache',
              stringId: note.stringId,
            });
          }}
        />
      </div>

      {/* Synchronized Live Mini Fingerboard */}
      <SyncMiniFingerboard
        activeString={activeNote?.stringId ?? activeBoardPos?.stringId}
        activeOffset={activeBoardPos?.semitoneOffset}
        activeFinger={activeNote?.finger ?? activeBoardPos?.finger}
        activeNoteName={activeNote?.note}
      />

      {/* Playback Controls: Play/Pause, Slow Tempo, A-B Section Loop */}
      <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: '1 1 150px' }}
            onClick={() => (isPlaying ? stopPlayback() : startPlayback())}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            {isPlaying ? '暂停播放' : loopEnabled ? '循环播放选中段' : '播放完整示范'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              stopPlayback();
              setActiveIndex(-1);
            }}
          >
            <RotateCcw size={16} />
            重头
          </button>
          <button
            type="button"
            className={`btn ${loopEnabled ? 'btn-dark' : 'btn-outline'}`}
            onClick={() => setLoopEnabled((v) => !v)}
          >
            <Repeat size={16} />
            分段循环
          </button>
        </div>

        {/* Speed Slider (Slow Practice) */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
              <Sliders size={14} /> 慢速练习速度控制
            </span>
            <strong style={{ color: 'var(--bg-varnish)' }}>
              {Math.round(speedRatio * 100)}%（{currentBpm} BPM）
            </strong>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={speedRatio}
            onChange={(e) => setSpeedRatio(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>50% 极慢精练</span>
            <span>75% 慢速识谱</span>
            <span>100% 原速</span>
            <span>120% 提速</span>
          </div>
        </div>

        {/* A-B Measure Range Loop Controls */}
        {loopEnabled && (
          <div className="surface-warm" style={{ padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>循环小节区间：</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: '0.78rem' }}>
                第
                <select
                  value={loopStartMeasure}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setLoopStartMeasure(v);
                    if (v > loopEndMeasure) setLoopEndMeasure(v);
                  }}
                  style={{ margin: '0 4px', padding: '4px 6px', borderRadius: 6, border: '1px solid var(--border-strong)' }}
                >
                  {Array.from({ length: maxMeasure }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                小节 至 第
              </label>
              <select
                value={loopEndMeasure}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLoopEndMeasure(v);
                  if (v < loopStartMeasure) setLoopStartMeasure(v);
                }}
                style={{ padding: '4px 6px', borderRadius: 6, border: '1px solid var(--border-strong)' }}
              >
                {Array.from({ length: maxMeasure }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <span style={{ fontSize: '0.78rem' }}>小节</span>
            </div>
          </div>
        )}
      </div>

      {/* Learning Goal, Tips & Progress */}
      <div className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <strong style={{ fontSize: '0.92rem', color: 'var(--bg-varnish)' }}>本曲学习目标</strong>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.65 }}>
            {piece.goal}
          </p>
        </div>

        <div>
          <strong style={{ fontSize: '0.88rem' }}>演奏要点提示</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {piece.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border-subtle)', gap: 10 }}>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
              当前掌握度：{prog?.mastery ?? 0}%（累计练习 {prog?.sessions ?? 0} 次）
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              每次跟练完成后点击打卡，记录你的演奏进步
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onRecordPractice(piece.id, currentBpm, 25)}
          >
            <CheckCircle2 size={15} />
            完成本遍练习 +25%
          </button>
        </div>
      </div>
    </div>
  );
};
