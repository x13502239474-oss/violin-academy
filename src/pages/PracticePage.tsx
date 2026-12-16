import React, { useMemo, useState } from 'react';
import { Play, RotateCcw, Volume2, Award, CheckCircle2 } from 'lucide-react';
import { VIOLIN_STRINGS, getStringNotes } from '../data/violinMusic';
import { VexScore } from '../components/VexScore';
import { violinEngine } from '../audio/violinEngine';
import type { PracticeRecord, ScoreNote, StringId } from '../types';

type DrillId =
  | 'drill-strings'
  | 'drill-open-ear'
  | 'drill-staff-read'
  | 'drill-fingering'
  | 'drill-scales'
  | 'drill-bowing'
  | 'drill-rhythm'
  | 'drill-intonation';

interface DrillMeta {
  id: DrillId;
  num: string;
  title: string;
  difficulty: '启蒙' | '初级' | '进阶';
  description: string;
  interactionType: string;
}

const DRILLS: DrillMeta[] = [
  {
    id: 'drill-strings',
    num: '练习一',
    title: '四根琴弦识别（指板实操）',
    difficulty: '启蒙',
    description: '根据提示音名或频率，直接在四弦指板上点按正确的空弦位置。',
    interactionType: '指板点击交互',
  },
  {
    id: 'drill-open-ear',
    num: '练习二',
    title: '空弦音听辨训练',
    difficulty: '启蒙',
    description: '盲听真实小提琴音色，精准分辨 G3、D4、A4、E5 四根空弦。',
    interactionType: '听觉盲辨',
  },
  {
    id: 'drill-staff-read',
    num: '练习三',
    title: '五线谱音符实战识谱',
    difficulty: '初级',
    description: '观察标准 VexFlow 高音谱表上的音符，在模拟琴弦上快速找出对应音名。',
    interactionType: '五线谱实时联动',
  },
  {
    id: 'drill-fingering',
    num: '练习四',
    title: '第一把位指法落位训练',
    difficulty: '初级',
    description: '给出目标音与琴弦，在无品格指板上点击正确的半音位置（检验半音/全音指距）。',
    interactionType: '无品格指板实操',
  },
  {
    id: 'drill-scales',
    num: '练习五',
    title: 'D 大调与 G 大调音阶逐音接龙',
    difficulty: '初级',
    description: '按顺序点奏完整音阶，巩固 2-3 指贴靠手型与空弦换弦衔接。',
    interactionType: '顺序演奏交互',
  },
  {
    id: 'drill-bowing',
    num: '练习六',
    title: '弓法听辨与应用场景匹配',
    difficulty: '进阶',
    description: '试听分弓、连弓、顿弓、跳弓与拨弦的不同发声特征并准确归类。',
    interactionType: '听音辨析',
  },
  {
    id: 'drill-rhythm',
    num: '练习七',
    title: '四拍稳定节奏跟随敲击',
    difficulty: '初级',
    description: '听四声预备拍后按恒定速度合拍点击 6 下，实时评测节奏精准度。',
    interactionType: '实时节奏打击',
  },
  {
    id: 'drill-intonation',
    num: '练习八',
    title: '音准微调校准挑战（偏高/偏低）',
    difficulty: '进阶',
    description: '对比标准音与微偏琴音，拖动音准滑块把偏移的琴音调至 ±6 音分以内！',
    interactionType: '连续听觉微调',
  },
];

interface PracticePageProps {
  practiceScores: Record<string, PracticeRecord>;
  onRecordScore: (drillId: string, accuracy: number) => void;
}

const STAFF_POOL: { note: string; vexKey: string; stringId: StringId; finger: number }[] = [
  { note: 'G3', vexKey: 'g/3', stringId: 'G', finger: 0 },
  { note: 'D4', vexKey: 'd/4', stringId: 'D', finger: 0 },
  { note: 'E4', vexKey: 'e/4', stringId: 'D', finger: 1 },
  { note: 'F#4', vexKey: 'f#/4', stringId: 'D', finger: 2 },
  { note: 'G4', vexKey: 'g/4', stringId: 'D', finger: 3 },
  { note: 'A4', vexKey: 'a/4', stringId: 'A', finger: 0 },
  { note: 'B4', vexKey: 'b/4', stringId: 'A', finger: 1 },
  { note: 'C#5', vexKey: 'c#/5', stringId: 'A', finger: 2 },
  { note: 'D5', vexKey: 'd/5', stringId: 'A', finger: 3 },
  { note: 'E5', vexKey: 'e/5', stringId: 'E', finger: 0 },
];

