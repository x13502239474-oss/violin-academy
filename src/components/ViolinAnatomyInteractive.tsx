import React, { useState } from 'react';
import { Volume2, CheckCircle2 } from 'lucide-react';
import { VIOLIN_ANATOMY_PARTS, BOW_ANATOMY_PARTS } from '../data/fundamentals';
import { violinEngine } from '../audio/violinEngine';
import { RichText } from './RichText';

export const ViolinAnatomyDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('bridge');
  const [explored, setExplored] = useState<Set<string>>(() => new Set(['bridge']));

  const selected =
    VIOLIN_ANATOMY_PARTS.find((p) => p.id === selectedId) ?? VIOLIN_ANATOMY_PARTS[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setExplored((prev) => new Set(prev).add(id));
  };

  return (
    <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>
          <strong style={{ fontSize: '0.96rem' }}>交互式小提琴 16 部件结构图</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            点击图上圆点或下方名称按钮，查看每个部件的功能与保养要点
          </div>
        </div>
        <span className="tag tag-gold">已探索 {explored.size}/16</span>
      </div>

      <div className="grid-responsive-2" style={{ alignItems: 'start' }}>
        {/* SVG Violin Diagram */}
        <div
          style={{
            background: 'radial-gradient(circle at 50% 45%, #342117 0%, #19100B 100%)',
            borderRadius: 'var(--radius-md)',
            padding: 12,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <svg viewBox="0 0 320 560" style={{ width: '100%', maxWidth: 280, height: 'auto' }}>
            <defs>
              <linearGradient id="vWood" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#BD682B" />
                <stop offset="50%" stopColor="#853D18" />
                <stop offset="100%" stopColor="#4B1E0B" />
              </linearGradient>
            </defs>

            {/* Shoulder rest outline behind lower back */}
            <path
              d="M 88,505 Q 160,545 232,505"
              fill="none"
              stroke="#5A4B42"
              strokeWidth="14"
              strokeLinecap="round"
              opacity="0.7"
            />

            {/* Violin Body */}
            <path
              d="M 160,264 C 218,264 252,296 240,334 C 232,356 210,366 214,386 C 218,406 264,418 268,462 C 272,512 224,536 160,536 C 96,536 48,512 52,462 C 56,418 102,406 106,386 C 110,366 88,356 80,334 C 68,296 102,264 160,264 Z"
              fill="url(#vWood)"
              stroke="#D8A75A"
              strokeWidth="3"
            />

            {/* Soundpost dashed internal indicator */}
            <circle
              cx="194"
              cy="396"
              r="11"
              fill="rgba(255,230,170,0.22)"
              stroke="#F2D08B"
              strokeDasharray="3 2"
              strokeWidth="1.5"
            />

            {/* F-holes */}
            <path d="M 114,362 C 102,384 118,404 104,424" fill="none" stroke="#180F0A" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 206,362 C 218,384 202,404 216,424" fill="none" stroke="#180F0A" strokeWidth="5.5" strokeLinecap="round" />

            {/* Scroll, Pegbox, Pegs, Neck */}
            <circle cx="160" cy="34" r="16" fill="#7C3917" stroke="#D1A155" strokeWidth="2" />
            <rect x="148" y="48" width="24" height="58" rx="6" fill="#4E220D" stroke="#9C5B2C" strokeWidth="1.5" />
            {/* Pegs */}
            <line x1="114" y1="64" x2="148" y2="68" stroke="#1C1410" strokeWidth="7" strokeLinecap="round" />
            <line x1="118" y1="88" x2="148" y2="90" stroke="#1C1410" strokeWidth="7" strokeLinecap="round" />
            <line x1="172" y1="68" x2="206" y2="64" stroke="#1C1410" strokeWidth="7" strokeLinecap="round" />
            <line x1="172" y1="90" x2="202" y2="88" stroke="#1C1410" strokeWidth="7" strokeLinecap="round" />
            {/* Maple Neck */}
            <rect x="147" y="106" width="26" height="162" fill="#D5A66E" />
            {/* Ebony Fingerboard */}
            <polygon points="148,108 172,108 182,340 138,340" fill="#181310" stroke="#3F332B" strokeWidth="1.5" />

            {/* Maple Bridge */}
            <rect x="132" y="378" width="56" height="11" rx="3" fill="#EBD6B1" stroke="#8C6838" strokeWidth="1.2" />

            {/* Tailpiece & Fine Tuners */}
            <polygon points="144,432 176,432 169,516 151,516" fill="#181310" stroke="#3F332B" strokeWidth="1.2" />
            {[150, 157, 163, 170].map((cx) => (
              <circle key={cx} cx={cx} cy={438} r="3" fill="#D4AF5A" />
            ))}

            {/* Chinrest */}
            <ellipse cx="110" cy="498" rx="38" ry="26" fill="#1D1511" stroke="#4D3C32" strokeWidth="2" />

            {/* 4 Strings */}
            {[151, 157, 163, 169].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1={108}
                x2={147 + idx * 8.5}
                y2={438}
                stroke="#F5E9D3"
                strokeWidth={1.7 - idx * 0.2}
                opacity="0.9"
              />
            ))}

            {/* Interactive Hotspots */}
            {VIOLIN_ANATOMY_PARTS.map((part) => {
              const isSelected = part.id === selected.id;
              const isSeen = explored.has(part.id);
              return (
                <g
                  key={part.id}
                  onClick={() => handleSelect(part.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={part.x}
                    cy={part.y}
                    r={isSelected ? 13 : 9}
                    fill={isSelected ? '#E5B457' : isSeen ? 'rgba(60, 166, 111, 0.85)' : 'rgba(26, 18, 13, 0.85)'}
                    stroke="#FFF9EE"
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <circle cx={part.x} cy={part.y} r={3} fill={isSelected ? '#1A120D' : '#FFF9EE'} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Part Detail + Quick Selector Chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            className="surface-warm"
            style={{
              padding: 14,
              borderColor: 'var(--gold-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.18rem', color: 'var(--bg-varnish)' }}>
                {selected.name}
              </h4>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{selected.enName}</span>
            </div>
            <div className="tag tag-gold" style={{ alignSelf: 'flex-start' }}>
              核心作用：{selected.role}
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
              <RichText text={selected.detail} />
            </p>
            <div className="callout" style={{ fontSize: '0.82rem' }}>
              <strong>初学者注意：</strong>
              <RichText text={selected.beginnerTip} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {VIOLIN_ANATOMY_PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(p.id)}
                style={{
                  minHeight: 32,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  background: p.id === selected.id ? 'var(--bg-ebony)' : 'var(--bg-parchment)',
                  color: p.id === selected.id ? 'var(--gold-light)' : 'var(--text-secondary)',
                  border: `1px solid ${p.id === selected.id ? 'var(--gold-primary)' : 'transparent'}`,
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BowAnatomyDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('frog');
  const selected = BOW_ANATOMY_PARTS.find((p) => p.id === selectedId) ?? BOW_ANATOMY_PARTS[0];

  return (
    <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <strong style={{ fontSize: '0.96rem' }}>交互式琴弓与发声结构图</strong>
        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          点击琴弓节点了解弓杆弧度、松紧标准、松香与粘滑发声原理
        </div>
      </div>

      <div
        className="scroll-x-contained"
        style={{
          background: 'linear-gradient(135deg, #271810 0%, #170F0A 100%)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 8px',
        }}
      >
        <svg viewBox="0 0 560 150" style={{ width: '100%', minWidth: 420, height: 'auto', display: 'block' }}>
          {/* Adjusting Screw */}
          <rect x="20" y="67" width="26" height="14" rx="4" fill="#D4AF5A" />
          {/* Bow Stick (graceful inward camber) */}
          <path
            d="M 46,72 Q 290,94 526,64 L 538,76 L 520,104"
            fill="none"
            stroke="#A55528"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Frog */}
          <rect x="66" y="74" width="54" height="32" rx="4" fill="#14100E" stroke="#C69C53" strokeWidth="1.5" />
          <circle cx="94" cy="90" r="5" fill="#F1E4C8" />
          {/* Bow Hair */}
          <line x1="120" y1="102" x2="520" y2="102" stroke="#FAF4E8" strokeWidth="6" />
          {/* Pencil gap indicator */}
          <line x1="210" y1="81" x2="210" y2="99" stroke="#E5B457" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="218" y="93" fill="#E5B457" fontSize="10">
            约 7-9mm（铅笔粗细）
          </text>

          {/* Rosin block hint */}
          <circle cx="416" cy="122" r="14" fill="#C97E2A" stroke="#F4D392" strokeWidth="1.5" opacity="0.88" />
          <text x="416" y="126" textAnchor="middle" fill="#1B120C" fontSize="9" fontWeight="700">
            松香
          </text>

          {/* Hotspots */}
          {BOW_ANATOMY_PARTS.map((part) => {
            const active = part.id === selected.id;
            return (
              <g key={part.id} onClick={() => setSelectedId(part.id)} style={{ cursor: 'pointer' }}>
                <circle
                  cx={part.x}
                  cy={part.y}
                  r={active ? 12 : 8}
                  fill={active ? '#E5B457' : 'rgba(26, 18, 13, 0.85)'}
                  stroke="#FAF6EE"
                  strokeWidth={2}
                />
                <circle cx={part.x} cy={part.y} r={3} fill={active ? '#1A120D' : '#FAF6EE'} />
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {BOW_ANATOMY_PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            style={{
              minHeight: 32,
              padding: '0 10px',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.76rem',
              fontWeight: 600,
              background: p.id === selected.id ? 'var(--bg-ebony)' : 'var(--bg-parchment)',
              color: p.id === selected.id ? 'var(--gold-light)' : 'var(--text-secondary)',
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="surface-warm" style={{ padding: 14, borderColor: 'var(--gold-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', color: 'var(--bg-varnish)' }}>
            {selected.name}
          </strong>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{selected.enName}</span>
        </div>
        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--gold-deep)', marginBottom: 6 }}>
          {selected.role}
        </div>
        <p style={{ fontSize: '0.86rem', lineHeight: 1.65, marginBottom: 8 }}>
          <RichText text={selected.detail} />
        </p>
        <div className="callout" style={{ fontSize: '0.8rem' }}>
          <strong>实践提示：</strong>
          <RichText text={selected.beginnerTip} />
        </div>
      </div>
    </div>
  );
};

export const AcousticsLab: React.FC = () => {
  const [speed, setSpeed] = useState(0.95);
  const [contact, setContact] = useState(0.5);
  const [weight, setWeight] = useState(0.7);

  const diagnoseTone = () => {
    if (contact > 0.72 && speed > 1.15) return '偏亮且略飘：靠近琴马时建议适当放慢弓速并稳定臂重。';
    if (contact < 0.28 && weight > 0.85) return '声音易压闷：靠近指板区域琴弦振幅大，需减轻弓压、加快弓速。';
    if (contact > 0.65) return '集中明亮（Sul Ponticello 倾向）：适合洪亮有力的强音乐句。';
    if (contact < 0.35) return '轻盈柔和（Sul Tasto 倾向）：带有长笛般空灵柔美质感，适合弱音。';
    return '黄金平衡区（中央通道）：共鸣饱满、泛音均衡，最适合零基础稳定发声。';
  };

  const audition = () => {
    void violinEngine.unlock();
    violinEngine.playNote('A4', 1.4, {
      articulation: 'legato',
      bowSpeed: speed,
      contactPoint: contact,
      gainScale: 0.6 + weight * 0.55,
    });
  };

  return (
    <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>
          <strong style={{ fontSize: '0.96rem' }}>发声三要素互动实验室</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            调节弓速、臂重与接触点，即时听辨小提琴音色响应变化
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-primary" onClick={audition}>
          <Volume2 size={15} />
          试听当前音色
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span>弓速（慢弓凝聚 ↔ 快弓开阔）</span>
            <strong>{Math.round(speed * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.4}
            step={0.05}
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span>模拟臂重（轻柔 ↔ 扎实）</span>
            <strong>{Math.round(weight * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0.3}
            max={1.0}
            step={0.05}
            value={weight}
            onChange={(e) => setWeight(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span>接触点（靠近指板 ↔ 中央 ↔ 靠近琴马）</span>
            <strong>{contact < 0.35 ? '靠近指板' : contact > 0.65 ? '靠近琴马' : '中央通道'}</strong>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={contact}
            onChange={(e) => setContact(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
        </div>
      </div>

      <div className="callout" style={{ fontSize: '0.82rem' }}>
        <strong>声学诊断：</strong>
        {diagnoseTone()}
      </div>
    </div>
  );
};

export const PostureChecklist: React.FC = () => {
  const checks = [
    '双肩自然下沉，完全没有为了夹琴而耸起左肩',
    '左下颌自然落靠腮托，松开左手 2 秒琴身仍平稳不滑落',
    '琴头指向左前方 35°–45°，琴身高度水平不向下垂',
    '左手前臂、手腕、手背成自然直线，绝不塌腕顶琴颈',
    '左手虎口下方留出空隙，拇指轻贴不死攥',
    '右手大拇指微弯成圆弧，小指指尖圆立于弓杆顶部',
  ];
  const [checked, setChecked] = useState<boolean[]>(checks.map(() => false));
  const doneCount = checked.filter(Boolean).length;

  return (
    <div className="surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ fontSize: '0.96rem' }}>持琴与持弓对镜自检清单</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            每次拿琴前花 30 秒对照勾选，养成终身受益的松弛习惯
          </div>
        </div>
        <span className={`tag ${doneCount === checks.length ? 'tag-success' : 'tag-gold'}`}>
          {doneCount}/{checks.length}
        </span>
      </div>

      <div className="clean-list">
        {checks.map((item, i) => (
          <button
            key={item}
            type="button"
            className="clean-list-row"
            style={{ padding: '10px 6px' }}
            onClick={() =>
              setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))
            }
          >
            <span
              style={{
                fontSize: '0.86rem',
                color: checked[i] ? 'var(--color-success)' : 'var(--text-primary)',
                textDecoration: checked[i] ? 'line-through' : 'none',
              }}
            >
              {item}
            </span>
            <CheckCircle2
              size={18}
              color={checked[i] ? 'var(--color-success)' : 'var(--border-strong)'}
              style={{ flexShrink: 0 }}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
