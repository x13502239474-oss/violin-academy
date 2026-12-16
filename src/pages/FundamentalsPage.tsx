import React, { useState } from 'react';
import { CheckCircle2, Volume2, BookOpen, Clock } from 'lucide-react';
import { FUNDAMENTAL_CHAPTERS } from '../data/fundamentals';
import { violinEngine } from '../audio/violinEngine';
import {
  ViolinAnatomyDiagram,
  BowAnatomyDiagram,
  AcousticsLab,
  PostureChecklist,
} from '../components/ViolinAnatomyInteractive';
import { RichText } from '../components/RichText';

interface FundamentalsPageProps {
  initialChapterId?: string;
  completedLessons: string[];
  onToggleComplete: (lessonId: string) => void;
  onChapterSelect?: (chapterId: string) => void;
}

export const FundamentalsPage: React.FC<FundamentalsPageProps> = ({
  initialChapterId,
  completedLessons,
  onToggleComplete,
  onChapterSelect,
}) => {
  const [activeId, setActiveId] = useState<string>(
    FUNDAMENTAL_CHAPTERS.some((c) => c.id === initialChapterId)
      ? initialChapterId!
      : FUNDAMENTAL_CHAPTERS[0].id
  );

  const chapter =
    FUNDAMENTAL_CHAPTERS.find((c) => c.id === activeId) ?? FUNDAMENTAL_CHAPTERS[0];
  const isCompleted = completedLessons.includes(chapter.id);

  const selectChapter = (id: string) => {
    setActiveId(id);
    onChapterSelect?.(id);
  };

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Horizontal Chapter Selector */}
      <div className="scroll-x-contained" style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
        {FUNDAMENTAL_CHAPTERS.map((ch) => {
          const active = ch.id === chapter.id;
          const done = completedLessons.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => selectChapter(ch.id)}
              style={{
                flexShrink: 0,
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: active ? 'var(--bg-ebony)' : 'var(--bg-surface)',
                color: active ? 'var(--text-on-dark)' : 'var(--text-primary)',
                border: `1.5px solid ${active ? 'var(--gold-primary)' : 'var(--border-subtle)'}`,
                textAlign: 'left',
                minWidth: 132,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: active ? 'var(--gold-light)' : 'var(--text-muted)' }}>
                <span>{ch.chapterNum}</span>
                {done && <CheckCircle2 size={13} color="#3CA66F" />}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>{ch.title}</div>
            </button>
          );
        })}
      </div>

      {/* Chapter Banner */}
      <div className="wood-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span className="tag tag-dark">{chapter.chapterNum}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-on-dark-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> 建议学习 {chapter.durationMin} 分钟
          </span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.38rem', marginBottom: 4 }}>
          {chapter.title}
        </h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-on-dark-muted)' }}>{chapter.subtitle}</p>
      </div>

      {/* Interactive Module per Chapter */}
      {chapter.interactiveType === 'violin-anatomy' && <ViolinAnatomyDiagram />}
      {chapter.interactiveType === 'bow-anatomy' && <BowAnatomyDiagram />}
      {chapter.interactiveType === 'acoustics' && <AcousticsLab />}
      {chapter.interactiveType === 'posture' && <PostureChecklist />}

      {/* Structured Topics */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {chapter.topics.map((topic) => (
          <article key={topic.id} className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', color: 'var(--text-primary)' }}>
                  {topic.title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--gold-deep)', fontWeight: 600, marginTop: 3 }}>
                  {topic.summary}
                </p>
              </div>
              <BookOpen size={18} color="var(--gold-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
            </div>

            {topic.paragraphs.map((p, idx) => (
              <p key={idx} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <RichText text={p} />
              </p>
            ))}

            <div style={{ background: 'var(--bg-surface-warm)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--bg-varnish)', marginBottom: 6 }}>
                核心要点
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                {topic.keyPoints.map((kp, i) => (
                  <li key={i}>{kp}</li>
                ))}
              </ul>
            </div>

            {topic.demoNote && (
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  void violinEngine.unlock();
                  violinEngine.playNote(topic.demoNote!, 1.35, { articulation: 'legato' });
                }}
              >
                <Volume2 size={15} />
                {topic.demoLabel || `试听 ${topic.demoNote}`}
              </button>
            )}

            <div className="callout" style={{ fontSize: '0.82rem' }}>
              <strong>本节实操练习：</strong>
              {topic.practiceTask}
            </div>
          </article>
        ))}
      </div>

      {/* Chapter Completion Bar */}
      <div className="surface" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
            {isCompleted ? '已完成本章学习' : '掌握本章要点了吗？'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            标记完成后自动计入个人学习进度与档案
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${isCompleted ? 'btn-outline' : 'btn-primary'}`}
          onClick={() => onToggleComplete(chapter.id)}
        >
          <CheckCircle2 size={16} />
          {isCompleted ? '已完成' : '标记完成'}
        </button>
      </div>
    </div>
  );
};
