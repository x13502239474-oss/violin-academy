import React, { useState } from 'react';
import {
  Flame,
  Clock,
  Award,
  SlidersHorizontal,
  Download,
  RotateCcw,
  Volume2,
  Smartphone,
} from 'lucide-react';
import type { NoteDisplayMode, UserProgress, UserSettings, VisualMode } from '../types';

interface ProfilePageProps {
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetProgress: () => void;
  canInstallPwa: boolean;
  onPromptInstall: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  progress,
  onUpdateSettings,
  onResetProgress,
  canInstallPwa,
  onPromptInstall,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const practiceEntries = Object.entries(progress.practiceScores);
  const avgAccuracy =
    practiceEntries.length > 0
      ? Math.round(
          practiceEntries.reduce((sum, [, r]) => sum + r.bestAccuracy, 0) / practiceEntries.length
        )
      : 0;

  const repCount = Object.keys(progress.repertoireProgress).length;

  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Personal Learning Summary */}
      <div className="wood-banner">
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--gold-light)' }}>
          学习档案 · 本地离线持久化（IndexedDB）
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.38rem', marginTop: 4 }}>
          我的小提琴成长记录
        </h2>

        <div className="grid-2" style={{ marginTop: 14, gap: 10 }}>
          <div style={{ background: 'rgba(0,0,0,0.24)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> 累计学习时长
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
              {progress.totalPracticeMinutes} <span style={{ fontSize: '0.78rem', fontWeight: 400 }}>分钟</span>
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.24)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Flame size={12} /> 连续打卡天数
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2, color: '#F0CA7B' }}>
              {progress.streakDays} <span style={{ fontSize: '0.78rem', fontWeight: 400 }}>天</span>
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.24)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Award size={12} /> 练习平均最佳率
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
              {avgAccuracy > 0 ? `${avgAccuracy}%` : '--'}
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.24)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-on-dark-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <SlidersHorizontal size={12} /> 调音器使用次数
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
              {progress.tunerUseCount} <span style={{ fontSize: '0.78rem', fontWeight: 400 }}>次</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Progress Breakdown */}
      <section className="surface" style={{ padding: 16 }}>
        <h3 className="section-title" style={{ marginBottom: 10 }}>
          专项掌握统计
        </h3>
        <div className="clean-list">
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>基础与乐理已完成章节</span>
            <strong>{progress.completedLessons.length} / 10</strong>
          </div>
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>已掌握核心入门音阶</span>
            <strong>{progress.scalesMastered.length} / 5</strong>
          </div>
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>已掌握左手指法手型</span>
            <strong>{progress.fingeringCompleted.length} / 4</strong>
          </div>
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>已掌握右手弓法课程</span>
            <strong>{progress.bowingCompleted.length} / 7</strong>
          </div>
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>音准与听力训练达标项</span>
            <strong>{progress.earTrainingCompleted.length} / 8</strong>
          </div>
          <div className="clean-list-row" style={{ padding: '10px 0' }}>
            <span style={{ fontSize: '0.88rem' }}>已开展练习曲目数</span>
            <strong>{repCount} 首</strong>
          </div>
        </div>
      </section>

      {/* Settings */}
      <section className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 className="section-title">个性化教学与音频设置</h3>

        {/* Default Visual Mode */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>虚拟小提琴默认视图</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([
              { id: 'realistic', label: '真实木质' },
              { id: 'digital', label: '数字练习' },
            ] as { id: VisualMode; label: string }[]).map((m) => (
              <button
                key={m.id}
                type="button"
                className={`btn btn-sm ${progress.settings.visualMode === m.id ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => onUpdateSettings({ visualMode: m.id })}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Note Display Mode */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>音名显示方式</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([
              { id: 'letter', label: '音名 (A4)' },
              { id: 'solfege', label: '唱名 (La)' },
              { id: 'both', label: '双显' },
            ] as { id: NoteDisplayMode; label: string }[]).map((m) => (
              <button
                key={m.id}
                type="button"
                className={`btn btn-sm ${progress.settings.noteDisplay === m.id ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => onUpdateSettings({ noteDisplay: m.id })}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Beginner Finger Tapes Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>初学指位参考线</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              熟练后建议关闭，培养纯听觉音准习惯
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${progress.settings.showFingerTapes ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onUpdateSettings({ showFingerTapes: !progress.settings.showFingerTapes })}
          >
            {progress.settings.showFingerTapes ? '已开启' : '已关闭'}
          </button>
        </div>

        {/* Vibrato Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>合成音色柔和揉弦（Vibrato）</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              音准比对练习时可关闭以听直音
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${progress.settings.vibratoEnabled ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onUpdateSettings({ vibratoEnabled: !progress.settings.vibratoEnabled })}
          >
            {progress.settings.vibratoEnabled ? '已开启' : '直音模式'}
          </button>
        </div>

        {/* Volume */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <Volume2 size={15} /> 主音量
            </span>
            <strong>{Math.round(progress.settings.volume * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={progress.settings.volume}
            onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--gold-deep)' }}
          />
        </div>

        {/* A4 Reference Pitch */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>A4 基准频率</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {[440, 441, 442].map((hz) => (
              <button
                key={hz}
                type="button"
                className={`btn btn-sm ${progress.settings.a4Reference === hz ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => onUpdateSettings({ a4Reference: hz })}
              >
                {hz} Hz
              </button>
            ))}
          </div>
        </div>

        {/* Daily Goal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>每日练习目标</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {[10, 15, 30, 45].map((min) => (
              <button
                key={min}
                type="button"
                className={`btn btn-sm ${progress.settings.dailyGoalMinutes === min ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => onUpdateSettings({ dailyGoalMinutes: min })}
              >
                {min}分
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PWA Install & Offline Guide */}
      <section className="surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Smartphone size={18} color="var(--gold-deep)" />
          <h3 className="section-title">安装到手机主屏幕（离线 PWA）</h3>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          本应用已内置 Service Worker 离线缓存，安装到主屏幕后可像原生 App 一样全屏运行，断网也可学习全部课程、五线谱曲目与虚拟小提琴。
        </p>
        {canInstallPwa ? (
          <button type="button" className="btn btn-primary" onClick={onPromptInstall}>
            <Download size={16} />
            立即安装 Violin Academy 到主屏幕
          </button>
        ) : (
          <div className="callout" style={{ fontSize: '0.8rem' }}>
            <strong>iPhone (Safari)：</strong>点击底部“分享”按钮 → 下滑选择“添加到主屏幕”。
            <br />
            <strong>Android (Chrome/Edge)：</strong>点击右上角菜单 → 选择“安装应用”或“添加到主屏幕”。
          </div>
        )}
      </section>

      {/* Reset Progress */}
      <section className="surface" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>重置本地学习记录</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            将清空本地课程进度、练习统计与曲目熟练度
          </div>
        </div>
        {!confirmReset ? (
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={14} />
            重置
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'var(--color-danger)', color: '#fff' }}
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
            >
              确认清空
            </button>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setConfirmReset(false)}>
              取消
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
