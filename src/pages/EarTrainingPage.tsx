import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  RotateCcw,
  Info,
  Hand,
} from 'lucide-react';
import { VIOLIN_STRINGS, noteNameToFrequency } from '../data/violinMusic';
import { violinEngine } from '../audio/violinEngine';
import {
  MicrophonePitchTracker,
  analyzeViolinPitch,
  type PitchResult,
} from '../audio/pitchDetector';

type EarMode =
  | 'open-strings'
  | 'single-note'
  | 'pitch-mimic'
  | 'intervals'
  | 'scale-follow'
  | 'first-pos-intonation'
  | 'half-whole'
  | 'rhythm-follow';

interface EarTrainingPageProps {
  a4Reference: number;
  completedModes: string[];
  onCompleteMode: (modeId: string) => void;
}

const EAR_MODES: { id: EarMode; title: string; tag: string; usesMic?: boolean }[] = [
  { id: 'open-strings', title: '1. 四根空弦音识别', tag: '入门必练' },
  { id: 'single-note', title: '2. 第一把位单音听辨', tag: '听音辨位' },
  { id: 'pitch-mimic', title: '3. 音高模仿（实琴麦克风）', tag: '麦克风辅助', usesMic: true },
  { id: 'intervals', title: '4. 常用音程听辨', tag: '音程感' },
  { id: 'scale-follow', title: '5. 音阶跟奏（D大调）', tag: '麦克风辅助', usesMic: true },
  { id: 'first-pos-intonation', title: '6. 第一把位音准校验', tag: '麦克风辅助', usesMic: true },
  { id: 'half-whole', title: '7. 半音与全音识别', tag: '指距核心' },
  { id: 'rhythm-follow', title: '8. 节拍与节奏跟随', tag: '节奏感' },
];

const SINGLE_NOTES = [
  { note: 'D4', label: 'D4（D空弦）' },
  { note: 'E4', label: 'E4（D弦1指）' },
  { note: 'F#4', label: 'F#4（D弦2指）' },
  { note: 'G4', label: 'G4（D弦3指）' },
  { note: 'A4', label: 'A4（A空弦）' },
  { note: 'B4', label: 'B4（A弦1指）' },
  { note: 'C#5', label: 'C#5（A弦2指）' },
  { note: 'D5', label: 'D5（A弦3指）' },
];

const INTERVALS = [
  { name: '小二度（半音）', semitones: 1, hint: '手指紧靠的紧张感' },
  { name: '大二度（全音）', semitones: 2, hint: '音阶相邻全音间距' },
  { name: '大三度', semitones: 4, hint: '明亮阳光的大调色彩' },
  { name: '纯四度', semitones: 5, hint: '空弦到 3 指的稳固跨度' },
  { name: '纯五度', semitones: 7, hint: '相邻两根小提琴空弦的和谐共鸣' },
  { name: '纯八度', semitones: 12, hint: '如 D4 到 D5 的清亮共鸣' },
];

const D_MAJOR_TARGETS = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'];

