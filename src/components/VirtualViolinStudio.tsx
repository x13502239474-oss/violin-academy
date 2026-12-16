import React, { useMemo, useRef, useState } from 'react';
import {
  Volume2,
  ZoomIn,
  ZoomOut,
  Eye,
  Sparkles,
  Info,
  Sliders,
} from 'lucide-react';
import type {
  BowArticulation,
  BowDirection,
  FingerboardNote,
  NoteDisplayMode,
  StringId,
  VisualMode,
} from '../types';
import {
  VIOLIN_POSITIONS,
  VIOLIN_STRINGS,
  formatNoteLabel,
  getStringNotes,
} from '../data/violinMusic';
import { violinEngine } from '../audio/violinEngine';

interface VirtualViolinStudioProps {
  visualMode: VisualMode;
  onVisualModeChange: (mode: VisualMode) => void;
  showFingerTapes: boolean;
  onToggleFingerTapes: () => void;
  noteDisplay: NoteDisplayMode;
  a4Reference: number;
  highlightedNote?: { stringId: StringId; semitoneOffset: number; finger?: number } | null;
  compact?: boolean;
  onNotePlayed?: (note: FingerboardNote) => void;
}

const ARTICULATIONS: { id: BowArticulation; label: string }[] = [
  { id: 'detache', label: '分弓' },
  { id: 'legato', label: '连弓' },
  { id: 'staccato', label: '顿弓' },
  { id: 'spiccato', label: '跳弓' },
  { id: 'pizzicato', label: '拨弦' },
];

