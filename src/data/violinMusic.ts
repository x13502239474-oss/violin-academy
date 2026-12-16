import type { FingerboardNote, StringId, ViolinStringSpec } from '../types';

export const VIOLIN_STRINGS: ViolinStringSpec[] = [
  {
    id: 'G',
    name: 'G 弦（四弦 · 最低音）',
    openNote: 'G3',
    openMidi: 55,
    frequency: 196.0,
    solfege: 'Sol',
    color: '#8A3F2B',
    thicknessPx: 3.4,
    description: '最粗、音色浑厚深沉，位于最左侧，运弓时右臂抬得最高。',
  },
  {
    id: 'D',
    name: 'D 弦（三弦 · 中低音）',
    openNote: 'D4',
    openMidi: 62,
    frequency: 293.66,
    solfege: 'Re',
    color: '#B4782B',
    thicknessPx: 2.7,
    description: '音色温暖醇厚，是初学者最早练习双弦过渡和音阶的核心弦之一。',
  },
  {
    id: 'A',
    name: 'A 弦（二弦 · 标准音）',
    openNote: 'A4',
    openMidi: 69,
    frequency: 440.0,
    solfege: 'La',
    color: '#2E6B5E',
    thicknessPx: 2.1,
    description: '标准定音基准弦（440Hz），音色柔和歌唱，最适合零基础入门练习。',
  },
  {
    id: 'E',
    name: 'E 弦（一弦 · 最高音）',
    openNote: 'E5',
    openMidi: 76,
    frequency: 659.25,
    solfege: 'Mi',
    color: '#3E5485',
    thicknessPx: 1.5,
    description: '最细的钢丝弦，明亮穿透力强，运弓需轻巧稳定以避免啸叫。',
  },
];

export const STRING_MAP: Record<StringId, ViolinStringSpec> = {
  G: VIOLIN_STRINGS[0],
  D: VIOLIN_STRINGS[1],
  A: VIOLIN_STRINGS[2],
  E: VIOLIN_STRINGS[3],
};

const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_SHARP = ['Do', '#Do', 'Re', '#Re', 'Mi', 'Fa', '#Fa', 'Sol', '#Sol', 'La', '#La', 'Si'];

export function midiToFrequency(midi: number, a4Reference = 440): number {
  return Number((a4Reference * Math.pow(2, (midi - 69) / 12)).toFixed(2));
}

export function frequencyToMidi(freq: number, a4Reference = 440): number {
  return 69 + 12 * Math.log2(freq / a4Reference);
}

