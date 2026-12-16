import type { StringId } from '../types';

export interface HandFramePattern {
  id: string;
  name: string;
  shortTag: string;
  semitoneOffsets: [number, number, number, number]; // offsets for fingers 1, 2, 3, 4
  halfStepBetween: string;
  commonKeys: string;
  explanation: string;
  exampleString: StringId;
  practiceTip: string;
}

export const HAND_FRAME_PATTERNS: HandFramePattern[] = [
  {
    id: 'frame-23',
    name: '第一手型：2-3 指紧靠（入门基准手型）',
    shortTag: '2-3 贴靠',
    semitoneOffsets: [2, 4, 5, 7],
    halfStepBetween: '2 指与 3 指之间为半音（并拢贴靠）',
    commonKeys: 'D 大调（D/A弦）、A 大调（A/E弦）、G 大调（G/D弦）',
    explanation: '这是零基础最先建立的“黄金框架”。1指与4指形成稳固的纯四度手框，2指偏向3指紧靠，几乎所有启蒙曲（如《小星星》《欢乐颂》）都基于此手型。',
    exampleString: 'A',
    practiceTip: '先放稳 1 指，落 2 指时有意识向 3 指靠拢，让 2、3 指指侧轻轻贴在一起；4 指伸展按准纯五度（可用相邻空弦检验是否完全同音！）。',
  },
  {
    id: 'frame-12',
    name: '第二手型：1-2 指紧靠（低 2 指手型）',
    shortTag: '1-2 贴靠',
    semitoneOffsets: [2, 3, 5, 7],
    halfStepBetween: '1 指与 2 指之间为半音（2 指回缩紧靠 1 指）',
    commonKeys: 'C 大调（D/A弦）、G 大调（A/E弦）、A 小调（A弦）',
    explanation: '将 2 指从高位置向琴头方向收回半音贴近 1 指，同时 1 指、3 指、4 指位置保持不动。你会立刻听到大三度变为柔和的小三度。',
    exampleString: 'A',
    practiceTip: '注意不要连带着把 3 指也拉低！3 指仍留在原位，2 指和 3 指之间留出清晰全音间距。',
  },
  {
    id: 'frame-34',
    name: '第三手型：3-4 指紧靠（高 3 指手型）',
    shortTag: '3-4 贴靠',
    semitoneOffsets: [2, 4, 6, 7],
    halfStepBetween: '3 指与 4 指之间为半音（3 指伸向 4 指）',
    commonKeys: 'A 大调（G/D弦）、E 大调（D/A弦）',
    explanation: '当乐曲出现 G#（D弦）或 D#（A弦）时，3 指需向琴马方向伸高半音并贴靠 4 指，1-2-3 指之间皆为全音。',
    exampleString: 'D',
    practiceTip: '伸高 3 指时保持左手肘略微向身体内侧微转，不要僵硬拉扯手掌。',
  },
  {
    id: 'frame-01',
    name: '第四手型：低 1 指（靠近琴枕）',
    shortTag: '0-1 贴靠',
    semitoneOffsets: [1, 3, 5, 7],
    halfStepBetween: '空弦与 1 指之间为半音（1 指贴近琴枕）',
    commonKeys: 'F 大调（A/E弦）、C 大调（E弦 F5）、Bb 大调',
    explanation: '1 指向后退半音几乎挨着上弦枕（如 E 弦上的还原 F5、A 弦上的 Bb4）。此时左手掌和拇指保持原位，仅食指根关节向后轻伸。',
    exampleString: 'E',
    practiceTip: '切忌把整只左手都往琴头拽，否则会导致 3 指全部偏低！只靠 1 指灵活回退。',
  },
];

export const FINGER_BASICS = [
  { finger: 0, label: '空弦（0 指）', desc: '左手不按弦，琴弦从上弦枕到琴马全长振动，音色最明亮开阔，是校准各指音准的天然基准。' },
  { finger: 1, label: '食指（1 指）', desc: '把位的“定位锚”。第一把位通常位于空弦上方大二度（全音），遇降号或 E 弦 F 时回退至半音。' },
  { finger: 2, label: '中指（2 指）', desc: '决定调性色彩（大/小三度）的“变色龙指”，在低 2 指（贴 1 指）与高 2 指（贴 3 指）间灵活切换。' },
  { finger: 3, label: '无名指（3 指）', desc: '第一把位最容易产生“共鸣验证”的手指——例如 D 弦 3 指 G4 会与 G 弦产生八度共鸣，A 弦 3 指 D5 会与 D 弦共振！' },
  { finger: 4, label: '小指（4 指）', desc: '与右侧相邻高弦空弦同音（如 A 弦 4 指 = E5 空弦）。虽较短弱，但多练 4 指能避免频繁换弦并统一音色。' },
];

export const SHIFTING_BASICS = [
  {
    title: '什么是换把（Shifting）？',
    body: '当旋律音高超出第一把位范围，或为了在同一根弦上获得连贯如歌的音色时，左手整只手（连同拇指与手腕）沿琴颈平滑滑动至更高位置，称为换把。',
  },
  {
    title: '为什么先学第三把位？',
    body: '移动到第三把位时，左手掌根右侧恰好轻触小提琴琴肩木缘，形成极其可靠的物理定位点；同时 1 指正好落在原本 3 指的位置（例如 A 弦 D5，能直接与 D 空弦共鸣校验音准）。',
  },
  {
    title: '换把三步要诀',
    body: '1. 拇指与按弦手指同步放松压力（变成轻触琴弦滑行）；2. 以“引导指”轻滑到位，听到目标音前的隐约过渡；3. 到达新把位瞬间重新建立完整手型框架，切勿死捏琴颈。',
  },
];