const FINGERING_POOL: { stringId: StringId; semitone: number; label: string; hint: string }[] = [
  { stringId: 'A', semitone: 2, label: 'A 弦 B4（1 指）', hint: '空弦上方全音（+2 半音）' },
  { stringId: 'A', semitone: 3, label: 'A 弦 C5（低 2 指）', hint: '紧靠 1 指（+3 半音）' },
  { stringId: 'A', semitone: 4, label: 'A 弦 C#5（高 2 指）', hint: '靠近 3 指（+4 半音）' },
  { stringId: 'A', semitone: 5, label: 'A 弦 D5（3 指）', hint: '纯四度位置（+5 半音）' },
  { stringId: 'D', semitone: 2, label: 'D 弦 E4（1 指）', hint: '空弦上方全音（+2 半音）' },
  { stringId: 'D', semitone: 4, label: 'D 弦 F#4（高 2 指）', hint: 'D 大调核心三音（+4 半音）' },
  { stringId: 'D', semitone: 5, label: 'D 弦 G4（3 指）', hint: '与 G 空弦八度共鸣（+5 半音）' },
];

const BOW_AUDIO_POOL = [
  { id: 'detache', name: '分弓（Détaché）', art: 'detache' as const, dur: 0.45 },
  { id: 'legato', name: '连弓（Legato）', art: 'legato' as const, dur: 0.75 },
  { id: 'staccato', name: '顿弓（Martelé）', art: 'staccato' as const, dur: 0.35 },
  { id: 'spiccato', name: '跳弓（Spiccato）', art: 'spiccato' as const, dur: 0.24 },
  { id: 'pizzicato', name: '拨弦（Pizzicato）', art: 'pizzicato' as const, dur: 0.5 },
];