export const EarTrainingPage: React.FC<EarTrainingPageProps> = ({
  a4Reference,
  completedModes,
  onCompleteMode,
}) => {
  const [mode, setMode] = useState<EarMode>('open-strings');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  // Listening challenge state
  const [targetIdx, setTargetIdx] = useState<number>(2); // e.g., A4
  const [intervalRoot] = useState<string>('A4');

  // Microphone pitch matching state
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pitch, setPitch] = useState<PitchResult | null>(null);
  const [targetNoteName, setTargetNoteName] = useState<string>('A4');
  const [scaleStep, setScaleStep] = useState<number>(0);
  const [holdFrames, setHoldFrames] = useState<number>(0);
  const trackerRef = useRef<MicrophonePitchTracker | null>(null);
  const targetNoteRef = useRef(targetNoteName);
  targetNoteRef.current = targetNoteName;

  // Rhythm follow state
  const [rhythmBpm] = useState(76);
  const [rhythmActive, setRhythmActive] = useState(false);
  const [rhythmClicks, setRhythmClicks] = useState<number[]>([]);
  const [rhythmAvgErr, setRhythmAvgErr] = useState<number | null>(null);
  const rhythmStartRef = useRef<number>(0);
  const rhythmTimerRef = useRef<number | null>(null);

  const stopMic = () => {
    trackerRef.current?.stop();
    setMicOn(false);
    setPitch(null);
    setHoldFrames(0);
  };

  useEffect(() => {
    return () => {
      stopMic();
      if (rhythmTimerRef.current) clearInterval(rhythmTimerRef.current);
    };
  }, []);

  const switchMode = (next: EarMode) => {
    stopMic();
    if (rhythmTimerRef.current) {
      clearInterval(rhythmTimerRef.current);
      rhythmTimerRef.current = null;
    }
    setRhythmActive(false);
    setMode(next);
    setFeedback(null);
    setScore({ correct: 0, total: 0 });
    setScaleStep(0);

    if (next === 'open-strings') setTargetIdx(Math.floor(Math.random() * 4));
    if (next === 'single-note') setTargetIdx(Math.floor(Math.random() * SINGLE_NOTES.length));
    if (next === 'intervals') setTargetIdx(Math.floor(Math.random() * INTERVALS.length));
    if (next === 'half-whole') setTargetIdx(Math.random() > 0.5 ? 1 : 0);
    if (next === 'pitch-mimic' || next === 'first-pos-intonation') setTargetNoteName('A4');
    if (next === 'scale-follow') setTargetNoteName(D_MAJOR_TARGETS[0]);
  };

  const playCurrentPrompt = () => {
    void violinEngine.unlock();
    if (mode === 'open-strings') {
      violinEngine.playNote(VIOLIN_STRINGS[targetIdx].frequency, 1.1);
    } else if (mode === 'single-note') {
      violinEngine.playNote(SINGLE_NOTES[targetIdx].note, 1.0);
    } else if (mode === 'intervals') {
      const iv = INTERVALS[targetIdx];
      const f1 = noteNameToFrequency(intervalRoot, a4Reference);
      const f2 = f1 * Math.pow(2, iv.semitones / 12);
      violinEngine.playNote(f1, 0.75);
      window.setTimeout(() => violinEngine.playNote(f2, 0.95), 780);
    } else if (mode === 'half-whole') {
      const f1 = noteNameToFrequency('A4', a4Reference);
      const semi = targetIdx === 0 ? 1 : 2;
      const f2 = f1 * Math.pow(2, semi / 12);
      violinEngine.playNote(f1, 0.7);
      window.setTimeout(() => violinEngine.playNote(f2, 0.9), 740);
    } else {
      violinEngine.playNote(targetNoteName, 1.2);
    }
  };

  const submitAnswer = (choiceIdx: number, correctLabel: string) => {
    const isCorrect = choiceIdx === targetIdx;
    const nextTotal = score.total + 1;
    const nextCorrect = score.correct + (isCorrect ? 1 : 0);
    setScore({ correct: nextCorrect, total: nextTotal });
    setFeedback(isCorrect ? `回答正确！标准音为 ${correctLabel}` : `差一点，正确答案是 ${correctLabel}，再听一遍对比记忆。`);
    if (nextTotal >= 5 && nextCorrect / nextTotal >= 0.75) {
      onCompleteMode(`ear-${mode}`);
    }
    window.setTimeout(() => {
      if (mode === 'open-strings') setTargetIdx(Math.floor(Math.random() * 4));
      else if (mode === 'single-note') setTargetIdx(Math.floor(Math.random() * SINGLE_NOTES.length));
      else if (mode === 'intervals') setTargetIdx(Math.floor(Math.random() * INTERVALS.length));
      else if (mode === 'half-whole') setTargetIdx(Math.random() > 0.5 ? 1 : 0);
    }, 950);
  };

  const toggleMicForIntonation = async () => {
    if (micOn) {
      stopMic();
      return;
    }
    setMicError(null);
    const tracker = new MicrophonePitchTracker();
    trackerRef.current = tracker;
    const res = await tracker.start((reading) => {
      if (!reading) {
        setPitch(null);
        return;
      }
      const tgt = targetNoteRef.current;
      const targetFreq = noteNameToFrequency(tgt, a4Reference);
      const analyzed = analyzeViolinPitch(reading.frequency, reading.clarity, reading.rms, {
        targetFrequency: targetFreq,
        targetNoteName: tgt,
        a4Reference,
      });
      setPitch(analyzed);

      if (Math.abs(analyzed.cents) <= 12) {
        setHoldFrames((h) => {
          const next = h + 1;
          if (next === 16) {
            // Sustained in-tune lock!
            setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
            setFeedback(`音准锁定成功！${tgt}（偏差 ${analyzed.cents > 0 ? `+${analyzed.cents}` : analyzed.cents} 音分）`);
            if (mode === 'scale-follow') {
              setScaleStep((st) => {
                const nextSt = st + 1;
                if (nextSt >= D_MAJOR_TARGETS.length) {
                  onCompleteMode('ear-scale-follow');
                  return 0;
                }
                setTargetNoteName(D_MAJOR_TARGETS[nextSt]);
                return nextSt;
              });
            } else {
              const pool = mode === 'pitch-mimic' ? ['G3', 'D4', 'A4', 'E5'] : SINGLE_NOTES.map((n) => n.note);
              const nextNote = pool[Math.floor(Math.random() * pool.length)];
              setTargetNoteName(nextNote);
              onCompleteMode(`ear-${mode}`);
            }
            return 0;
          }
          return next;
        });
      } else {
        setHoldFrames(0);
      }
    });

    if (!res.ok) {
      setMicError(res.message);
    } else {
      setMicOn(true);
    }
  };

  // Rhythm follow drill
  const toggleRhythmFollow = () => {
    if (rhythmActive) {
      if (rhythmTimerRef.current) clearInterval(rhythmTimerRef.current);
      rhythmTimerRef.current = null;
      setRhythmActive(false);
      return;
    }
    void violinEngine.unlock();
    setRhythmClicks([]);
    setRhythmAvgErr(null);
    setRhythmActive(true);
    rhythmStartRef.current = performance.now();
    const beatMs = 60000 / rhythmBpm;
    violinEngine.playNote('A4', 0.16, { articulation: 'pizzicato' });
    rhythmTimerRef.current = window.setInterval(() => {
      violinEngine.playNote('A4', 0.16, { articulation: 'pizzicato' });
    }, beatMs);
  };

  const handleRhythmTap = () => {
    if (!rhythmActive) return;
    const beatMs = 60000 / rhythmBpm;
    const elapsed = performance.now() - rhythmStartRef.current;
    const nearestBeat = Math.round(elapsed / beatMs) * beatMs;
    const errMs = Math.round(Math.abs(elapsed - nearestBeat));
    const next = [...rhythmClicks, errMs].slice(-8);
    setRhythmClicks(next);
    const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
    setRhythmAvgErr(avg);
    if (next.length >= 6 && avg <= 95) {
      onCompleteMode('ear-rhythm-follow');
    }
  };

  const currentModeSpec = EAR_MODES.find((m) => m.id === mode)!;

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Mode Selector */}
      <div className="scroll-x-contained" style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
        {EAR_MODES.map((m) => {
          const active = m.id === mode;
          const done = completedModes.includes(`ear-${m.id}`);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => switchMode(m.id)}
              style={{
                flexShrink: 0,
                padding: '9px 12px',
                borderRadius: 'var(--radius-md)',
                background: active ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: active ? 'var(--text-on-dark)' : 'var(--text-primary)',
                border: `1.5px solid ${active ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.68rem', color: active ? 'var(--gold-light)' : 'var(--text-muted)' }}>
                <span>{m.tag}</span>
                {done && <CheckCircle2 size={12} color="#3CA66F" />}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', marginTop: 2 }}>{m.title}</div>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Arena */}
      <div className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.16rem' }}>
              {currentModeSpec.title}
            </h2>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              当前成绩：{score.correct}/{score.total}
              {score.total > 0 ? `（正确率 ${Math.round((score.correct / score.total) * 100)}%）` : ''}
            </div>
          </div>
          {!currentModeSpec.usesMic && mode !== 'rhythm-follow' && (
            <button type="button" className="btn btn-sm btn-primary" onClick={playCurrentPrompt}>
              <Volume2 size={15} />
              播放题目音高
            </button>
          )}
        </div>

        {/* 1. Open Strings Ear ID */}
        {mode === 'open-strings' && (
          <div className="grid-2">
            {VIOLIN_STRINGS.map((str, idx) => (
              <button
                key={str.id}
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 58, flexDirection: 'column', gap: 2, borderColor: str.color }}
                onClick={() => submitAnswer(idx, `${str.openNote}（${str.id}弦）`)}
              >
                <strong style={{ color: str.color }}>{str.openNote} · {str.id} 空弦</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{str.frequency} Hz</span>
              </button>
            ))}
          </div>
        )}

        {/* 2. Single Note Ear ID */}
        {mode === 'single-note' && (
          <div className="grid-2">
            {SINGLE_NOTES.map((item, idx) => (
              <button
                key={item.note}
                type="button"
                className="btn btn-outline"
                onClick={() => submitAnswer(idx, item.label)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* 4. Intervals Ear ID */}
        {mode === 'intervals' && (
          <div className="grid-2">
            {INTERVALS.map((iv, idx) => (
              <button
                key={iv.name}
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 56, flexDirection: 'column', gap: 2, padding: '8px 10px' }}
                onClick={() => submitAnswer(idx, iv.name)}
              >
                <strong>{iv.name}</strong>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                  {iv.hint}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 7. Half vs Whole Step */}
        {mode === 'half-whole' && (
          <div className="grid-2">
            <button
              type="button"
              className="btn btn-outline"
              style={{ minHeight: 72, flexDirection: 'column' }}
              onClick={() => submitAnswer(0, '半音（手指紧靠）')}
            >
              <strong>半音（小二度）</strong>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                指板上相邻两指紧靠
              </span>
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ minHeight: 72, flexDirection: 'column' }}
              onClick={() => submitAnswer(1, '全音（手指分开）')}
            >
              <strong>全音（大二度）</strong>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                指板上相邻两指张开
              </span>
            </button>
          </div>
        )}

        {/* 3, 5, 6: Microphone Real-Violin Intonation Trainer */}
        {currentModeSpec.usesMic && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'scale-follow' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {D_MAJOR_TARGETS.map((n, i) => (
                  <span
                    key={n}
                    className={`tag ${i < scaleStep ? 'tag-success' : i === scaleStep ? 'tag-gold' : ''}`}
                    style={{
                      background: i > scaleStep ? 'var(--bg-parchment)' : undefined,
                      color: i > scaleStep ? 'var(--text-muted)' : undefined,
                    }}
                  >
                    {n}
                  </span>
                ))}
              </div>
            )}

            <div className="wood-banner" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--gold-light)' }}>
                请用真实小提琴拉响以下目标音（稳定准音约 0.5 秒自动过关）
              </div>
              <div style={{ fontSize: '2.4rem', fontFamily: 'var(--font-serif)', fontWeight: 700, margin: '6px 0' }}>
                目标音：{targetNoteName}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-on-dark-muted)' }}>
                {pitch
                  ? `检测到：${pitch.noteName}（${pitch.frequency} Hz） · 偏差 ${
                      pitch.cents > 0 ? `+${pitch.cents}` : pitch.cents
                    } 音分（${
                      Math.abs(pitch.cents) <= 12
                        ? '准确！保持稳定'
                        : pitch.cents > 0
                        ? '偏高，手指向琴头微退'
                        : '偏低，手指向琴马微进'
                    }）`
                  : micOn
                  ? '正在聆听小提琴声音…'
                  : '点击开启麦克风开始实时音准监测'}
              </div>

              {/* Lock Progress Bar */}
              {micOn && (
                <div style={{ marginTop: 10 }}>
                  <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)' }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(100, (holdFrames / 16) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm btn-primary" onClick={toggleMicForIntonation}>
                  {micOn ? <MicOff size={15} /> : <Mic size={15} />}
                  {micOn ? '关闭麦克风' : '开启麦克风测音'}
                </button>
                <button type="button" className="btn btn-sm btn-outline" style={{ color: '#FAF6EE', borderColor: 'rgba(255,255,255,0.3)', background: 'transparent' }} onClick={playCurrentPrompt}>
                  <Volume2 size={15} />
                  先听标准音
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  style={{ color: '#FAF6EE', borderColor: 'rgba(255,255,255,0.3)', background: 'transparent' }}
                  onClick={() => {
                    const pool = SINGLE_NOTES.map((n) => n.note);
                    setTargetNoteName(pool[Math.floor(Math.random() * pool.length)]);
                  }}
                >
                  <RotateCcw size={14} />
                  换一个音
                </button>
              </div>
            </div>

            {micError && <div className="callout callout-warn">{micError}</div>}

            <div className="callout" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--gold-deep)' }} />
              <span>
                <strong>客观说明：</strong>麦克风算法会过滤部分环境杂音与泛音以识别持续基频音准，但它只能分析声音频率，无法直接判断您的持琴姿势、右手弓法或整体演奏音乐性。
              </span>
            </div>
          </div>
        )}

        {/* 8. Rhythm Follow */}
        {mode === 'rhythm-follow' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              开启稳定节拍（{rhythmBpm} BPM）后，随着每一声拨弦节奏准时点击下方大按钮，连续 6 次平均误差 ≤ 95ms 即过关。
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-dark" onClick={toggleRhythmFollow}>
                {rhythmActive ? '停止节拍示范' : '开始节奏节拍'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!rhythmActive}
                onPointerDown={handleRhythmTap}
                style={{ minWidth: 140, opacity: rhythmActive ? 1 : 0.5 }}
              >
                <Hand size={16} />
                合拍点击！
              </button>
            </div>
            {rhythmAvgErr !== null && (
              <div className="surface-warm" style={{ padding: '10px 16px', textAlign: 'center', width: '100%' }}>
                已敲击 <strong>{rhythmClicks.length}</strong> 次 · 平均偏差{' '}
                <strong style={{ color: rhythmAvgErr <= 80 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {rhythmAvgErr} ms
                </strong>
                {rhythmAvgErr <= 65 ? '（节奏极稳！）' : rhythmAvgErr <= 95 ? '（合拍良好）' : '（继续感受稳定脉动）'}
              </div>
            )}
          </div>
        )}

        {feedback && (
          <div className="callout" style={{ fontWeight: 600 }}>
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
};