export function midiToNoteName(midi: number): string {
  const rounded = Math.round(midi);
  const name = NOTE_NAMES_SHARP[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return `${name}${octave}`;
}

export function midiToSolfege(midi: number): string {
  const rounded = Math.round(midi);
  return SOLFEGE_SHARP[((rounded % 12) + 12) % 12];
}

export function midiToVexKey(midi: number): string {
  const rounded = Math.round(midi);
  const name = NOTE_NAMES_SHARP[((rounded % 12) + 12) % 12].toLowerCase();
  const octave = Math.floor(rounded / 12) - 1;
  return `${name}/${octave}`;
}

export function noteNameToMidi(noteName: string): number {
  const m = noteName.trim().match(/^([A-Ga-g])([#b]?)(-?\d)$/);
  if (!m) return 69;
  const letterMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let semi = letterMap[m[1].toUpperCase()];
  if (m[2] === '#') semi += 1;
  if (m[2] === 'b') semi -= 1;
  const octave = parseInt(m[3], 10);
  return (octave + 1) * 12 + semi;
}

export function noteNameToFrequency(noteName: string, a4Reference = 440): number {
  return midiToFrequency(noteNameToMidi(noteName), a4Reference);
}

/**
 * Logarithmic distance ratio from nut along vibrating string:
 * d(n) = 1 - 2^(-n/12). Normalized to maxSemitones shown on fingerboard.
 */
export function semitoneToFingerboardRatio(semitones: number, maxSemitones = 17): number {
  if (semitones <= 0) return 0;
  const raw = 1 - Math.pow(2, -semitones / 12);
  const maxRaw = 1 - Math.pow(2, -maxSemitones / 12);
  return raw / maxRaw;
}

export interface ViolinPositionSpec {
  position: number;
  label: string;
  shortLabel: string;
  baseSemitone: number; // typical 1st finger semitone offset above open string
  minSemitone: number;
  maxSemitone: number;
  description: string;
}

export const VIOLIN_POSITIONS: ViolinPositionSpec[] = [
  {
    position: 1,
    label: '第一把位（初学核心）',
    shortLabel: '1把位',
    baseSemitone: 2,
    minSemitone: 0,
    maxSemitone: 7,
    description: '零基础入门必学把位，覆盖空弦至小指纯五度范围，食指从大二度起步（可回退按半音）。',
  },
  {
    position: 2,
    label: '第二把位',
    shortLabel: '2把位',
    baseSemitone: 3,
    minSemitone: 3,
    maxSemitone: 9,
    description: '左手整体向琴马方向移动一个小三度/大三度，常用于连贯经过句与特定双音。',
  },
  {
    position: 3,
    label: '第三把位（常用高把位）',
    shortLabel: '3把位',
    baseSemitone: 5,
    minSemitone: 5,
    maxSemitone: 11,
    description: '左手掌根轻触琴肩作为天然定位点，1指按在原本3指的位置（纯四度），是进阶最常用把位。',
  },
  {
    position: 4,
    label: '第四把位',
    shortLabel: '4把位',
    baseSemitone: 7,
    minSemitone: 7,
    maxSemitone: 13,
    description: '1指位于空弦纯五度处（与相邻高弦同音），常用于抒情高音旋律与换把衔接。',
  },
  {
    position: 5,
    label: '第五把位',
    shortLabel: '5把位',
    baseSemitone: 9,
    minSemitone: 8,
    maxSemitone: 15,
    description: '指距明显变窄，需要更精细的手指排列与听觉微调，适合明亮高音区歌唱旋律。',
  },
  {
    position: 6,
    label: '高把位扩展（6-7把位）',
    shortLabel: '6-7把位',
    baseSemitone: 12,
    minSemitone: 10,
    maxSemitone: 17,
    description: '跨越八度的高把位区域，半音间距仅为第一把位的一半，完全依赖听觉音准控制。',
  },
];

function computeFingersForOffset(offset: number): Partial<Record<number, number>> {
  if (offset === 0) return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const map: Partial<Record<number, number>> = {};
  // 1st position: 1(1,2), 2(3,4), 3(5,6), 4(7)
  if (offset === 1 || offset === 2) map[1] = 1;
  else if (offset === 3 || offset === 4) map[1] = 2;
  else if (offset === 5 || offset === 6) map[1] = 3;
  else if (offset === 7) map[1] = 4;

  // 2nd position: 1(3,4), 2(5,6), 3(7,8), 4(9)
  if (offset === 3 || offset === 4) map[2] = 1;
  else if (offset === 5 || offset === 6) map[2] = 2;
  else if (offset === 7 || offset === 8) map[2] = 3;
  else if (offset === 9) map[2] = 4;

  // 3rd position: 1(5,6), 2(7,8), 3(9,10), 4(11,12)
  if (offset === 5 || offset === 6) map[3] = 1;
  else if (offset === 7 || offset === 8) map[3] = 2;
  else if (offset === 9 || offset === 10) map[3] = 3;
  else if (offset === 11 || offset === 12) map[3] = 4;

  // 4th position: 1(7,8), 2(9,10), 3(11,12), 4(13,14)
  if (offset === 7 || offset === 8) map[4] = 1;
  else if (offset === 9 || offset === 10) map[4] = 2;
  else if (offset === 11 || offset === 12) map[4] = 3;
  else if (offset === 13 || offset === 14) map[4] = 4;

  // 5th position: 1(8,9), 2(10,11), 3(12,13), 4(14,15)
  if (offset === 8 || offset === 9) map[5] = 1;
  else if (offset === 10 || offset === 11) map[5] = 2;
  else if (offset === 12 || offset === 13) map[5] = 3;
  else if (offset === 14 || offset === 15) map[5] = 4;

  // 6-7th position extension: 1(10,11,12), 2(13,14), 3(15,16), 4(17)
  if (offset >= 10 && offset <= 12) map[6] = 1;
  else if (offset === 13 || offset === 14) map[6] = 2;
  else if (offset === 15 || offset === 16) map[6] = 3;
  else if (offset === 17) map[6] = 4;

  return map;
}

export function getStringNotes(stringId: StringId, maxSemitones = 17, a4Ref = 440): FingerboardNote[] {
  const spec = STRING_MAP[stringId];
  const notes: FingerboardNote[] = [];
  for (let offset = 0; offset <= maxSemitones; offset++) {
    const midi = spec.openMidi + offset;
    notes.push({
      stringId,
      semitoneOffset: offset,
      midi,
      noteName: midiToNoteName(midi),
      vexKey: midiToVexKey(midi),
      solfege: midiToSolfege(midi),
      frequency: midiToFrequency(midi, a4Ref),
      positionRatio: semitoneToFingerboardRatio(offset, maxSemitones),
      fingerByPosition: computeFingersForOffset(offset),
    });
  }
  return notes;
}

export function findNoteOnFingerboard(
  noteName: string,
  preferredString?: StringId
): { stringId: StringId; semitoneOffset: number; finger: number } | null {
  const targetMidi = noteNameToMidi(noteName);
  const candidates: StringId[] = preferredString
    ? [preferredString, 'G', 'D', 'A', 'E']
    : ['E', 'A', 'D', 'G'];

  const seen = new Set<StringId>();
  for (const s of candidates) {
    if (seen.has(s)) continue;
    seen.add(s);
    const offset = targetMidi - STRING_MAP[s].openMidi;
    if (offset >= 0 && offset <= 7) {
      const fingers = computeFingersForOffset(offset);
      return { stringId: s, semitoneOffset: offset, finger: fingers[1] ?? 0 };
    }
  }
  // Allow higher positions if above E5+7
  for (const s of ['E', 'A', 'D', 'G'] as StringId[]) {
    const offset = targetMidi - STRING_MAP[s].openMidi;
    if (offset >= 0 && offset <= 17) {
      return { stringId: s, semitoneOffset: offset, finger: offset === 0 ? 0 : 3 };
    }
  }
  return null;
}

export function formatNoteLabel(
  noteName: string,
  solfege: string,
  mode: 'letter' | 'solfege' | 'both'
): string {
  if (mode === 'letter') return noteName;
  if (mode === 'solfege') return solfege;
  return `${noteName} · ${solfege}`;
}
