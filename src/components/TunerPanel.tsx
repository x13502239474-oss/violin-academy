import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { VIOLIN_STRINGS } from '../data/violinMusic';
import type { StringId } from '../types';
import {
  MicrophonePitchTracker,
  analyzeViolinPitch,
  type PitchResult,
} from '../audio/pitchDetector';
import { violinEngine } from '../audio/violinEngine';

interface TunerPanelProps {
  a4Reference: number;
  onTunerStarted?: () => void;
}

export const TunerPanel: React.FC<TunerPanelProps> = ({ a4Reference, onTunerStarted }) => {
  const [listening, setListening] = useState(false);
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [manualString, setManualString] = useState<StringId>('A');
  const [pitch, setPitch] = useState<PitchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingRef, setPlayingRef] = useState<StringId | 'A4' | null>(null);

  const trackerRef = useRef<MicrophonePitchTracker | null>(null);
  const modeRef = useRef(mode);
  const manualRef = useRef(manualString);
  const a4Ref = useRef(a4Reference);

  modeRef.current = mode;
  manualRef.current = manualString;
  a4Ref.current = a4Reference;

  useEffect(() => {
    return () => {
      trackerRef.current?.stop();
    };
  }, []);

  const toggleListening = async () => {
    if (listening) {
      trackerRef.current?.stop();
      setListening(false);
      setPitch(null);
      return;
    }

    setErrorMsg(null);
    const tracker = new MicrophonePitchTracker();
    trackerRef.current = tracker;
    const res = await tracker.start((reading) => {
      if (!reading) {
        setPitch(null);
        return;
      }
      const analyzed = analyzeViolinPitch(reading.frequency, reading.clarity, reading.rms, {
        targetString: modeRef.current === 'manual' ? manualRef.current : null,
        a4Reference: a4Ref.current,
      });
      setPitch(analyzed);
    });

    if (!res.ok) {
      setErrorMsg(res.message);
      setListening(false);
    } else {
      setListening(true);
      onTunerStarted?.();
    }
  };

  const playRefTone = (id: StringId | 'A4', freq: number) => {
    void violinEngine.unlock();
    setPlayingRef(id);
    violinEngine.playReferenceTone(freq * (a4Reference / 440), 2.5);
    window.setTimeout(() => {
      setPlayingRef((cur) => (cur === id ? null : cur));
    }, 2500);
  };

  const cents = pitch ? pitch.cents : 0;
  const isInTune = pitch !== null && Math.abs(cents) <= 5;
  const isSharp = pitch !== null && cents > 5;
  const isFlat = pitch !== null && cents < -5;

  // Needle angle: -50 cents -> -65 deg, +50 cents -> +65 deg
  const needleAngle = (cents / 50) * 65;

  const activeTargetString =
    mode === 'manual'
      ? VIOLIN_STRINGS.find((s) => s.id === manualString)!
      : VIOLIN_STRINGS.find((s) => s.id === (pitch?.closestString ?? 'A'))!;

  const statusText = !listening
    ? '点击下方“开启麦克风调音”，拉响空弦即可实时测音'
    : !pitch
    ? '正在聆听琴声… 请稳定拉响一根空弦（保持 1–2 秒）'
    : isInTune
    ? '音准准确！当前琴弦已调至标准音高'
    : isFlat
    ? `偏低 ${Math.abs(cents)} 音分 — 请顺时针微调拧紧（升高音高）`
    : `偏高 +${cents} 音分 — 请逆时针微调放松（降低音高）`;

  const statusColor = !pitch
    ? 'var(--text-muted)'
    : isInTune
    ? 'var(--color-success)'
    : isSharp
    ? 'var(--color-danger)'
    : 'var(--color-warning)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Mode Switcher */}
      <div className="segmented">
        <button
          type="button"
          className={`segmented-btn ${mode === 'auto' ? 'active' : ''}`}
          onClick={() => setMode('auto')}
        >
          自动识别琴弦
        </button>
        <button
          type="button"
          className={`segmented-btn ${mode === 'manual' ? 'active' : ''}`}
          onClick={() => setMode('manual')}
        >
          手动逐弦精调
        </button>
      </div>

      {/* Main Analog Gauge Card */}
      <div
        className="wood-banner"
        style={{
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-on-dark-muted)' }}>
          <span>YIN 4096 抗泛音算法</span>
          <span>基准 A4 = {a4Reference} Hz</span>
        </div>

        {/* Semicircle Pointer Gauge SVG */}
        <svg viewBox="0 0 300 164" style={{ width: '100%', maxWidth: 320, overflow: 'visible' }}>
          {/* Gauge arc */}
          <path
            d="M 32,146 A 118,118 0 0,1 268,146"
            fill="none"
            stroke="rgba(250,246,238,0.16)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Green In-Tune Center Zone */}
          <path
            d="M 136,29 A 118,118 0 0,1 164,29"
            fill="none"
            stroke="#3CA66F"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Tick Marks */}
          {[-50, -25, 0, 25, 50].map((val) => {
            const rad = (((val / 50) * 65 - 90) * Math.PI) / 180;
            const x1 = 150 + Math.cos(rad) * 102;
            const y1 = 146 + Math.sin(rad) * 102;
            const x2 = 150 + Math.cos(rad) * 124;
            const y2 = 146 + Math.sin(rad) * 124;
            const tx = 150 + Math.cos(rad) * 86;
            const ty = 146 + Math.sin(rad) * 86;
            return (
              <g key={val}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={val === 0 ? '#5BD496' : 'rgba(250,246,238,0.45)'}
                  strokeWidth={val === 0 ? 3 : 1.5}
                />
                <text
                  x={tx}
                  y={ty + 4}
                  textAnchor="middle"
                  fill="rgba(250,246,238,0.62)"
                  fontSize="10"
                >
                  {val > 0 ? `+${val}` : val}
                </text>
              </g>
            );
          })}

          <text x="38" y="160" fill="#E3B35A" fontSize="11" fontWeight="600">
            偏低 ♭
          </text>
          <text x="230" y="160" fill="#E6776B" fontSize="11" fontWeight="600">
            偏高 ♯
          </text>

          {/* Animated Pointer Needle */}
          <g
            style={{
              transformOrigin: '150px 146px',
              transform: `rotate(${pitch ? needleAngle : 0}deg)`,
              transition: 'transform 0.14s ease-out',
            }}
          >
            <line
              x1="150"
              y1="146"
              x2="150"
              y2="36"
              stroke={isInTune ? '#5BD496' : pitch ? '#E7C27B' : 'rgba(250,246,238,0.3)'}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="150" cy="146" r="9" fill="#C69C53" stroke="#FAF6EE" strokeWidth="2" />
          </g>
        </svg>

        {/* Detected Pitch Readout */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: '2.5rem',
              fontFamily: 'var(--font-serif)',
              fontWeight: 700,
              lineHeight: 1.05,
              color: isInTune ? '#6CE0A3' : '#FAF6EE',
            }}
          >
            {pitch ? pitch.targetNoteName : activeTargetString.openNote}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--gold-light)', marginTop: 4 }}>
            {pitch ? `识别音高：${pitch.noteName}（${pitch.closestString} 弦）` : `目标弦：${activeTargetString.name}`}
          </div>
        </div>

        {/* Metrics Row */}
        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            background: 'rgba(0,0,0,0.28)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 8px',
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-on-dark-muted)' }}>实际频率</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem' }}>
              {pitch ? `${pitch.frequency.toFixed(1)} Hz` : '--.- Hz'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-on-dark-muted)' }}>目标频率</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--gold-light)' }}>
              {pitch
                ? `${pitch.targetFrequency.toFixed(2)} Hz`
                : `${(activeTargetString.frequency * (a4Reference / 440)).toFixed(2)} Hz`}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-on-dark-muted)' }}>音分偏差</div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '0.95rem',
                color: isInTune ? '#6CE0A3' : isSharp ? '#F0887C' : isFlat ? '#F2C06B' : '#FAF6EE',
              }}
            >
              {pitch ? `${cents > 0 ? `+${cents}` : cents} ¢` : '-- ¢'}
            </div>
          </div>
        </div>

        {/* Status Message */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.84rem',
            fontWeight: 600,
            color: isInTune ? '#6CE0A3' : '#FAF6EE',
            textAlign: 'center',
          }}
        >
          {isInTune && <CheckCircle2 size={16} />}
          <span>{statusText}</span>
        </div>

        {/* Primary Mic Toggle CTA */}
        <button
          type="button"
          onClick={toggleListening}
          className={`btn ${listening ? 'btn-outline' : 'btn-primary'}`}
          style={{
            width: '100%',
            maxWidth: 280,
            background: listening ? 'rgba(255,255,255,0.12)' : undefined,
            color: listening ? '#FAF6EE' : undefined,
            borderColor: listening ? 'rgba(255,255,255,0.3)' : undefined,
          }}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
          {listening ? '停止麦克风收音' : '开启麦克风调音'}
        </button>
      </div>

      {/* Permission Error Callout */}
      {errorMsg && (
        <div className="callout callout-warn" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--color-warning)' }} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>麦克风权限说明</div>
            <div>{errorMsg}</div>
            <div style={{ marginTop: 6, fontSize: '0.78rem', opacity: 0.9 }}>
              iOS Safari：点击地址栏左侧“大小”图标 → 网站设置 → 麦克风 → 允许。
              <br />
              Android Chrome：点击地址栏左侧锁形/设置图标 → 权限 → 开启麦克风。
            </div>
          </div>
        </div>
      )}

      {/* 4 Strings Selection & Reference Tone Grid */}
      <div className="surface" style={{ padding: 14 }}>
        <div className="section-header" style={{ marginBottom: 10 }}>
          <span className="section-title" style={{ fontSize: '0.98rem' }}>
            四根标准琴弦与参考音播放
          </span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => playRefTone('A4', 440)}
          >
            <Volume2 size={14} />
            {playingRef === 'A4' ? '播放中…' : `标准音 A4 (${a4Reference}Hz)`}
          </button>
        </div>

        <div className="grid-2">
          {VIOLIN_STRINGS.map((str) => {
            const selected =
              (mode === 'manual' && manualString === str.id) ||
              (mode === 'auto' && pitch?.closestString === str.id);
            const scaledFreq = Number((str.frequency * (a4Reference / 440)).toFixed(2));
            return (
              <div
                key={str.id}
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: `1.5px solid ${selected ? str.color : 'var(--border-subtle)'}`,
                  background: selected ? 'var(--bg-surface-warm)' : 'var(--bg-surface)',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('manual');
                      setManualString(str.id);
                    }}
                    style={{ textAlign: 'left', flex: 1 }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', color: str.color }}>
                      {str.openNote}（{str.id} 弦）
                    </div>
                    <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      目标 {scaledFreq} Hz
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${playingRef === str.id ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => playRefTone(str.id, str.frequency)}
                    aria-label={`播放 ${str.openNote} 参考音`}
                  >
                    <Volume2 size={14} />
                    试听
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 12, fontSize: '0.78rem', color: statusColor === 'var(--text-muted)' ? 'var(--text-secondary)' : 'var(--text-secondary)', lineHeight: 1.55 }}>
          <strong>调音顺序建议：</strong>先调准 <strong>A4（440Hz）</strong> → 再依次调 <strong>D4</strong> → <strong>G3</strong> → 最后轻缓调最细的 <strong>E5</strong>。偏差在半音以内请优先使用拉弦板上的微调器。
        </div>
      </div>
    </div>
  );
};
