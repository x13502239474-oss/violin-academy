import React, { useEffect, useRef } from 'react';
import {
  Renderer,
  Stave,
  StaveNote,
  Voice,
  Formatter,
  Accidental,
  Annotation,
  Beam,
  Curve,
  Dot,
} from 'vexflow';
import type { ScoreNote } from '../types';

interface VexScoreProps {
  notes: ScoreNote[];
  keySignature?: string;
  timeSignature?: '2/4' | '3/4' | '4/4';
  activeIndex?: number;
  highlightRange?: [number, number] | null; // [startMeasure, endMeasure]
  showFingering?: boolean;
  showBowing?: boolean;
  showStringHint?: boolean;
  onNoteClick?: (note: ScoreNote, index: number) => void;
}

const KEY_SIG_SHARPS: Record<string, Set<string>> = {
  C: new Set(),
  G: new Set(['f']),
  D: new Set(['f', 'c']),
  A: new Set(['f', 'c', 'g']),
  E: new Set(['f', 'c', 'g', 'd']),
};

const KEY_SIG_FLATS: Record<string, Set<string>> = {
  F: new Set(['b']),
  Bb: new Set(['b', 'e']),
};

export const VexScore: React.FC<VexScoreProps> = ({
  notes,
  keySignature = 'C',
  timeSignature = '4/4',
  activeIndex = -1,
  highlightRange = null,
  showFingering = true,
  showBowing = true,
  showStringHint = true,
  onNoteClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || notes.length === 0) return;

    el.innerHTML = '';

    // Group notes by measure
    const measureMap = new Map<number, { note: ScoreNote; globalIndex: number }[]>();
    notes.forEach((note, idx) => {
      const m = note.measure || 1;
      if (!measureMap.has(m)) measureMap.set(m, []);
      measureMap.get(m)!.push({ note, globalIndex: idx });
    });

    const measures = Array.from(measureMap.entries()).sort((a, b) => a[0] - b[0]);
    const measureWidths = measures.map(([, items], i) => {
      const hasLyrics = items.some((x) => Boolean(x.note.lyric));
      const perNote = hasLyrics ? 66 : 48;
      const base = Math.max(190, items.length * perNote + 56);
      return i === 0 ? base + 84 : base;
    });

    const totalWidth = Math.max(340, measureWidths.reduce((a, b) => a + b, 0) + 38);
    const height = 172;

    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(totalWidth, height);
    const context = renderer.getContext();
    context.setFont('sans-serif', 11);

    const sharpLetters = KEY_SIG_SHARPS[keySignature] ?? new Set<string>();
    const flatLetters = KEY_SIG_FLATS[keySignature] ?? new Set<string>();

    let cursorX = 12;
    const noteElements: { svgEl: Element | null; note: ScoreNote; index: number }[] = [];

    measures.forEach(([measureNum, items], mIdx) => {
      const width = measureWidths[mIdx];
      const stave = new Stave(cursorX, 34, width);

      if (mIdx === 0) {
        stave.addClef('treble');
        if (keySignature && keySignature !== 'C') {
          stave.addKeySignature(keySignature);
        }
        stave.addTimeSignature(timeSignature);
      }

      // Highlight loop measure range gently
      const inLoop =
        highlightRange && measureNum >= highlightRange[0] && measureNum <= highlightRange[1];
      if (inLoop) {
        context.save();
        context.setFillStyle('rgba(198, 156, 83, 0.13)');
        context.fillRect(cursorX, 30, width, 96);
        context.restore();
      }

      stave.setContext(context).draw();

      // Measure number above barline
      context.save();
      context.setFillStyle('#8A786A');
      context.setFont('sans-serif', 10);
      context.fillText(String(measureNum), cursorX + (mIdx === 0 ? 12 : 4), 24);
      context.restore();

      const vfNotes: StaveNote[] = [];
      const slurPairs: [StaveNote, StaveNote][] = [];
      let pendingSlurStart: StaveNote | null = null;

      items.forEach(({ note, globalIndex }) => {
        const isDotted = note.duration === 'hd' || note.duration === 'qd';
        const baseDur = isDotted ? note.duration.slice(0, 1) : note.duration;

        const staveNote = new StaveNote({
          clef: 'treble',
          keys: [note.vexKey],
          duration: baseDur,
          autoStem: true,
        });

        if (isDotted) {
          Dot.buildAndAttach([staveNote], { all: true });
        }

        // Handle accidentals only when not implied by key signature
        const match = note.vexKey.match(/^([a-g])([#b]?)\/(\d)$/);
        if (match) {
          const letter = match[1];
          const acc = match[2];
          if (acc === '#' && !sharpLetters.has(letter)) {
            staveNote.addModifier(new Accidental('#'), 0);
          } else if (acc === 'b' && !flatLetters.has(letter)) {
            staveNote.addModifier(new Accidental('b'), 0);
          } else if (acc === '' && (sharpLetters.has(letter) || flatLetters.has(letter))) {
            staveNote.addModifier(new Accidental('n'), 0);
          }
        }

        // Bowing & fingering annotations
        const topLabels: string[] = [];
        if (showBowing && note.bow) {
          topLabels.push(note.bow === 'down' ? '∏' : 'V');
        }
        if (showFingering && note.finger !== undefined) {
          topLabels.push(String(note.finger));
        }
        if (topLabels.length > 0) {
          const topAnn = new Annotation(topLabels.join(' '))
            .setFont('sans-serif', 11, 'bold')
            .setVerticalJustification(Annotation.VerticalJustify.TOP);
          staveNote.addModifier(topAnn, 0);
        }

        const bottomParts: string[] = [];
        if (showStringHint && note.stringId) {
          bottomParts.push(`${note.stringId}弦`);
        }
        if (note.lyric) {
          bottomParts.push(note.lyric);
        }
        if (bottomParts.length > 0) {
          const botAnn = new Annotation(bottomParts.join(' '))
            .setFont('sans-serif', 10, 'normal')
            .setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
          staveNote.addModifier(botAnn, 0);
        }

        if (globalIndex === activeIndex) {
          staveNote.setStyle({ fillStyle: '#B8531E', strokeStyle: '#B8531E' });
        } else {
          staveNote.setStyle({ fillStyle: '#1E140E', strokeStyle: '#1E140E' });
        }

        if (note.slurStart) {
          pendingSlurStart = staveNote;
        }
        if (note.slurEnd && pendingSlurStart) {
          slurPairs.push([pendingSlurStart, staveNote]);
          pendingSlurStart = null;
        }

        vfNotes.push(staveNote);
        noteElements.push({ svgEl: null, note, index: globalIndex });
      });

      const [numBeats, beatValue] = timeSignature.split('/').map(Number);
      const voice = new Voice({ numBeats, beatValue });
      voice.setStrict(false);
      voice.addTickables(vfNotes);

      // Auto beam eighth/sixteenth notes
      const beams = Beam.generateBeams(vfNotes, {
        beamRests: false,
        maintainStemDirections: true,
      });

      const usableWidth = Math.max(110, width - (mIdx === 0 ? 116 : 40));
      new Formatter().joinVoices([voice]).format([voice], usableWidth);
      voice.draw(context, stave);

      beams.forEach((b) => b.setContext(context).draw());

      slurPairs.forEach(([from, to]) => {
        const curve = new Curve(from, to, {
          cps: [
            { x: 0, y: 12 },
            { x: 0, y: 12 },
          ],
          invert: false,
        });
        curve.setContext(context).draw();
      });

      // Attach click listeners on rendered note SVG groups
      vfNotes.forEach((vn, localIdx) => {
        const gEl = vn.getSVGElement();
        if (gEl && onNoteClick) {
          const item = items[localIdx];
          gEl.style.cursor = 'pointer';
          gEl.addEventListener('click', () => onNoteClick(item.note, item.globalIndex));
        }
      });

      cursorX += width;
    });

    // Auto-scroll active note into view cleanly inside container
    if (activeIndex >= 0 && el.parentElement) {
      const ratio = activeIndex / Math.max(1, notes.length - 1);
      const scrollTarget = Math.max(0, ratio * (totalWidth - el.parentElement.clientWidth));
      el.parentElement.scrollTo({ left: scrollTarget, behavior: 'smooth' });
    }
  }, [notes, keySignature, timeSignature, activeIndex, highlightRange, showFingering, showBowing, showStringHint, onNoteClick]);

  return (
    <div
      className="scroll-x-contained"
      style={{
        background: '#FFFDF8',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '6px 4px',
      }}
    >
      <div ref={containerRef} style={{ minHeight: 166 }} />
    </div>
  );
};