export const VirtualViolinStudio: React.FC<VirtualViolinStudioProps> = ({
  visualMode,
  onVisualModeChange,
  showFingerTapes,
  onToggleFingerTapes,
  noteDisplay,
  a4Reference,
  highlightedNote = null,
  compact = false,
  onNotePlayed,
}) => {
  const [position, setPosition] = useState<number>(1);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [articulation, setArticulation] = useState<BowArticulation>('detache');
  const [bowDir, setBowDir] = useState<BowDirection>('down');
  const [bowSpeed, setBowSpeed] = useState<number>(1.0);
  const [contactPoint, setContactPoint] = useState<number>(0.5); // 0指板 .. 1琴马
  const [bowPos, setBowPos] = useState<number>(0.18); // 0弓根 .. 1弓尖
  const [isBowing, setIsBowing] = useState<boolean>(false);
  const [activeStrings, setActiveStrings] = useState<Partial<Record<StringId, FingerboardNote>>>({});
  const [selectedNote, setSelectedNote] = useState<FingerboardNote>(() => getStringNotes('A', 17, a4Reference)[0]);

  const bowTrackRef = useRef<HTMLDivElement | null>(null);
  const lastBowXRef = useRef<number | null>(null);

  const posSpec = useMemo(
    () => VIOLIN_POSITIONS.find((p) => p.position === position) ?? VIOLIN_POSITIONS[0],
    [position]
  );

  const allStringNotes = useMemo(() => {
    return {
      G: getStringNotes('G', 17, a4Reference),
      D: getStringNotes('D', 17, a4Reference),
      A: getStringNotes('A', 17, a4Reference),
      E: getStringNotes('E', 17, a4Reference),
    };
  }, [a4Reference]);

  // Visible semitones: show open string + full 17 semitones (zoom stretches fingerboard for easy thumb/finger accuracy)
  const boardWidthPx = zoomed ? 1020 : 680;
  const openZonePx = 76;
  const fingerZonePx = boardWidthPx - openZonePx - 24;

  const getNoteX = (ratio: number) => openZonePx + 12 + ratio * fingerZonePx;

  const getBowSegmentLabel = (p: number) => {
    if (p < 0.3) return '下半弓（弓根区）';
    if (p < 0.72) return '中弓（核心发声区）';
    return '上半弓（弓尖区）';
  };

  const getContactLabel = (cp: number) => {
    if (cp < 0.33) return '靠近指板（柔和轻盈）';
    if (cp > 0.67) return '靠近琴马（明亮集中）';
    return '中央通道（平衡温暖）';
  };

  const triggerNoteStart = (note: FingerboardNote, voiceKey?: string) => {
    void violinEngine.unlock();
    const key = voiceKey ?? `str-${note.stringId}`;
    setSelectedNote(note);
    setActiveStrings((prev) => ({ ...prev, [note.stringId]: note }));
    onNotePlayed?.(note);

    // Animate digital bow smoothly
    const nextDir: BowDirection = bowDir === 'down' ? 'up' : 'down';
    setBowDir(nextDir);
    setBowPos(nextDir === 'down' ? 0.84 : 0.16);
    setIsBowing(true);

    violinEngine.startVoice(key, note.frequency, {
      articulation,
      stringId: note.stringId,
      bowSpeed,
      contactPoint,
    });
  };

  const triggerNoteStop = (stringId: StringId, voiceKey?: string) => {
    const key = voiceKey ?? `str-${stringId}`;
    violinEngine.stopVoice(key, articulation === 'legato' ? 0.22 : 0.12);
    setActiveStrings((prev) => {
      const next = { ...prev };
      delete next[stringId];
      if (Object.keys(next).length === 0) setIsBowing(false);
      return next;
    });
  };

  // Interactive Bow Pad swipe handlers
  const handleBowPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    lastBowXRef.current = e.clientX;
    setBowPos(ratio);
    setIsBowing(true);
    void violinEngine.unlock();
    violinEngine.startVoice('bow-pad', selectedNote.frequency, {
      articulation,
      stringId: selectedNote.stringId,
      bowSpeed,
      contactPoint,
    });
  };

  const handleBowPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBowing || lastBowXRef.current === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const dx = e.clientX - lastBowXRef.current;
    if (Math.abs(dx) > 3) {
      setBowDir(dx > 0 ? 'down' : 'up');
      lastBowXRef.current = e.clientX;
    }
    setBowPos(ratio);
  };

  const handleBowPointerUp = () => {
    lastBowXRef.current = null;
    setIsBowing(false);
    violinEngine.stopVoice('bow-pad', 0.14);
  };

  // Beginner reference tapes (semitone offsets 2, 4, 5, 7 in 1st position)
  const tapeOffsets = [
    { offset: 2, label: '1指参考' },
    { offset: 4, label: '高2指' },
    { offset: 5, label: '3指参考' },
    { offset: 7, label: '4指参考' },
  ];

  const activeFingerNum = selectedNote.fingerByPosition[position];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Control Bar: Visual Mode + Current Note Readout */}
      {!compact && (
        <div
          className="surface"
          style={{
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <div className="segmented" style={{ flex: '1 1 240px' }}>
              <button
                type="button"
                className={`segmented-btn ${visualMode === 'realistic' ? 'active' : ''}`}
                onClick={() => onVisualModeChange('realistic')}
              >
                <Sparkles size={15} />
                真实小提琴模式
              </button>
              <button
                type="button"
                className={`segmented-btn ${visualMode === 'digital' ? 'active' : ''}`}
                onClick={() => onVisualModeChange('digital')}
              >
                <Eye size={15} />
                数字练习模式
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm ${showFingerTapes ? 'btn-ghost' : 'btn-outline'}`}
                onClick={onToggleFingerTapes}
              >
                {showFingerTapes ? '隐藏指位参考线' : '显示初学指位线'}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setZoomed((z) => !z)}
                aria-label="切换指板放大"
              >
                {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                {zoomed ? '标准' : '放大'}
              </button>
            </div>
          </div>

          {/* Live Note Inspector Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 8,
              background: 'var(--bg-parchment)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 10px',
            }}
          >
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>当前音符</div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--bg-varnish)' }}>
                {formatNoteLabel(selectedNote.noteName, selectedNote.solfege, noteDisplay)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>标准频率</div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', fontFamily: 'var(--font-mono)' }}>
                {selectedNote.frequency.toFixed(1)} Hz
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>琴弦 / 按法</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {selectedNote.stringId} 弦 ·{' '}
                {selectedNote.semitoneOffset === 0
                  ? '空弦 (0)'
                  : activeFingerNum !== undefined
                  ? `${activeFingerNum} 指`
                  : `+${selectedNote.semitoneOffset}半音`}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>当前把位</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gold-deep)' }}>
                {posSpec.shortLabel}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Position Selector */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            把位切换（无品格真实音高比例）
          </span>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{posSpec.label}</span>
        </div>
        <div className="scroll-x-contained" style={{ display: 'flex', gap: 6, paddingBottom: 2 }}>
          {VIOLIN_POSITIONS.map((p) => (
            <button
              key={p.position}
              type="button"
              onClick={() => setPosition(p.position)}
              style={{
                flexShrink: 0,
                minHeight: 34,
                padding: '0 12px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: position === p.position ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: position === p.position ? 'var(--gold-light)' : 'var(--text-secondary)',
                border: `1px solid ${position === p.position ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Quick 4 Open Strings Strip (Thumb-friendly for phone portrait) */}
      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
        {VIOLIN_STRINGS.map((str) => {
          const openNote = allStringNotes[str.id][0];
          const isActive = activeStrings[str.id]?.semitoneOffset === 0;
          const isHl = highlightedNote?.stringId === str.id && highlightedNote?.semitoneOffset === 0;
          return (
            <button
              key={str.id}
              type="button"
              onPointerDown={() => triggerNoteStart(openNote)}
              onPointerUp={() => triggerNoteStop(str.id)}
              onPointerLeave={() => {
                if (activeStrings[str.id]) triggerNoteStop(str.id);
              }}
              onPointerCancel={() => triggerNoteStop(str.id)}
              style={{
                minHeight: 54,
                borderRadius: 'var(--radius-md)',
                padding: '6px 4px',
                background: isActive || isHl ? str.color : 'var(--bg-surface)',
                color: isActive || isHl ? '#FFFDF8' : 'var(--text-primary)',
                border: `1.5px solid ${isActive || isHl ? 'var(--gold-light)' : str.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.2)' : 'var(--shadow-xs)',
                transition: 'transform 0.1s, background 0.12s',
                transform: isActive ? 'scale(0.97)' : 'none',
                touchAction: 'manipulation',
              }}
            >
              <span style={{ fontWeight: 800, fontSize: '0.96rem' }}>{str.openNote}</span>
              <span style={{ fontSize: '0.68rem', opacity: 0.85 }}>
                {str.id}空弦 · {str.frequency}Hz
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Violin / Fingerboard Canvas (Independent Horizontal Scroll) */}
      <div
        className="surface"
        style={{
          overflow: 'hidden',
          borderColor: visualMode === 'realistic' ? 'rgba(138, 69, 32, 0.35)' : 'var(--border-subtle)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            background: visualMode === 'realistic' ? '#23150E' : '#F3ECE0',
            color: visualMode === 'realistic' ? 'var(--gold-light)' : 'var(--text-secondary)',
            fontSize: '0.74rem',
          }}
        >
          <span>← 琴头 / 琴枕（低音）</span>
          <span>支持横向滑动指板 · 可同时触摸多根弦奏双音</span>
          <span>琴马 / 高把位（高音） →</span>
        </div>

        <div
          className="scroll-x-contained"
          style={{
            background:
              visualMode === 'realistic'
                ? 'radial-gradient(ellipse at 72% 50%, #7C3B19 0%, #4E220D 52%, #24120A 100%)'
                : '#191411',
            padding: visualMode === 'realistic' ? '14px 10px' : '12px 10px',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: boardWidthPx,
              height: visualMode === 'realistic' ? 248 : 226,
              margin: '0 auto',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          >
            {/* Realistic Violin Wooden Silhouette & Acoustic Details */}
            {visualMode === 'realistic' && (
              <svg
                width={boardWidthPx}
                height={248}
                viewBox={`0 0 ${boardWidthPx} 248`}
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                <defs>
                  <linearGradient id="spruceBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#B86428" />
                    <stop offset="45%" stopColor="#853D17" />
                    <stop offset="100%" stopColor="#4A1D0A" />
                  </linearGradient>
                  <linearGradient id="ebonyBoard" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#261F1B" />
                    <stop offset="50%" stopColor="#14100E" />
                    <stop offset="100%" stopColor="#241D19" />
                  </linearGradient>
                </defs>

                {/* Scroll & Pegbox Hint on Left */}
                <circle cx={26} cy={124} r={20} fill="#6F3416" stroke="#C69C53" strokeWidth={2} />
                <circle cx={26} cy={124} r={8} fill="#3A1809" />
                <rect x={36} y={96} width={38} height={56} rx={6} fill="#35180B" stroke="#8C5630" strokeWidth={1.2} />
                {/* 4 Tuning Pegs */}
                <line x1={48} y1={84} x2={48} y2={98} stroke="#1B130F" strokeWidth={5} strokeLinecap="round" />
                <line x1={62} y1={84} x2={62} y2={98} stroke="#1B130F" strokeWidth={5} strokeLinecap="round" />
                <line x1={48} y1={150} x2={48} y2={164} stroke="#1B130F" strokeWidth={5} strokeLinecap="round" />
                <line x1={62} y1={150} x2={62} y2={164} stroke="#1B130F" strokeWidth={5} strokeLinecap="round" />

                {/* Violin Wooden Upper & Lower Bout Body Behind Upper Fingerboard */}
                <path
                  d={`M ${boardWidthPx * 0.46},14 C ${boardWidthPx * 0.58},2 ${boardWidthPx * 0.68},26 ${boardWidthPx * 0.72},44 C ${boardWidthPx * 0.78},18 ${boardWidthPx * 0.94},6 ${boardWidthPx - 6},42 L ${boardWidthPx - 6},206 C ${boardWidthPx * 0.94},242 ${boardWidthPx * 0.78},230 ${boardWidthPx * 0.72},204 C ${boardWidthPx * 0.68},222 ${boardWidthPx * 0.58},246 ${boardWidthPx * 0.46},234 Z`}
                  fill="url(#spruceBody)"
                  stroke="#D19D52"
                  strokeWidth={2}
                  opacity={0.92}
                />

                {/* Subtle F-holes */}
                <path
                  d={`M ${boardWidthPx - 92},46 C ${boardWidthPx - 62},38 ${boardWidthPx - 48},52 ${boardWidthPx - 24},42`}
                  fill="none"
                  stroke="#1B0E08"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.8}
                />
                <path
                  d={`M ${boardWidthPx - 92},202 C ${boardWidthPx - 62},210 ${boardWidthPx - 48},196 ${boardWidthPx - 24},206`}
                  fill="none"
                  stroke="#1B0E08"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.8}
                />

                {/* Ebony Fretless Fingerboard */}
                <polygon
                  points={`${openZonePx},48 ${boardWidthPx - 32},34 ${boardWidthPx - 32},214 ${openZonePx},200`}
                  fill="url(#ebonyBoard)"
                  stroke="#3F332B"
                  strokeWidth={1.5}
                />

                {/* Nut */}
                <rect x={openZonePx - 5} y={48} width={6} height={152} rx={2} fill="#EFE4D2" />

                {/* Maple Bridge at Right Edge */}
                <rect x={boardWidthPx - 18} y={32} width={8} height={184} rx={3} fill="#E9D3AD" stroke="#9B7542" strokeWidth={1} />

                {/* Animated Virtual Bow Overlay Crossing Sounding Point */}
                <g
                  style={{
                    transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: `translateY(${(bowPos - 0.5) * 66}px)`,
                  }}
                >
                  <line
                    x1={boardWidthPx - 28 + (contactPoint - 0.5) * 14}
                    y1={12}
                    x2={boardWidthPx - 28 + (contactPoint - 0.5) * 14}
                    y2={236}
                    stroke="#F8F1E3"
                    strokeWidth={isBowing ? 3.6 : 2.2}
                    opacity={isBowing ? 0.95 : 0.45}
                  />
                  <line
                    x1={boardWidthPx - 22 + (contactPoint - 0.5) * 14}
                    y1={12}
                    x2={boardWidthPx - 22 + (contactPoint - 0.5) * 14}
                    y2={236}
                    stroke="#9F4E24"
                    strokeWidth={3.2}
                    opacity={isBowing ? 0.95 : 0.55}
                  />
                </g>
              </svg>
            )}

            {/* Digital Practice Mode Background */}
            {visualMode === 'digital' && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 12,
                  background: 'linear-gradient(180deg, #1E1A17 0%, #14110F 100%)',
                  border: '1px solid rgba(198, 156, 83, 0.25)',
                }}
              >
                {/* Nut Line */}
                <div
                  style={{
                    position: 'absolute',
                    left: openZonePx,
                    top: 14,
                    bottom: 14,
                    width: 4,
                    borderRadius: 2,
                    background: '#E8DAC2',
                  }}
                />
              </div>
            )}

            {/* Active Position Shaded Band */}
            {(() => {
              const x1 =
                posSpec.minSemitone === 0
                  ? openZonePx + 4
                  : getNoteX(allStringNotes.A[posSpec.minSemitone].positionRatio) - 16;
              const x2 = getNoteX(allStringNotes.A[posSpec.maxSemitone].positionRatio) + 18;
              return (
                <div
                  style={{
                    position: 'absolute',
                    left: x1,
                    width: Math.max(40, x2 - x1),
                    top: visualMode === 'realistic' ? 38 : 16,
                    bottom: visualMode === 'realistic' ? 38 : 16,
                    background: 'rgba(198, 156, 83, 0.13)',
                    borderLeft: '1px dashed rgba(226, 194, 126, 0.48)',
                    borderRight: '1px dashed rgba(226, 194, 126, 0.48)',
                    pointerEvents: 'none',
                  }}
                />
              );
            })()}

            {/* Optional Beginner Finger Tape Reference Lines (NOT guitar frets!) */}
            {showFingerTapes &&
              tapeOffsets.map((tape) => {
                const ratio = allStringNotes.A[tape.offset].positionRatio;
                const x = getNoteX(ratio);
                return (
                  <div
                    key={tape.offset}
                    style={{
                      position: 'absolute',
                      left: x,
                      top: visualMode === 'realistic' ? 42 : 18,
                      bottom: visualMode === 'realistic' ? 42 : 18,
                      width: 1.5,
                      background: 'rgba(226, 194, 126, 0.48)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: -16,
                        left: -20,
                        width: 42,
                        textAlign: 'center',
                        fontSize: '0.62rem',
                        color: 'var(--gold-light)',
                        opacity: 0.9,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tape.label}
                    </span>
                  </div>
                );
              })}

            {/* 4 Interactive Strings & Fretless Logarithmic Pitch Nodes */}
            {VIOLIN_STRINGS.map((str, rowIdx) => {
              const yCenter = visualMode === 'realistic' ? 72 + rowIdx * 35 : 44 + rowIdx * 46;
              const notes = allStringNotes[str.id];
              const isStrActive = Boolean(activeStrings[str.id]);

              return (
                <React.Fragment key={str.id}>
                  {/* Horizontal String Wire */}
                  <div
                    style={{
                      position: 'absolute',
                      left: openZonePx - 6,
                      right: 16,
                      top: yCenter - str.thicknessPx / 2,
                      height: str.thicknessPx,
                      background: isStrActive
                        ? 'linear-gradient(90deg, #FFE8A8, #FFFFFF, #FFE8A8)'
                        : visualMode === 'realistic'
                        ? 'linear-gradient(90deg, #C7B9A5, #F3E9D8, #B5A38C)'
                        : str.color,
                      boxShadow: isStrActive ? '0 0 10px rgba(242, 206, 125, 0.85)' : 'none',
                      opacity: isStrActive ? 1 : 0.86,
                      pointerEvents: 'none',
                    }}
                  />

                  {/* String Label Left of Nut (Open String Hit Target) */}
                  <button
                    type="button"
                    onPointerDown={() => triggerNoteStart(notes[0])}
                    onPointerUp={() => triggerNoteStop(str.id)}
                    onPointerLeave={() => {
                      if (activeStrings[str.id]?.semitoneOffset === 0) triggerNoteStop(str.id);
                    }}
                    onPointerCancel={() => triggerNoteStop(str.id)}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: yCenter - 15,
                      width: 56,
                      height: 30,
                      borderRadius: 8,
                      background:
                        activeStrings[str.id]?.semitoneOffset === 0 ||
                        (highlightedNote?.stringId === str.id && highlightedNote?.semitoneOffset === 0)
                          ? '#D99B38'
                          : 'rgba(20, 14, 10, 0.88)',
                      border: `1.5px solid ${str.color}`,
                      color: '#FAF6EE',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      touchAction: 'manipulation',
                    }}
                  >
                    {str.openNote} (0)
                  </button>

                  {/* Fingered Pitch Points along the Fretless String */}
                  {notes.slice(1).map((note) => {
                    const x = getNoteX(note.positionRatio);
                    const finger = note.fingerByPosition[position];
                    const inActivePos = finger !== undefined;
                    const isPlaying = activeStrings[str.id]?.semitoneOffset === note.semitoneOffset;
                    const isHighlighted =
                      highlightedNote?.stringId === str.id &&
                      highlightedNote?.semitoneOffset === note.semitoneOffset;

                    // Keep spacing comfortable on touchscreens while preserving true logarithmic positions
                    const dotSize = inActivePos || isHighlighted || isPlaying ? 29 : 21;

                    return (
                      <button
                        key={note.semitoneOffset}
                        type="button"
                        onPointerDown={() => triggerNoteStart(note)}
                        onPointerUp={() => triggerNoteStop(str.id)}
                        onPointerLeave={() => {
                          if (activeStrings[str.id]?.semitoneOffset === note.semitoneOffset) {
                            triggerNoteStop(str.id);
                          }
                        }}
                        onPointerCancel={() => triggerNoteStop(str.id)}
                        title={`${note.noteName} (${note.frequency}Hz)`}
                        style={{
                          position: 'absolute',
                          left: x - dotSize / 2,
                          top: yCenter - dotSize / 2,
                          width: dotSize,
                          height: dotSize,
                          borderRadius: '50%',
                          background: isPlaying
                            ? '#E5A940'
                            : isHighlighted
                            ? '#2A6E4E'
                            : inActivePos
                            ? visualMode === 'digital'
                              ? str.color
                              : 'rgba(34, 24, 18, 0.88)'
                            : 'rgba(255, 255, 255, 0.08)',
                          border:
                            isPlaying || isHighlighted
                              ? '2px solid #FFF8E7'
                              : inActivePos
                              ? `1.5px solid ${visualMode === 'digital' ? '#F3DEC0' : 'var(--gold-primary)'}`
                              : '1px solid rgba(255,255,255,0.16)',
                          color: isPlaying ? '#18110C' : '#FAF6EE',
                          fontSize: inActivePos ? '0.66rem' : '0.56rem',
                          fontWeight: 700,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          lineHeight: 1,
                          zIndex: isPlaying || isHighlighted ? 6 : inActivePos ? 3 : 1,
                          boxShadow:
                            isPlaying || isHighlighted ? '0 0 12px rgba(229,169,64,0.8)' : 'none',
                          touchAction: 'manipulation',
                        }}
                      >
                        {visualMode === 'digital' || inActivePos || isHighlighted || isPlaying ? (
                          <>
                            <span>
                              {noteDisplay === 'solfege'
                                ? note.solfege
                                : note.noteName.replace(/\d/, '')}
                            </span>
                            {finger !== undefined && (
                              <span style={{ fontSize: '0.54rem', opacity: 0.85 }}>{finger}指</span>
                            )}
                          </>
                        ) : null}
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Digital Bow Control & Simulation Pad */}
      {!compact && (
        <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Volume2 size={16} color="var(--gold-deep)" />
              <strong style={{ fontSize: '0.92rem' }}>交互数字琴弓模拟</strong>
              <span className="tag tag-gold">
                {bowDir === 'down' ? '∏ 下弓（弓根 → 弓尖）' : 'V 上弓（弓尖 → 弓根）'}
              </span>
            </div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {getBowSegmentLabel(bowPos)}
            </span>
          </div>

          {/* Articulation Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ARTICULATIONS.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => setArticulation(art.id)}
                className={`btn btn-sm ${articulation === art.id ? 'btn-dark' : 'btn-outline'}`}
              >
                {art.label}
              </button>
            ))}
          </div>

          {/* Draggable / Swipeable Digital Bow Track */}
          <div
            ref={bowTrackRef}
            onPointerDown={handleBowPointerDown}
            onPointerMove={handleBowPointerMove}
            onPointerUp={handleBowPointerUp}
            onPointerCancel={handleBowPointerUp}
            style={{
              position: 'relative',
              height: 58,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(90deg, #2B1B12 0%, #3E2618 50%, #24160F 100%)',
              border: '1px solid rgba(198, 156, 83, 0.36)',
              touchAction: 'none',
              display: 'flex',
              alignItems: 'center',
              padding: '0 14px',
              cursor: 'ew-resize',
              overflow: 'hidden',
            }}
          >
            {/* Bow Hair & Stick Graphic */}
            <div
              style={{
                position: 'absolute',
                left: 16,
                right: 16,
                top: 22,
                height: 3,
                background: 'linear-gradient(90deg, #A3572C, #C6743D, #8A431E)',
                borderRadius: 2,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 18,
                right: 18,
                top: 31,
                height: 4,
                background: 'rgba(250, 244, 232, 0.85)',
                borderRadius: 2,
              }}
            />

            {/* Moving Bow Contact Indicator */}
            <div
              style={{
                position: 'absolute',
                left: `calc(${Math.round(bowPos * 100)}% - 20px)`,
                top: 9,
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: isBowing ? 'var(--gold-primary)' : 'rgba(198, 156, 83, 0.35)',
                border: '2px solid #FFF8E7',
                color: '#18110C',
                fontWeight: 800,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: isBowing ? 'none' : 'left 0.25s ease-out',
                pointerEvents: 'none',
                boxShadow: isBowing ? '0 0 14px rgba(226, 194, 126, 0.7)' : 'none',
              }}
            >
              {bowDir === 'down' ? '∏' : 'V'}
            </div>

            <div
              style={{
                position: 'absolute',
                left: 12,
                bottom: 4,
                fontSize: '0.64rem',
                color: 'rgba(250,246,238,0.65)',
                pointerEvents: 'none',
              }}
            >
              弓根
            </div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 4,
                fontSize: '0.68rem',
                color: 'var(--gold-light)',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              左右按住滑动运弓 · 当前发声：{selectedNote.noteName}
            </div>
            <div
              style={{
                position: 'absolute',
                right: 12,
                bottom: 4,
                fontSize: '0.64rem',
                color: 'rgba(250,246,238,0.65)',
                pointerEvents: 'none',
              }}
            >
              弓尖
            </div>
          </div>

          {/* Bow Speed & Contact Point Sliders */}
          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Sliders size={12} /> 模拟弓速
                </span>
                <span style={{ fontWeight: 600 }}>{Math.round(bowSpeed * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.4}
                step={0.05}
                value={bowSpeed}
                onChange={(e) => setBowSpeed(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                <span style={{ color: 'var(--text-secondary)' }}>接触点</span>
                <span style={{ fontWeight: 600, fontSize: '0.7rem' }}>{getContactLabel(contactPoint)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={contactPoint}
                onChange={(e) => setContactPoint(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
              />
            </div>
          </div>

          <div className="callout" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--gold-deep)' }} />
            <span>
              <strong>教学说明：</strong>本模块采用 Web Audio 声学共振建模，用于帮助零基础建立音高位置、无品格指距与弓向概念。手机触屏无法测量真实弓压、弓毛松香摩擦与手臂角度，实际运弓质感仍需在真琴上配合听觉反复体悟。
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
