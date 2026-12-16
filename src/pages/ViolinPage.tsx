import React from 'react';
import { Music, SlidersHorizontal, Timer } from 'lucide-react';
import type { UserSettings, ViolinToolTab, VisualMode } from '../types';
import { VirtualViolinStudio } from '../components/VirtualViolinStudio';
import { TunerPanel } from '../components/TunerPanel';
import { MetronomePanel } from '../components/MetronomePanel';

interface ViolinPageProps {
  activeTool: ViolinToolTab;
  onToolChange: (tool: ViolinToolTab) => void;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onTunerStarted: () => void;
}

export const ViolinPage: React.FC<ViolinPageProps> = ({
  activeTool,
  onToolChange,
  settings,
  onUpdateSettings,
  onTunerStarted,
}) => {
  return (
    <div className="page-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Tool Switcher: Studio / Tuner / Metronome */}
      <div className="segmented">
        <button
          type="button"
          className={`segmented-btn ${activeTool === 'studio' ? 'active' : ''}`}
          onClick={() => onToolChange('studio')}
        >
          <Music size={15} />
          虚拟小提琴
        </button>
        <button
          type="button"
          className={`segmented-btn ${activeTool === 'tuner' ? 'active' : ''}`}
          onClick={() => onToolChange('tuner')}
        >
          <SlidersHorizontal size={15} />
          调音器
        </button>
        <button
          type="button"
          className={`segmented-btn ${activeTool === 'metronome' ? 'active' : ''}`}
          onClick={() => onToolChange('metronome')}
        >
          <Timer size={15} />
          节拍器
        </button>
      </div>

      {activeTool === 'studio' && (
        <VirtualViolinStudio
          visualMode={settings.visualMode}
          onVisualModeChange={(m: VisualMode) => onUpdateSettings({ visualMode: m })}
          showFingerTapes={settings.showFingerTapes}
          onToggleFingerTapes={() => onUpdateSettings({ showFingerTapes: !settings.showFingerTapes })}
          noteDisplay={settings.noteDisplay}
          a4Reference={settings.a4Reference}
        />
      )}

      {activeTool === 'tuner' && (
        <TunerPanel a4Reference={settings.a4Reference} onTunerStarted={onTunerStarted} />
      )}

      {activeTool === 'metronome' && <MetronomePanel />}
    </div>
  );
};
