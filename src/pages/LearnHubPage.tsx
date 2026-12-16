import React from 'react';
import {
  BookOpen,
  Music,
  Hand,
  Feather,
  Ear,
  Target,
  ChevronRight,
} from 'lucide-react';
import type { LearnSubPage, UserProgress } from '../types';
import { FUNDAMENTAL_CHAPTERS } from '../data/fundamentals';
import { THEORY_PARTS } from '../data/theory';
import { HAND_FRAME_PATTERNS } from '../data/fingering';
import { BOWING_LESSONS } from '../data/bowing';

interface LearnHubPageProps {
  progress: UserProgress;
  onOpenSubPage: (sub: LearnSubPage) => void;
}

export const LearnHubPage: React.FC<LearnHubPageProps> = ({ progress, onOpenSubPage }) => {
  const fundDone = FUNDAMENTAL_CHAPTERS.filter((c) => progress.completedLessons.includes(c.id)).length;
  const theoryDone = THEORY_PARTS.filter((t) => progress.completedLessons.includes(t.id)).length;
  const fingeringDone = progress.fingeringCompleted.length;
  const bowingDone = progress.bowingCompleted.length;
  const earDone = progress.earTrainingCompleted.length;
  const drillsTried = Object.keys(progress.practiceScores).length;

  const modules: {
    id: LearnSubPage;
    step: string;
    title: string;
    desc: string;
    stat: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'fundamentals',
      step: '必修 01',
      title: '小提琴基础知识与持琴姿势',
      desc: '历史分类、16部件交互结构图、琴弓与松香、发声原理、站坐姿与持琴持弓自检',
      stat: `${fundDone}/${FUNDAMENTAL_CHAPTERS.length} 章完成`,
      icon: <BookOpen size={20} />,
    },
    {
      id: 'theory',
      step: '必修 02',
      title: '五线谱识谱与初级乐理',
      desc: '五线四间、高音谱号、音符休止符、拍号节拍、半音全音、五大入门核心音阶',
      stat: `${theoryDone}/${THEORY_PARTS.length} 部分完成`,
      icon: <Music size={20} />,
    },
    {
      id: 'fingering',
      step: '必修 03',
      title: '左手指法、手型框架与换把',
      desc: '0–4 指分工、第一把位四大核心半音手型模拟器、无品格音准理念与第三把位过渡',
      stat: `${fingeringDone}/${HAND_FRAME_PATTERNS.length} 手型掌握`,
      icon: <Hand size={20} />,
    },
    {
      id: 'bowing',
      step: '必修 04',
      title: '右手弓法技巧系统课程',
      desc: '空弦长弓、分弓、连弓、顿弓、跳弓、连顿弓与抛弓 — 动态运弓轨迹与声音示范',
      stat: `${bowingDone}/${BOWING_LESSONS.length} 弓法掌握`,
      icon: <Feather size={20} />,
    },
    {
      id: 'ear',
      step: '专项 05',
      title: '音准与听力训练（含实琴麦克风）',
      desc: '空弦听辨、单音/音程/半全音辨识、实琴麦克风音高模仿、D大调音阶跟奏与节奏跟随',
      stat: `${earDone}/8 项达标`,
      icon: <Ear size={20} />,
    },
    {
      id: 'practice',
      step: '验收 06',
      title: '八大互动实操练习系统',
      desc: '指板找弦、盲听辨音、五线谱识读、无品格按弦、音阶接龙、弓法辨析、节奏与音准校准',
      stat: `${drillsTried}/8 项已练`,
      icon: <Target size={20} />,
    },
  ];

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="wood-banner">
        <span className="tag tag-dark">零基础系统自学路径</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.36rem', marginTop: 6 }}>
          音乐学院级循序渐进课程体系
        </h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-on-dark-muted)', marginTop: 4 }}>
          按从上到下的教学顺序学习：先建立放松的持琴与空弦运弓，再融合识谱、指法手型与音准听力。
        </p>
      </div>

      <div className="surface clean-list">
        {modules.map((m) => (
          <button
            key={m.id}
            type="button"
            className="clean-list-row"
            onClick={() => onOpenSubPage(m.id)}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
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
                  marginTop: 2,
                }}
              >
                {m.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tag tag-gold">{m.step}</span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--color-success)', fontWeight: 600 }}>
                    {m.stat}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', marginTop: 4 }}>{m.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.5 }}>
                  {m.desc}
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>
        ))}
      </div>
    </div>
  );
};
