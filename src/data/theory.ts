import type { ScoreNote } from '../types';

export interface TheoryExample {
  title: string;
  description: string;
  keySignature?: string;
  timeSignature?: '2/4' | '3/4' | '4/4';
  bpm?: number;
  notes: ScoreNote[];
}

export interface TheoryPart {
  id: string;
  partNum: string;
  title: string;
  subtitle: string;
  sections: {
    id: string;
    heading: string;
    body: string[];
    bullets: string[];
    example?: TheoryExample;
  }[];
}

export interface ScaleLesson {
  id: string;
  name: string;
  keySignature: string;
  mode: '大调' | '小调';
  keySignatureDesc: string;
  handFrameHint: string;
  notes: ScoreNote[];
}

export const THEORY_PARTS: TheoryPart[] = [
  {
    id: 'theory-1',
    partNum: '第一部分',
    title: '认识五线谱与小提琴音域',
    subtitle: '五条线、四个间、高音谱号与加线一目了然',
    sections: [
      {
        id: 't1-staff',
        heading: '五条线、四个间与高音谱号（G 谱号）',
        body: [
          '小提琴永远只使用**高音谱号（Treble Clef）**。高音谱号又叫 G 谱号，因为它的中心螺旋正好圈在从下往上数的**第二条线**上，规定第二线就是中央 C 上方的 G4。',
          '五线谱从下往上数分为一线、二线、三线、四线、五线，线与线之间是一间、二间、三间、四间。音符位置越高，在小提琴上声音就越高。',
        ],
        bullets: [
          '五条线从下到上口诀：E4 - G4 - B4 - D5 - F5（Mi - Sol - Si - Re - Fa）。',
          '四个间从下到上口诀：F4 - A4 - C5 - E5（正好拼成英文单词 FACE！）。',
          '记牢四根空弦在谱上的“锚点”：G3（下加二间）、D4（下加一间）、A4（第二间）、E5（第四间）。',
        ],
        example: {
          title: '小提琴四根空弦在五线谱上的位置',
          description: '点击试听并观察 G3（下加二间）、D4（下加一间）、A4（第二间）、E5（第四间）如何由低到高排列。',
          timeSignature: '4/4',
          bpm: 66,
          notes: [
            { id: 'os-1', note: 'G3', vexKey: 'g/3', duration: 'q', beats: 1, stringId: 'G', finger: 0, bow: 'down', measure: 1, lyric: 'G3 空弦' },
            { id: 'os-2', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'up', measure: 1, lyric: 'D4 空弦' },
            { id: 'os-3', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1, lyric: 'A4 空弦' },
            { id: 'os-4', note: 'E5', vexKey: 'e/5', duration: 'q', beats: 1, stringId: 'E', finger: 0, bow: 'up', measure: 1, lyric: 'E5 空弦' },
          ],
        },
      },
      {
        id: 't1-ledger',
        heading: '加线与小提琴常用音域',
        body: [
          '当音高超出五条线范围时，会在谱表下方或上方临时添画短横线，称为**加线（Ledger Lines）**。小提琴最低音 G3 就在下加二线下方（下加二间）。',
          '小提琴第一把位覆盖从最低音 G3 到 E 弦四指 B5（约两个多八度），已经足以演奏绝大多数入门及中级乐曲；算上高把位，小提琴演奏音域可达 G3 至 E7 以上。',
        ],
        bullets: [
          '下加一线是中央 C（C4），在 G 弦三指位置。',
          '上加一线是 A5，在 E 弦三指位置。',
          '读谱窍门：不必死背所有音，先锁定四根空弦坐标，再按“上行逐指加一、下行逐指减一”推算即可快速识谱。',
        ],
        example: {
          title: 'A 弦第一把位上行五音（A4 → E5）',
          description: '观察音符在“间 → 线 → 间 → 线 → 间”交替爬升时，正好对应空弦 0 → 1 → 2 → 3 → 4 指（或换 E 空弦）。',
          keySignature: 'A',
          timeSignature: '4/4',
          bpm: 72,
          notes: [
            { id: 'a1', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1 },
            { id: 'a2', note: 'B4', vexKey: 'b/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'up', measure: 1 },
            { id: 'a3', note: 'C#5', vexKey: 'c#/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'down', measure: 1 },
            { id: 'a4', note: 'D5', vexKey: 'd/5', duration: 'q', beats: 1, stringId: 'A', finger: 3, bow: 'up', measure: 1 },
          ],
        },
      },
    ],
  },
  {
    id: 'theory-2',
    partNum: '第二部分',
    title: '音符时值与休止符',
    subtitle: '掌握全音符到十六分音符、附点与连音线',
    sections: [
      {
        id: 't2-values',
        heading: '常用音符与休止符时值比例（以四分音符为一拍）',
        body: [
          '音符的形状决定持续时间（时值），在小提琴上直接对应**运弓长度与弓速的分配**。相邻两级音符永远是 1:2 的倍分关系。',
          '休止符代表“停顿不出声”的时长，拉小提琴遇到休止符时通常让弓毛轻停在弦上或微抬离弦，同时心里默数节拍，绝不能抢拍！',
        ],
        bullets: [
          '全音符（空心无符干）= 4 拍 → 慢速全弓到底。',
          '二分音符（空心有符干）= 2 拍 → 均匀全弓或大半弓。',
          '四分音符（实心有符干）= 1 拍 → 常用中弓至半弓。',
          '八分音符（一条符尾/符杠）= 0.5 拍 → 轻快中弓分弓。',
          '十六分音符（两条符尾/符杠）= 0.25 拍 → 小弓段灵活运弓。',
          '附点音符：音符右侧加小圆点，延长自身原时值的一半（例如附点二分音符 = 2 + 1 = 3 拍；附点四分音符 = 1.5 拍）。',
          '连音线（Slur / Tie）：弧线连着相同音高是延音线（一弓连拉不重奏）；弧线连着不同音高是连弓线（一弓之内左手换指连奏）。',
        ],
        example: {
          title: '时值递进听辨：二分 → 四分 → 八分音符',
          description: '用标准 A4 空弦感受不同音符时值在恒定速度下的长短比例。',
          timeSignature: '4/4',
          bpm: 76,
          notes: [
            { id: 'r1', note: 'A4', vexKey: 'a/4', duration: 'h', beats: 2, stringId: 'A', finger: 0, bow: 'down', measure: 1, lyric: '2拍' },
            { id: 'r2', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'up', measure: 1, lyric: '1拍' },
            { id: 'r3', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1, lyric: '1拍' },
            { id: 'r4', note: 'A4', vexKey: 'a/4', duration: '8', beats: 0.5, stringId: 'A', finger: 0, bow: 'up', measure: 2, lyric: '半' },
            { id: 'r5', note: 'A4', vexKey: 'a/4', duration: '8', beats: 0.5, stringId: 'A', finger: 0, bow: 'down', measure: 2, lyric: '半' },
            { id: 'r6', note: 'A4', vexKey: 'a/4', duration: '8', beats: 0.5, stringId: 'A', finger: 0, bow: 'up', measure: 2, lyric: '半' },
            { id: 'r7', note: 'A4', vexKey: 'a/4', duration: '8', beats: 0.5, stringId: 'A', finger: 0, bow: 'down', measure: 2, lyric: '半' },
            { id: 'r8', note: 'A4', vexKey: 'a/4', duration: 'h', beats: 2, stringId: 'A', finger: 0, bow: 'up', measure: 2, lyric: '2拍' },
          ],
        },
      },
    ],
  },
  {
    id: 'theory-3',
    partNum: '第三部分',
    title: '节拍、小节与强弱规律',
    subtitle: '2/4、3/4、4/4 拍如何赋予旋律律动感',
    sections: [
      {
        id: 't3-meters',
        heading: '三大常用拍号与小提琴弓向配合',
        body: [
          '谱号右侧的两个叠放数字叫**拍号**。下方数字表示“以几分音符为一拍”（4 代表四分音符），上方数字表示“每小节有几拍”。竖线称为**小节线**，把乐曲划分成等长的小节。',
          '因为小提琴下弓（∏）从较重的弓根出发，天然更有重心感，所以大多数乐曲的**小节第一拍（强拍）都会安排下弓**。',
        ],
        bullets: [
          '2/4 拍（强 - 弱）：每小节 2 拍，常用于进行曲、儿歌与欢快舞曲。',
          '3/4 拍（强 - 弱 - 弱）：每小节 3 拍，经典的圆舞曲、小步舞曲与《生日快乐》律动。',
          '4/4 拍（强 - 弱 - 次强 - 弱）：最常见的拍号（有时记作 C），沉稳大气，如《欢乐颂》《小星星》。',
        ],
        example: {
          title: '3/4 拍圆舞曲强弱律动示范（强 - 弱 - 弱）',
          description: '体会第一拍重心下弓、第二三拍轻巧回应的摇曳感。',
          timeSignature: '3/4',
          bpm: 92,
          notes: [
            { id: 'm1', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'down', measure: 1, lyric: '强' },
            { id: 'm2', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'up', measure: 1, lyric: '弱' },
            { id: 'm3', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1, lyric: '弱' },
            { id: 'm4', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'up', measure: 2, lyric: '强' },
            { id: 'm5', note: 'F#4', vexKey: 'f#/4', duration: 'q', beats: 1, stringId: 'D', finger: 2, bow: 'down', measure: 2, lyric: '弱' },
            { id: 'm6', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'up', measure: 2, lyric: '弱' },
          ],
        },
      },
    ],
  },
  {
    id: 'theory-4',
    partNum: '第四部分',
    title: '音高、半音全音与变音记号',
    subtitle: '理解小提琴左手“并拢”与“分开”的根本依据',
    sections: [
      {
        id: 't4-intervals',
        heading: '七个基本音名、半音与全音',
        body: [
          '音乐体系有七个基本音名：C、D、E、F、G、A、B（唱名 Do、Re、Mi、Fa、Sol、La、Si）。它们之间的距离并非全部相等：',
          '**E 到 F（Mi–Fa）** 和 **B 到 C（Si–Do）** 是天然的**半音**，其余相邻白键（C-D、D-E、F-G、G-A、A-B）都是**全音**（1 全音 = 2 半音）。',
          '在小提琴无品格指板上，**半音 = 相邻两指紧密并拢贴靠；全音 = 相邻两指张开明显间距**！这是你练好音准最核心的物理映射。',
        ],
        bullets: [
          '升号（#）：将音高升高半音 → 在小提琴指板上向**琴马方向（靠近自己）**移动一个指宽。',
          '降号（b）：将音高降低半音 → 在小提琴指板上向**琴头方向（远离自己）**移动一个指宽。',
          '还原号（♮）：取消前面的升号或降号，恢复原本自然音高。',
          '常见基础音程：纯一度（同音）、小二度（半音）、大二度（全音）、大三度（4半音）、纯四度（5半音）、纯五度（7半音，正是小提琴相邻两弦音程！）、纯八度（12半音）。',
        ],
        example: {
          title: '全音与半音对比示范（A4 - B4 - C5 - C#5 - D5）',
          description: '仔细聆听 B4→C5（低2指并拢1指）与 C#5→D5（高2指并拢3指）的半音张力差异。',
          timeSignature: '4/4',
          bpm: 64,
          notes: [
            { id: 'i1', note: 'B4', vexKey: 'b/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'down', measure: 1, lyric: '1指' },
            { id: 'i2', note: 'C5', vexKey: 'c/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'up', measure: 1, lyric: '低2(半)' },
            { id: 'i3', note: 'C#5', vexKey: 'c#/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'down', measure: 1, lyric: '高2(全)' },
            { id: 'i4', note: 'D5', vexKey: 'd/5', duration: 'q', beats: 1, stringId: 'A', finger: 3, bow: 'up', measure: 1, lyric: '3指(半)' },
          ],
        },
      },
    ],
  },
  {
    id: 'theory-5',
    partNum: '第五部分',
    title: '调性、调号与核心入门音阶',
    subtitle: '为什么小提琴入门先学 D 大调、A 大调、G 大调，而不是 C 大调？',
    sections: [
      {
        id: 't5-keys',
        heading: '大调与小调结构，以及小提琴的“天然友好调”',
        body: [
          '大调音阶按“全-全-半-全-全-全-半”排列，色彩明亮阳光；自然小调按“全-半-全-全-半-全-全”排列，色彩柔和抒情带有一丝忧郁。',
          '钢琴初学通常从无升降号的 C 大调开始，但小提琴恰恰相反！在 **D 大调（2个升号 F#、C#）** 和 **A 大调（3个升号 F#、C#、G#）** 中，四根弦上都是最舒服的“2-3指紧靠”手型；而 C 大调和 F 大调需要“低2指”甚至“低1指”，手型变化更大，因此适合在掌握 D/G/A 大调后循序渐进。',
        ],
        bullets: [
          '调号写在每行谱表开头高音谱号右侧，对全曲同名音均有效（除非遇到还原号）。',
          'G 大调 = 1 个升号（F#）；D 大调 = 2 个升号（F#、C#）；F 大调 = 1 个降号（Bb）；C 大调与 A 自然小调 = 无升降号。',
          '下方提供了五大核心音阶的完整谱例与试听，可直接点击逐音跟练！',
        ],
      },
    ],
  },
];

export const CORE_SCALES: ScaleLesson[] = [
  {
    id: 'scale-d-major',
    name: 'D 大调音阶（入门首选）',
    keySignature: 'D',
    mode: '大调',
    keySignatureDesc: '2 个升号：F#、C#',
    handFrameHint: 'D 弦与 A 弦完全相同手型：2 指与 3 指紧靠（半音），1-2 指分开（全音）',
    notes: [
      { id: 'sd1', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'down', measure: 1 },
      { id: 'sd2', note: 'E4', vexKey: 'e/4', duration: 'q', beats: 1, stringId: 'D', finger: 1, bow: 'up', measure: 1 },
      { id: 'sd3', note: 'F#4', vexKey: 'f#/4', duration: 'q', beats: 1, stringId: 'D', finger: 2, bow: 'down', measure: 1 },
      { id: 'sd4', note: 'G4', vexKey: 'g/4', duration: 'q', beats: 1, stringId: 'D', finger: 3, bow: 'up', measure: 1 },
      { id: 'sd5', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 2 },
      { id: 'sd6', note: 'B4', vexKey: 'b/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'up', measure: 2 },
      { id: 'sd7', note: 'C#5', vexKey: 'c#/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'down', measure: 2 },
      { id: 'sd8', note: 'D5', vexKey: 'd/5', duration: 'q', beats: 1, stringId: 'A', finger: 3, bow: 'up', measure: 2 },
    ],
  },
  {
    id: 'scale-g-major',
    name: 'G 大调音阶（第一把位低八度）',
    keySignature: 'G',
    mode: '大调',
    keySignatureDesc: '1 个升号：F#',
    handFrameHint: 'G 弦与 D 弦均为“2-3 指紧靠”；若上行至 A/E 弦则切换为“1-2 指紧靠”',
    notes: [
      { id: 'sg1', note: 'G3', vexKey: 'g/3', duration: 'q', beats: 1, stringId: 'G', finger: 0, bow: 'down', measure: 1 },
      { id: 'sg2', note: 'A3', vexKey: 'a/3', duration: 'q', beats: 1, stringId: 'G', finger: 1, bow: 'up', measure: 1 },
      { id: 'sg3', note: 'B3', vexKey: 'b/3', duration: 'q', beats: 1, stringId: 'G', finger: 2, bow: 'down', measure: 1 },
      { id: 'sg4', note: 'C4', vexKey: 'c/4', duration: 'q', beats: 1, stringId: 'G', finger: 3, bow: 'up', measure: 1 },
      { id: 'sg5', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'down', measure: 2 },
      { id: 'sg6', note: 'E4', vexKey: 'e/4', duration: 'q', beats: 1, stringId: 'D', finger: 1, bow: 'up', measure: 2 },
      { id: 'sg7', note: 'F#4', vexKey: 'f#/4', duration: 'q', beats: 1, stringId: 'D', finger: 2, bow: 'down', measure: 2 },
      { id: 'sg8', note: 'G4', vexKey: 'g/4', duration: 'q', beats: 1, stringId: 'D', finger: 3, bow: 'up', measure: 2 },
    ],
  },
  {
    id: 'scale-c-major',
    name: 'C 大调音阶（无升降号）',
    keySignature: 'C',
    mode: '大调',
    keySignatureDesc: '无升降号（全自然音）',
    handFrameHint: 'D 弦 F4（低2指靠1指）、A 弦 C5（低2指靠1指）——训练低2指手型绝佳材料',
    notes: [
      { id: 'sc1', note: 'C4', vexKey: 'c/4', duration: 'q', beats: 1, stringId: 'G', finger: 3, bow: 'down', measure: 1 },
      { id: 'sc2', note: 'D4', vexKey: 'd/4', duration: 'q', beats: 1, stringId: 'D', finger: 0, bow: 'up', measure: 1 },
      { id: 'sc3', note: 'E4', vexKey: 'e/4', duration: 'q', beats: 1, stringId: 'D', finger: 1, bow: 'down', measure: 1 },
      { id: 'sc4', note: 'F4', vexKey: 'f/4', duration: 'q', beats: 1, stringId: 'D', finger: 2, bow: 'up', measure: 1 },
      { id: 'sc5', note: 'G4', vexKey: 'g/4', duration: 'q', beats: 1, stringId: 'D', finger: 3, bow: 'down', measure: 2 },
      { id: 'sc6', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'up', measure: 2 },
      { id: 'sc7', note: 'B4', vexKey: 'b/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'down', measure: 2 },
      { id: 'sc8', note: 'C5', vexKey: 'c/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'up', measure: 2 },
    ],
  },
  {
    id: 'scale-f-major',
    name: 'F 大调音阶（训练低 1 指与低 2 指）',
    keySignature: 'F',
    mode: '大调',
    keySignatureDesc: '1 个降号：Bb',
    handFrameHint: '注意 A 弦 Bb4 需 1 指往琴枕退回半音（低1指），D 弦 F4 为低 2 指',
    notes: [
      { id: 'sf1', note: 'F4', vexKey: 'f/4', duration: 'q', beats: 1, stringId: 'D', finger: 2, bow: 'down', measure: 1 },
      { id: 'sf2', note: 'G4', vexKey: 'g/4', duration: 'q', beats: 1, stringId: 'D', finger: 3, bow: 'up', measure: 1 },
      { id: 'sf3', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1 },
      { id: 'sf4', note: 'A#4', vexKey: 'bb/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'up', measure: 1 },
      { id: 'sf5', note: 'C5', vexKey: 'c/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'down', measure: 2 },
      { id: 'sf6', note: 'D5', vexKey: 'd/5', duration: 'q', beats: 1, stringId: 'A', finger: 3, bow: 'up', measure: 2 },
      { id: 'sf7', note: 'E5', vexKey: 'e/5', duration: 'q', beats: 1, stringId: 'E', finger: 0, bow: 'down', measure: 2 },
      { id: 'sf8', note: 'F5', vexKey: 'f/5', duration: 'q', beats: 1, stringId: 'E', finger: 1, bow: 'up', measure: 2 },
    ],
  },
  {
    id: 'scale-a-minor',
    name: 'A 自然小调音阶',
    keySignature: 'C',
    mode: '小调',
    keySignatureDesc: '与 C 大调互为关系大小调，无升降号',
    handFrameHint: 'A 弦 1-2 指紧靠（B4-C5），E 弦 0-1 指紧靠（E5-F5），感受柔和哀婉的小调色彩',
    notes: [
      { id: 'sa1', note: 'A4', vexKey: 'a/4', duration: 'q', beats: 1, stringId: 'A', finger: 0, bow: 'down', measure: 1 },
      { id: 'sa2', note: 'B4', vexKey: 'b/4', duration: 'q', beats: 1, stringId: 'A', finger: 1, bow: 'up', measure: 1 },
      { id: 'sa3', note: 'C5', vexKey: 'c/5', duration: 'q', beats: 1, stringId: 'A', finger: 2, bow: 'down', measure: 1 },
      { id: 'sa4', note: 'D5', vexKey: 'd/5', duration: 'q', beats: 1, stringId: 'A', finger: 3, bow: 'up', measure: 1 },
      { id: 'sa5', note: 'E5', vexKey: 'e/5', duration: 'q', beats: 1, stringId: 'E', finger: 0, bow: 'down', measure: 2 },
      { id: 'sa6', note: 'F5', vexKey: 'f/5', duration: 'q', beats: 1, stringId: 'E', finger: 1, bow: 'up', measure: 2 },
      { id: 'sa7', note: 'G5', vexKey: 'g/5', duration: 'q', beats: 1, stringId: 'E', finger: 2, bow: 'down', measure: 2 },
      { id: 'sa8', note: 'A5', vexKey: 'a/5', duration: 'q', beats: 1, stringId: 'E', finger: 3, bow: 'up', measure: 2 },
    ],
  },
];