export const PracticePage: React.FC<PracticePageProps> = ({ practiceScores, onRecordScore }) => {
  const [activeDrill, setActiveDrill] = useState<DrillId | null>(null);
  const [step, setStep] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [msg, setMsg] = useState<string>('');
  const [seed, setSeed] = useState(0);

  // Scale sequence drill state
  const [scaleIdx, setScaleIdx] = useState(0);

  // Rhythm drill state
  const [rhythmTimes, setRhythmTimes] = useState<number[]>([]);
  const [rhythmAnchor, setRhythmAnchor] = useState<number>(0);

  // Intonation slider tuning challenge
  const [detuneOffset, setDetuneOffset] = useState<number>(28);
  const [userAdjust, setUserAdjust] = useState<number>(0);

  const totalSteps = 5;

  const questionIndex = useMemo(() => {
    return (seed * 7 + step * 3) % 100;
  }, [seed, step]);

  const startDrill = (id: DrillId) => {
    void violinEngine.unlock();
    setActiveDrill(id);
    setStep(0);
    setCorrectCount(0);
    setFinished(false);
    setMsg('');
    setSeed((s) => s + 1);
    setScaleIdx(0);
    setRhythmTimes([]);
    setRhythmAnchor(0);
    setDetuneOffset(Math.random() > 0.5 ? 32 : -29);
    setUserAdjust(0);
  };

  const advanceStep = (wasCorrect: boolean, feedback: string) => {
    const nextCorrect = correctCount + (wasCorrect ? 1 : 0);
    setCorrectCount(nextCorrect);
    setMsg(feedback);

    if (step + 1 >= totalSteps) {
      const accuracy = Math.round((nextCorrect / totalSteps) * 100);
      setFinished(true);
      if (activeDrill) onRecordScore(activeDrill, accuracy);
    } else {
      window.setTimeout(() => {
        setStep((s) => s + 1);
        setMsg('');
        setDetuneOffset(Math.random() > 0.5 ? 24 + Math.floor(Math.random() * 18) : -(24 + Math.floor(Math.random() * 18)));
        setUserAdjust(0);
      }, 750);
    }
  };

  // List View
  if (!activeDrill) {
    return (
      <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="wood-banner">
          <span className="tag tag-dark">实操检验系统</span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginTop: 6 }}>
            八大互动练习实验室
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
            结合指板落位、五线谱识读、听觉盲辨、节奏敲击与音准微调，全面巩固小提琴基本功。
          </p>
        </div>

        <div className="grid-responsive-2">
          {DRILLS.map((d) => {
            const rec = practiceScores[d.id];
            return (
              <div
                key={d.id}
                className="surface"
                style={{ padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span className="tag tag-gold">
                      {d.num} · {d.difficulty}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{d.interactionType}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem' }}>{d.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.55 }}>
                    {d.description}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.76rem', color: rec ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 600 }}>
                    {rec ? `最佳正确率 ${rec.bestAccuracy}%（已练 ${rec.attempts} 次）` : '尚未开始'}
                  </div>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => startDrill(d.id)}>
                    <Play size={14} />
                    开始练习
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const meta = DRILLS.find((d) => d.id === activeDrill)!;
  const accuracyPct = Math.round((correctCount / totalSteps) * 100);

  // Result Summary Screen
  if (finished) {
    return (
      <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="wood-banner" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <Award size={44} color="#E2C27E" style={{ margin: '0 auto 8px' }} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>{meta.title} · 练习完成</h2>
          <div style={{ fontSize: '2.6rem', fontWeight: 800, color: '#E5B457', margin: '10px 0' }}>
            {accuracyPct}%
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-on-dark-muted)' }}>
            本轮表现：{correctCount}/{totalSteps} 达标 · 成绩已自动保存至学习档案
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
            <button type="button" className="btn btn-primary" onClick={() => startDrill(activeDrill)}>
              <RotateCcw size={16} />
              再次练习
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ color: '#FAF6EE', borderColor: 'rgba(255,255,255,0.3)', background: 'transparent' }}
              onClick={() => setActiveDrill(null)}
            >
              返回练习列表
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Drill Renderers
  const currentStringTarget = VIOLIN_STRINGS[questionIndex % 4];
  const currentStaffTarget = STAFF_POOL[questionIndex % STAFF_POOL.length];
  const currentFingerTarget = FINGERING_POOL[questionIndex % FINGERING_POOL.length];
  const currentBowTarget = BOW_AUDIO_POOL[questionIndex % BOW_AUDIO_POOL.length];
  const scaleSeq = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'];

  const staffSingleNote: ScoreNote[] = [
    {
      id: 'q-note',
      note: currentStaffTarget.note,
      vexKey: currentStaffTarget.vexKey,
      duration: 'w',
      beats: 4,
      measure: 1,
    },
  ];

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveDrill(null)}>
          ← 退出练习
        </button>
        <span className="tag tag-gold">
          {meta.num} · 进度 {Math.min(step + 1, totalSteps)}/{totalSteps}
        </span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${(step / totalSteps) * 100}%` }} />
      </div>

      <div className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}>{meta.title}</h3>

        {/* Drill 1: Four Strings Identification on Interactive String Board */}
        {activeDrill === 'drill-strings' && (
          <>
            <div className="surface-warm" style={{ padding: 14, textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>请在下方四根琴弦中点击：</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--bg-varnish)', marginTop: 4 }}>
                {currentStringTarget.openNote}（{currentStringTarget.frequency} Hz）
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {VIOLIN_STRINGS.map((str, i) => (
                <button
                  key={str.id}
                  type="button"
                  onClick={() => {
                    violinEngine.playNote(str.frequency, 0.7);
                    const ok = str.id === currentStringTarget.id;
                    advanceStep(
                      ok,
                      ok ? `准确！这是第 ${4 - i} 弦（${str.openNote}）` : `点到了 ${str.openNote}，目标是 ${currentStringTarget.openNote}`
                    );
                  }}
                  style={{
                    height: 48,
                    borderRadius: 'var(--radius-sm)',
                    background: '#1E1510',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                    color: '#FAF6EE',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>第 {4 - i} 弦（从左数第 {i + 1} 根）</span>
                  <div
                    style={{
                      position: 'absolute',
                      left: 140,
                      right: 60,
                      height: str.thicknessPx + 1,
                      background: str.color,
                    }}
                  />
                  <span style={{ fontSize: '0.76rem', color: 'var(--gold-light)' }}>点按弹响</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Drill 2: Open String Ear Recognition */}
        {activeDrill === 'drill-open-ear' && (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => violinEngine.playNote(currentStringTarget.frequency, 1.1)}
            >
              <Volume2 size={18} />
              播放待辨认空弦音
            </button>
            <div className="grid-2">
              {VIOLIN_STRINGS.map((str) => (
                <button
                  key={str.id}
                  type="button"
                  className="btn btn-outline"
                  style={{ minHeight: 54 }}
                  onClick={() => {
                    const ok = str.id === currentStringTarget.id;
                    advanceStep(ok, ok ? `正确！是 ${str.openNote} 空弦` : `正确答案是 ${currentStringTarget.openNote}`);
                  }}
                >
                  {str.id} 弦（{str.openNote}）
                </button>
              ))}
            </div>
          </>
        )}

        {/* Drill 3: VexFlow Staff Note Reading */}
        {activeDrill === 'drill-staff-read' && (
          <>
            <VexScore
              notes={staffSingleNote}
              keySignature="D"
              timeSignature="4/4"
              showBowing={false}
              showFingering={false}
              showStringHint={false}
            />
            <div className="grid-2">
              {STAFF_POOL.slice(0, 8).map((item) => (
                <button
                  key={item.note}
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    violinEngine.playNote(item.note, 0.65);
                    const ok = item.note === currentStaffTarget.note;
                    advanceStep(
                      ok,
                      ok
                        ? `识谱准确！${item.note}（${item.stringId}弦 ${item.finger === 0 ? '空弦' : `${item.finger}指`}）`
                        : `该音是 ${currentStaffTarget.note}（${currentStaffTarget.stringId}弦 ${currentStaffTarget.finger}指）`
                    );
                  }}
                >
                  {item.note}（{item.stringId}弦{item.finger === 0 ? '空弦' : `${item.finger}指`}）
                </button>
              ))}
            </div>
          </>
        )}

        {/* Drill 4: Fretless 1st Position Finger Placement */}
        {activeDrill === 'drill-fingering' && (
          <>
            <div className="surface-warm" style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--bg-varnish)' }}>
                请按出：{currentFingerTarget.label}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                提示：{currentFingerTarget.hint}
              </div>
            </div>
            <div style={{ background: '#1A130F', borderRadius: 'var(--radius-md)', padding: '24px 12px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                {getStringNotes(currentFingerTarget.stringId, 7).map((note) => (
                  <button
                    key={note.semitoneOffset}
                    type="button"
                    onClick={() => {
                      violinEngine.playNote(note.frequency, 0.7);
                      const ok = note.semitoneOffset === currentFingerTarget.semitone;
                      advanceStep(
                        ok,
                        ok
                          ? `落指精准！${currentFingerTarget.label}`
                          : `按到了 ${note.noteName}（+${note.semitoneOffset}半音），目标在 +${currentFingerTarget.semitone}半音`
                      );
                    }}
                    style={{
                      flex: 1,
                      minHeight: 54,
                      borderRadius: 10,
                      background: note.semitoneOffset === 0 ? '#3A281E' : '#2C211B',
                      border: '1px solid rgba(198,156,83,0.4)',
                      color: '#FAF6EE',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span>{note.semitoneOffset === 0 ? '空弦' : `+${note.semitoneOffset}`}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Drill 5: Interactive Scale Sequence Playing */}
        {activeDrill === 'drill-scales' && (
          <>
            <div className="surface-warm" style={{ padding: 12 }}>
              <strong>D 大调音阶逐音演奏：</strong>请按顺序依次点奏 D4 → E4 → F#4 → G4 → A4 → B4 → C#5 → D5
              <div style={{ marginTop: 6, fontSize: '0.84rem', color: 'var(--gold-deep)', fontWeight: 700 }}>
                当前请按：{scaleSeq[scaleIdx]}（进度 {scaleIdx}/{scaleSeq.length}）
              </div>
            </div>
            <div className="grid-2">
              {scaleSeq.map((n, i) => (
                <button
                  key={n}
                  type="button"
                  className={`btn ${i < scaleIdx ? 'btn-ghost' : 'btn-outline'}`}
                  onClick={() => {
                    violinEngine.playNote(n, 0.55);
                    if (i === scaleIdx) {
                      if (scaleIdx + 1 >= scaleSeq.length) {
                        setCorrectCount(totalSteps);
                        setFinished(true);
                        onRecordScore('drill-scales', 100);
                      } else {
                        setScaleIdx(scaleIdx + 1);
                        setMsg(`很好！继续下一个音 ${scaleSeq[scaleIdx + 1]}`);
                      }
                    } else {
                      setMsg(`顺序不对，当前应按 ${scaleSeq[scaleIdx]}`);
                    }
                  }}
                >
                  {i < scaleIdx && <CheckCircle2 size={15} />}
                  {n}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Drill 6: Bowing Audio Discrimination */}
        {activeDrill === 'drill-bowing' && (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const notes = ['A4', 'B4', 'C#5', 'D5'];
                notes.forEach((n, idx) => {
                  window.setTimeout(() => {
                    violinEngine.playNote(n, currentBowTarget.dur, {
                      articulation: currentBowTarget.art,
                    });
                  }, idx * (currentBowTarget.dur * 1000 + 80));
                });
              }}
            >
              <Volume2 size={18} />
              播放弓法示范音频
            </button>
            <div className="grid-2">
              {BOW_AUDIO_POOL.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const ok = b.id === currentBowTarget.id;
                    advanceStep(ok, ok ? `辨识正确：${b.name}` : `这段示范是：${currentBowTarget.name}`);
                  }}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Drill 7: Rhythm Tap Evaluation */}
        {activeDrill === 'drill-rhythm' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              保持 80 BPM（每拍 750ms）稳定速度，连续点击下方节拍按钮 6 次。系统将计算你的节拍均匀度。
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: 180, minHeight: 72, fontSize: '1.05rem' }}
              onPointerDown={() => {
                const now = performance.now();
                violinEngine.playNote('A4', 0.14, { articulation: 'pizzicato' });
                if (rhythmTimes.length === 0) {
                  setRhythmAnchor(now);
                  setRhythmTimes([0]);
                  setMsg('第 1 拍已记录，继续稳定敲击 5 拍…');
                } else {
                  const next = [...rhythmTimes, now - rhythmAnchor];
                  setRhythmTimes(next);
                  if (next.length >= 6) {
                    // Measure interval consistency around 750ms or self-consistent pulse
                    const diffs: number[] = [];
                    for (let i = 1; i < next.length; i++) diffs.push(next[i] - next[i - 1]);
                    const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
                    const avgDev = diffs.reduce((a, d) => a + Math.abs(d - mean), 0) / diffs.length;
                    const acc = Math.max(40, Math.min(100, Math.round(100 - avgDev * 0.45)));
                    setCorrectCount(Math.round((acc / 100) * totalSteps));
                    setFinished(true);
                    onRecordScore('drill-rhythm', acc);
                  } else {
                    setMsg(`已敲击 ${next.length}/6 拍`);
                  }
                }
              }}
            >
              点击打拍（{rhythmTimes.length}/6）
            </button>
          </div>
        )}

        {/* Drill 8: Continuous Intonation Micro-Tuning Challenge */}
        {activeDrill === 'drill-intonation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              先听标准 A4（440Hz），再听偏移音。拖动下方滑块微调音高，直到两音听起来完全和谐不打拍（±6 音分以内）！
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                style={{ flex: 1 }}
                onClick={() => violinEngine.playNote(440, 1.0)}
              >
                <Volume2 size={15} /> 听标准音 A4
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                style={{ flex: 1 }}
                onClick={() => {
                  const netCents = detuneOffset + userAdjust;
                  const freq = 440 * Math.pow(2, netCents / 1200);
                  violinEngine.playNote(freq, 1.0);
                }}
              >
                <Volume2 size={15} /> 听我调节后的音
              </button>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                <span>← 调低音高</span>
                <span>微调滑块</span>
                <span>调高音高 →</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={userAdjust}
                onChange={(e) => setUserAdjust(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const remaining = detuneOffset + userAdjust;
                const ok = Math.abs(remaining) <= 6;
                advanceStep(
                  ok,
                  ok
                    ? `调准了！剩余偏差仅 ${remaining > 0 ? `+${remaining}` : remaining} 音分`
                    : `当前仍偏${remaining > 0 ? '高' : '低'} ${Math.abs(remaining)} 音分，下次可更细腻比对`
                );
              }}
            >
              提交我的音准校准
            </button>
          </div>
        )}

        {msg && <div className="callout">{msg}</div>}
      </div>
    </div>
  );
};
