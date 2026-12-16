import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Minus, Plus, Hand } from 'lucide-react';
import { metronomeEngine } from '../audio/metronomeEngine';

const METERS: { label: '2/4' | '3/4' | '4/4'; beats: number; desc: string }[] = [
  { label: '2/4', beats: 2, desc: '强 - 弱' },
  { label: '3/4', beats: 3, desc: '强 - 弱 - 弱' },
  { label: '4/4', beats: 4, desc: '强 - 弱 - 次强 - 弱' },
];

const PRESET_BPMS = [
  { bpm: 60, name: '慢板长弓', it: 'Adagio' },
  { bpm: 76, name: '行板入门', it: 'Andante' },
  { bpm: 96, name: '中板曲目', it: 'Moderato' },
  { bpm: 120, name: '快板练习', it: 'Allegro' },
];

function getTempoName(bpm: number): string {
  if (bpm < 60) return 'Largo 广板';
  if (bpm < 72) return 'Adagio 柔板';
  if (bpm < 92) return 'Andante 行板';
  if (bpm < 112) return 'Moderato 中板';
  if (bpm < 136) return 'Allegro 快板';
  return 'Presto 急板';
}

export const MetronomePanel: React.FC = () => {
  const [bpm, setBpm] = useState(76);
  const [meter, setMeter] = useState<'2/4' | '3/4' | '4/4'>('4/4');
  const [running, setRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [measureCount, setMeasureCount] = useState(1);
  const [swingRight, setSwingRight] = useState(false);

  const tapTimesRef = useRef<number[]>([]);
  const beatsPerMeasure = meter === '2/4' ? 2 : meter === '3/4' ? 3 : 4;

  useEffect(() => {
    metronomeEngine.configure({ bpm, beatsPerMeasure });
  }, [bpm, beatsPerMeasure]);

  useEffect(() => {
    return () => {
      metronomeEngine.stop();
    };
  }, []);

  const toggleMetronome = () => {
    if (running) {
      metronomeEngine.stop();
      setRunning(false);
      setActiveBeat(-1);
    } else {
      metronomeEngine.configure({ bpm, beatsPerMeasure });
      setRunning(true);
      metronomeEngine.start((beatIdx, measure) => {
        setActiveBeat(beatIdx);
        setMeasureCount(measure);
        setSwingRight((s) => !s);
      });
    }
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const list = tapTimesRef.current.filter((t) => now - t < 2500);
    list.push(now);
    tapTimesRef.current = list;
    if (list.length >= 2) {
      let sumDiff = 0;
      for (let i = 1; i < list.length; i++) sumDiff += list[i] - list[i - 1];
      const avgMs = sumDiff / (list.length - 1);
      const nextBpm = Math.round(60000 / avgMs);
      if (nextBpm >= 40 && nextBpm <= 208) {
        setBpm(nextBpm);
      }
    }
  };

  const adjustBpm = (delta: number) => {
    setBpm((prev) => Math.max(40, Math.min(208, prev + delta)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Classic Wooden Metronome Visual Stage */}
      <div
        className="wood-banner"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-on-dark-muted)' }}>
          <span>Web Audio 零漂移精准调度</span>
          <span>循环小节：第 {measureCount} 小节</span>
        </div>

        {/* Visual Beat Dots */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 4 }}>
          {Array.from({ length: beatsPerMeasure }).map((_, idx) => {
            const isCurrent = running && activeBeat === idx;
            const isDownbeat = idx === 0;
            return (
              <div
                key={idx}
                style={{
                  width: isDownbeat ? 42 : 34,
                  height: isDownbeat ? 42 : 34,
                  borderRadius: '50%',
                  background: isCurrent
                    ? isDownbeat
                      ? '#E5B457'
                      : '#FAF6EE'
                    : 'rgba(250, 246, 238, 0.12)',
                  border: `2px solid ${isDownbeat ? '#C69C53' : 'rgba(250, 246, 238, 0.3)'}`,
                  color: isCurrent ? '#1A120D' : '#FAF6EE',
                  fontWeight: 800,
                  fontSize: isDownbeat ? '1rem' : '0.86rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: isCurrent ? 'scale(1.16)' : 'scale(1)',
                  transition: 'transform 0.08s ease-out, background 0.08s',
                  boxShadow: isCurrent ? '0 0 18px rgba(229, 180, 87, 0.7)' : 'none',
                }}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>

        {/* Pendulum Graphic */}
        <div style={{ position: 'relative', width: 140, height: 68, overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 0,
              width: 3,
              height: 62,
              background: 'linear-gradient(180deg, #E2C27E, #966F2D)',
              transformOrigin: 'bottom center',
              transform: `translateX(-50%) rotate(${!running ? 0 : swingRight ? 26 : -26}deg)`,
              transition: `transform ${Math.max(0.14, 48 / bpm)}s ease-in-out`,
              borderRadius: 2,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: -6,
                width: 15,
                height: 12,
                background: '#E5B457',
                borderRadius: 3,
              }}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -6,
              transform: 'translateX(-50%)',
              width: 14,
              height: 14,
              borderRadius: '50%',
              background: '#C69C53',
            }}
          />
        </div>

        {/* BPM Big Readout */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)', lineHeight: 1 }}>
            {bpm}
            <span style={{ fontSize: '0.95rem', fontWeight: 500, marginLeft: 6, color: 'var(--gold-light)' }}>
              BPM
            </span>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--gold-light)', marginTop: 4 }}>
            {getTempoName(bpm)} · {meter} 拍
          </div>
        </div>

        {/* Play / Pause & Tap Tempo */}
        <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 320 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={toggleMetronome}
            style={{ flex: 2 }}
          >
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? '暂停节拍器' : '开始节拍器'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleTapTempo}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.08)',
              color: '#FAF6EE',
              borderColor: 'rgba(255,255,255,0.24)',
            }}
          >
            <Hand size={16} />
            测速
          </button>
        </div>
      </div>

      {/* Fine Controls & Meter */}
      <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* BPM Slider + Stepper */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>速度微调（40–208 BPM）</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => adjustBpm(-5)}>
                -5
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => adjustBpm(-1)}>
                <Minus size={14} />
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => adjustBpm(1)}>
                <Plus size={14} />
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => adjustBpm(5)}>
                +5
              </button>
            </div>
          </div>
          <input
            type="range"
            min={40}
            max={208}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
        </div>

        {/* Meter Selection */}
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 8 }}>拍号选择（第一拍强拍提示）</div>
          <div className="grid-3">
            {METERS.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setMeter(m.label)}
                style={{
                  padding: '10px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1.5px solid ${meter === m.label ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                  background: meter === m.label ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                  color: meter === m.label ? 'var(--gold-light)' : 'var(--text-primary)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>{m.label}</div>
                <div style={{ fontSize: '0.7rem', opacity: 0.78 }}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Practice Presets */}
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 8 }}>小提琴常用练习速度</div>
          <div className="grid-2">
            {PRESET_BPMS.map((p) => (
              <button
                key={p.bpm}
                type="button"
                onClick={() => setBpm(p.bpm)}
                className="clean-list-row surface-warm"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  border: bpm === p.bpm ? '1.5px solid var(--gold-primary)' : '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.it}</div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--gold-deep)' }}>
                  {p.bpm}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
