import type { RepertoirePiece, ScoreNote, StringId, BowDirection } from '../types';

/**
 * Helper to construct concise, structurally exact ScoreNote arrays
 */
function n(
  id: string,
  note: string,
  vexKey: string,
  duration: ScoreNote['duration'],
  stringId: StringId,
  finger: number,
  bow: BowDirection,
  measure: number,
  extra?: Partial<ScoreNote>
): ScoreNote {
  const beatsMap: Record<ScoreNote['duration'], number> = {
    w: 4,
    hd: 3,
    h: 2,
    qd: 1.5,
    q: 1,
    '8': 0.5,
    '16': 0.25,
  };
  return {
    id,
    note,
    vexKey,
    duration,
    beats: beatsMap[duration],
    stringId,
    finger,
    bow,
    measure,
    ...extra,
  };
}

export const REPERTOIRE_STAGES = [
  { stage: 1 as const, label: '第一阶段', title: '空弦练习与单音旋律' },
  { stage: 2 as const, label: '第二阶段', title: '第一把位简单旋律' },
  { stage: 3 as const, label: '第三阶段', title: '音阶与左右手配合' },
  { stage: 4 as const, label: '第四阶段', title: '连弓、换弦与基础弓法' },
  { stage: 5 as const, label: '第五阶段', title: '完整经典入门曲目' },
];

export const REPERTOIRE_PIECES: RepertoirePiece[] = [
  // ============ 第一阶段：空弦练习与单音旋律 ============
  {
    id: 'rep-open-strings',
    title: '四弦空弦长弓巡礼',
    subtitle: '原创启蒙练习曲 · 专注纯正空弦音色与稳定换弦平面',
    composer: 'Violin Academy 教研原创',
    stage: 1,
    stageName: '第一阶段：空弦练习与单音',
    difficulty: '启蒙',
    keySignature: 'C',
    keyNameZh: 'C 大调（空弦无按指）',
    timeSignature: '4/4',
    defaultBpm: 66,
    goal: '在不按左手的前提下，熟练辨认 G、D、A、E 四根弦，保持弓毛与琴马平行、右臂平面随换弦平稳过渡。',
    tips: [
      '拉 G 弦时右肘抬至最高平面，拉 E 弦时右臂自然下垂靠近身体。',
      '每小节两个二分音符均用饱满全弓，感受下弓（∏）与上弓（V）的均匀交替。',
    ],
    licenseNote: '原创教学曲目（开放教学使用）',
    notes: [
      n('os1', 'G3', 'g/3', 'h', 'G', 0, 'down', 1),
      n('os2', 'G3', 'g/3', 'h', 'G', 0, 'up', 1),
      n('os3', 'D4', 'd/4', 'h', 'D', 0, 'down', 2),
      n('os4', 'D4', 'd/4', 'h', 'D', 0, 'up', 2),
      n('os5', 'A4', 'a/4', 'h', 'A', 0, 'down', 3),
      n('os6', 'A4', 'a/4', 'h', 'A', 0, 'up', 3),
      n('os7', 'E5', 'e/5', 'h', 'E', 0, 'down', 4),
      n('os8', 'E5', 'e/5', 'h', 'E', 0, 'up', 4),
      n('os9', 'E5', 'e/5', 'q', 'E', 0, 'down', 5),
      n('os10', 'A4', 'a/4', 'q', 'A', 0, 'up', 5),
      n('os11', 'D4', 'd/4', 'q', 'D', 0, 'down', 5),
      n('os12', 'G3', 'g/3', 'q', 'G', 0, 'up', 5),
      n('os13', 'D4', 'd/4', 'h', 'D', 0, 'down', 6),
      n('os14', 'A4', 'a/4', 'h', 'A', 0, 'up', 6),
    ],
  },
  {
    id: 'rep-ad-waltz',
    title: 'A 弦与 D 弦交替圆舞曲',
    subtitle: '原创空弦换弦节奏练习 · 3/4 拍强弱律动',
    composer: 'Violin Academy 教研原创',
    stage: 1,
    stageName: '第一阶段：空弦练习与单音',
    difficulty: '启蒙',
    keySignature: 'D',
    keyNameZh: 'D 大调',
    timeSignature: '3/4',
    defaultBpm: 76,
    goal: '掌握最常用的 D 弦与 A 弦丝滑换弦，同时建立 3/4 拍“强-弱-弱”律动感。',
    tips: [
      '中弓区域运弓最省力，换弦时提前微调右肘高度，切忌甩手腕。',
      '最后两小节用均匀长弓收尾，保持余音自然衰减。',
    ],
    licenseNote: '原创教学曲目（开放教学使用）',
    notes: [
      n('ad1', 'D4', 'd/4', 'q', 'D', 0, 'down', 1),
      n('ad2', 'A4', 'a/4', 'q', 'A', 0, 'up', 1),
      n('ad3', 'A4', 'a/4', 'q', 'A', 0, 'down', 1),
      n('ad4', 'D4', 'd/4', 'q', 'D', 0, 'up', 2),
      n('ad5', 'A4', 'a/4', 'q', 'A', 0, 'down', 2),
      n('ad6', 'A4', 'a/4', 'q', 'A', 0, 'up', 2),
      n('ad7', 'A4', 'a/4', 'q', 'A', 0, 'down', 3),
      n('ad8', 'E5', 'e/5', 'q', 'E', 0, 'up', 3),
      n('ad9', 'A4', 'a/4', 'q', 'A', 0, 'down', 3),
      n('ad10', 'D4', 'd/4', 'hd', 'D', 0, 'up', 4),
    ],
  },

  // ============ 第二阶段：第一把位简单旋律 ============
  {
    id: 'rep-twinkle',
    title: '小星星（Twinkle Twinkle Little Star）',
    subtitle: '经典 A 大调第一把位启蒙名曲 · 全球小提琴第一课必学曲',
    composer: '法国传统民谣（公有领域）',
    stage: 2,
    stageName: '第二阶段：第一把位简单旋律',
    difficulty: '初级',
    keySignature: 'A',
    keyNameZh: 'A 大调（3个升号：F# C# G#）',
    timeSignature: '4/4',
    defaultBpm: 80,
    goal: '熟练掌握 A 弦与 E 弦的第一把位 0-1-2-3 指（标准 2-3 指紧靠手型）与稳定中弓分弓。',
    tips: [
      'A 弦上 1 指 B4、2 指 C#5（与 3 指 D5 紧靠）；E 弦上 1 指 F#5。',
      '从 E 弦回落到 A 弦 3 指 D5 时，建议先让 1-2-3 指整体预备落位，音准会稳很多！',
    ],
    licenseNote: '公有领域传统旋律（18 世纪法国民谣）',
    notes: [
      // M1: A A E E
      n('tw1', 'A4', 'a/4', 'q', 'A', 0, 'down', 1),
      n('tw2', 'A4', 'a/4', 'q', 'A', 0, 'up', 1),
      n('tw3', 'E5', 'e/5', 'q', 'E', 0, 'down', 1),
      n('tw4', 'E5', 'e/5', 'q', 'E', 0, 'up', 1),
      // M2: F# F# E(h)
      n('tw5', 'F#5', 'f#/5', 'q', 'E', 1, 'down', 2),
      n('tw6', 'F#5', 'f#/5', 'q', 'E', 1, 'up', 2),
      n('tw7', 'E5', 'e/5', 'h', 'E', 0, 'down', 2),
      // M3: D D C# C#
      n('tw8', 'D5', 'd/5', 'q', 'A', 3, 'up', 3),
      n('tw9', 'D5', 'd/5', 'q', 'A', 3, 'down', 3),
      n('tw10', 'C#5', 'c#/5', 'q', 'A', 2, 'up', 3),
      n('tw11', 'C#5', 'c#/5', 'q', 'A', 2, 'down', 3),
      // M4: B B A(h)
      n('tw12', 'B4', 'b/4', 'q', 'A', 1, 'up', 4),
      n('tw13', 'B4', 'b/4', 'q', 'A', 1, 'down', 4),
      n('tw14', 'A4', 'a/4', 'h', 'A', 0, 'up', 4),
      // M5: E E D D
      n('tw15', 'E5', 'e/5', 'q', 'E', 0, 'down', 5),
      n('tw16', 'E5', 'e/5', 'q', 'E', 0, 'up', 5),
      n('tw17', 'D5', 'd/5', 'q', 'A', 3, 'down', 5),
      n('tw18', 'D5', 'd/5', 'q', 'A', 3, 'up', 5),
      // M6: C# C# B(h)
      n('tw19', 'C#5', 'c#/5', 'q', 'A', 2, 'down', 6),
      n('tw20', 'C#5', 'c#/5', 'q', 'A', 2, 'up', 6),
      n('tw21', 'B4', 'b/4', 'h', 'A', 1, 'down', 6),
      // M7: A A E E
      n('tw22', 'A4', 'a/4', 'q', 'A', 0, 'up', 7),
      n('tw23', 'A4', 'a/4', 'q', 'A', 0, 'down', 7),
      n('tw24', 'E5', 'e/5', 'q', 'E', 0, 'up', 7),
      n('tw25', 'E5', 'e/5', 'q', 'E', 0, 'down', 7),
      // M8: F# F# E(h)
      n('tw26', 'F#5', 'f#/5', 'q', 'E', 1, 'up', 8),
      n('tw27', 'F#5', 'f#/5', 'q', 'E', 1, 'down', 8),
      n('tw28', 'E5', 'e/5', 'h', 'E', 0, 'up', 8),
      // M9: D D C# C#
      n('tw29', 'D5', 'd/5', 'q', 'A', 3, 'down', 9),
      n('tw30', 'D5', 'd/5', 'q', 'A', 3, 'up', 9),
      n('tw31', 'C#5', 'c#/5', 'q', 'A', 2, 'down', 9),
      n('tw32', 'C#5', 'c#/5', 'q', 'A', 2, 'up', 9),
      // M10: B B A(h)
      n('tw33', 'B4', 'b/4', 'q', 'A', 1, 'down', 10),
      n('tw34', 'B4', 'b/4', 'q', 'A', 1, 'up', 10),
      n('tw35', 'A4', 'a/4', 'h', 'A', 0, 'down', 10),
    ],
  },
  {
    id: 'rep-ode-to-joy',
    title: '欢乐颂（Ode to Joy）',
    subtitle: '贝多芬第九交响曲经典主题 · D 大调温暖中音区',
    composer: '路德维希·范·贝多芬（公有领域）',
    stage: 2,
    stageName: '第二阶段：第一把位简单旋律',
    difficulty: '初级',
    keySignature: 'D',
    keyNameZh: 'D 大调（2个升号：F# C#）',
    timeSignature: '4/4',
    defaultBpm: 88,
    goal: '用 D 弦与 A 弦流利演奏级进旋律，体会附点四分音符加八分音符的乐句收束感。',
    tips: [
      '全部音符集中在 D 弦 0-1-2-3 指与 A 弦空弦，左手几乎无需大幅移动。',
      '注意第 4 小节与第 8 小节的附点节奏（1.5 拍 + 0.5 拍），切忌拉成两个平均八分音符。',
    ],
    licenseNote: '公有领域古典名作（Beethoven, 1824）',
    notes: [
      // M1: F# F# G A
      n('oj1', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 1),
      n('oj2', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 1),
      n('oj3', 'G4', 'g/4', 'q', 'D', 3, 'down', 1),
      n('oj4', 'A4', 'a/4', 'q', 'A', 0, 'up', 1),
      // M2: A G F# E
      n('oj5', 'A4', 'a/4', 'q', 'A', 0, 'down', 2),
      n('oj6', 'G4', 'g/4', 'q', 'D', 3, 'up', 2),
      n('oj7', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 2),
      n('oj8', 'E4', 'e/4', 'q', 'D', 1, 'up', 2),
      // M3: D D E F#
      n('oj9', 'D4', 'd/4', 'q', 'D', 0, 'down', 3),
      n('oj10', 'D4', 'd/4', 'q', 'D', 0, 'up', 3),
      n('oj11', 'E4', 'e/4', 'q', 'D', 1, 'down', 3),
      n('oj12', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 3),
      // M4: F#(qd) E(8) E(h)
      n('oj13', 'F#4', 'f#/4', 'qd', 'D', 2, 'down', 4),
      n('oj14', 'E4', 'e/4', '8', 'D', 1, 'up', 4),
      n('oj15', 'E4', 'e/4', 'h', 'D', 1, 'down', 4),
      // M5: F# F# G A
      n('oj16', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 5),
      n('oj17', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 5),
      n('oj18', 'G4', 'g/4', 'q', 'D', 3, 'up', 5),
      n('oj19', 'A4', 'a/4', 'q', 'A', 0, 'down', 5),
      // M6: A G F# E
      n('oj20', 'A4', 'a/4', 'q', 'A', 0, 'up', 6),
      n('oj21', 'G4', 'g/4', 'q', 'D', 3, 'down', 6),
      n('oj22', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 6),
      n('oj23', 'E4', 'e/4', 'q', 'D', 1, 'down', 6),
      // M7: D D E F#
      n('oj24', 'D4', 'd/4', 'q', 'D', 0, 'up', 7),
      n('oj25', 'D4', 'd/4', 'q', 'D', 0, 'down', 7),
      n('oj26', 'E4', 'e/4', 'q', 'D', 1, 'up', 7),
      n('oj27', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 7),
      // M8: E(qd) D(8) D(h)
      n('oj28', 'E4', 'e/4', 'qd', 'D', 1, 'up', 8),
      n('oj29', 'D4', 'd/4', '8', 'D', 0, 'down', 8),
      n('oj30', 'D4', 'd/4', 'h', 'D', 0, 'up', 8),
    ],
  },

  // ============ 第三阶段：音阶与左右手配合 ============
  {
    id: 'rep-d-scale-arpeggio',
    title: 'D 大调上下行音阶与琶音',
    subtitle: '每日必练音准基石 · 左右手同步配合训练',
    composer: '基础教学经典音阶',
    stage: 3,
    stageName: '第三阶段：音阶与左右手配合',
    difficulty: '初阶进阶',
    keySignature: 'D',
    keyNameZh: 'D 大调（F# C#）',
    timeSignature: '4/4',
    defaultBpm: 72,
    goal: '用慢速稳定音阶稳固 D/A 两弦的 2-3 指紧靠手型，通过主和弦琶音建立纯五度与八度音准听觉。',
    tips: [
      '上行时保留前面按好的手指在弦上（保留指法），下行再逐根轻抬，可大幅提升音准稳定性。',
      '到达最高音 D5（A弦3指）时，仔细聆听它是否与空弦 D4 产生明亮的八度共振。',
    ],
    licenseNote: '公共基础音乐训练材料',
    notes: [
      n('ds1', 'D4', 'd/4', 'q', 'D', 0, 'down', 1),
      n('ds2', 'E4', 'e/4', 'q', 'D', 1, 'up', 1),
      n('ds3', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 1),
      n('ds4', 'G4', 'g/4', 'q', 'D', 3, 'up', 1),
      n('ds5', 'A4', 'a/4', 'q', 'A', 0, 'down', 2),
      n('ds6', 'B4', 'b/4', 'q', 'A', 1, 'up', 2),
      n('ds7', 'C#5', 'c#/5', 'q', 'A', 2, 'down', 2),
      n('ds8', 'D5', 'd/5', 'q', 'A', 3, 'up', 2),
      n('ds9', 'D5', 'd/5', 'q', 'A', 3, 'down', 3),
      n('ds10', 'C#5', 'c#/5', 'q', 'A', 2, 'up', 3),
      n('ds11', 'B4', 'b/4', 'q', 'A', 1, 'down', 3),
      n('ds12', 'A4', 'a/4', 'q', 'A', 0, 'up', 3),
      n('ds13', 'G4', 'g/4', 'q', 'D', 3, 'down', 4),
      n('ds14', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 4),
      n('ds15', 'E4', 'e/4', 'q', 'D', 1, 'down', 4),
      n('ds16', 'D4', 'd/4', 'q', 'D', 0, 'up', 4),
      // Arpeggio: D F# A D5 A F# D(h)
      n('ds17', 'D4', 'd/4', 'q', 'D', 0, 'down', 5),
      n('ds18', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 5),
      n('ds19', 'A4', 'a/4', 'q', 'A', 0, 'down', 5),
      n('ds20', 'D5', 'd/5', 'q', 'A', 3, 'up', 5),
      n('ds21', 'A4', 'a/4', 'q', 'A', 0, 'down', 6),
      n('ds22', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 6),
      n('ds23', 'D4', 'd/4', 'h', 'D', 0, 'down', 6),
    ],
  },
  {
    id: 'rep-jingle-bells',
    title: '铃儿响叮当（Jingle Bells）',
    subtitle: '欢快中弓分弓与快速换弦训练 · D 大调副歌',
    composer: '詹姆斯·洛德·皮尔庞特（公有领域）',
    stage: 3,
    stageName: '第三阶段：音阶与左右手配合',
    difficulty: '初阶进阶',
    keySignature: 'D',
    keyNameZh: 'D 大调（F# C#）',
    timeSignature: '4/4',
    defaultBpm: 100,
    goal: '练习明快有弹性的中弓分弓、同音反复节奏以及 D 弦与 A 弦的敏捷切换。',
    tips: [
      '连续三个 F#4 时使用紧凑灵活的中弓分弓，保持每下颗粒清晰。',
      'F#4 跳到 A4 再回到 D4 时注意右臂平面的果断切换。',
    ],
    licenseNote: '公有领域作品（James Lord Pierpont, 1857）',
    notes: [
      // M1: F# F# F#(h)
      n('jb1', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 1),
      n('jb2', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 1),
      n('jb3', 'F#4', 'f#/4', 'h', 'D', 2, 'down', 1),
      // M2: F# F# F#(h)
      n('jb4', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 2),
      n('jb5', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 2),
      n('jb6', 'F#4', 'f#/4', 'h', 'D', 2, 'up', 2),
      // M3: F# A D E
      n('jb7', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 3),
      n('jb8', 'A4', 'a/4', 'q', 'A', 0, 'up', 3),
      n('jb9', 'D4', 'd/4', 'q', 'D', 0, 'down', 3),
      n('jb10', 'E4', 'e/4', 'q', 'D', 1, 'up', 3),
      // M4: F#(w)
      n('jb11', 'F#4', 'f#/4', 'w', 'D', 2, 'down', 4),
      // M5: G G G G
      n('jb12', 'G4', 'g/4', 'q', 'D', 3, 'up', 5),
      n('jb13', 'G4', 'g/4', 'q', 'D', 3, 'down', 5),
      n('jb14', 'G4', 'g/4', 'q', 'D', 3, 'up', 5),
      n('jb15', 'G4', 'g/4', 'q', 'D', 3, 'down', 5),
      // M6: G F# F# F#
      n('jb16', 'G4', 'g/4', 'q', 'D', 3, 'up', 6),
      n('jb17', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 6),
      n('jb18', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 6),
      n('jb19', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 6),
      // M7: A A G E
      n('jb20', 'A4', 'a/4', 'q', 'A', 0, 'up', 7),
      n('jb21', 'A4', 'a/4', 'q', 'A', 0, 'down', 7),
      n('jb22', 'G4', 'g/4', 'q', 'D', 3, 'up', 7),
      n('jb23', 'E4', 'e/4', 'q', 'D', 1, 'down', 7),
      // M8: D(w)
      n('jb24', 'D4', 'd/4', 'w', 'D', 0, 'up', 8),
    ],
  },

  // ============ 第四阶段：连弓、换弦与基础弓法 ============
  {
    id: 'rep-happy-birthday',
    title: '生日快乐（Happy Birthday）',
    subtitle: 'G 大调 3/4 拍 · 练习低 2 指（C5）与柔和连弓',
    composer: '传统旋律（公有领域）',
    stage: 4,
    stageName: '第四阶段：连弓、换弦与基础弓法',
    difficulty: '入门实战',
    keySignature: 'G',
    keyNameZh: 'G 大调（1个升号：F#）',
    timeSignature: '3/4',
    defaultBpm: 84,
    goal: '掌握大跳八度音程（D4 → D5）、A 弦低 2 指 C5（1-2 指贴靠）以及温暖流畅的 3/4 拍歌唱连弓。',
    tips: [
      '特别留意 C5（A 弦低 2 指）必须紧靠 1 指 B4，与前几首 D/A 大调的高 2 指不同！',
      '乐句高潮处从 D4 跃升至 D5（A 弦 3 指）时，先预判弓子移至 A 弦再饱满拉出。',
    ],
    licenseNote: '公有领域传统旋律',
    notes: [
      // M1 (Pickup simplified into 3/4 bar 1): D(8) D(8) E(q) D(q)
      n('hb1', 'D4', 'd/4', '8', 'D', 0, 'up', 1, { slurStart: true, articulation: 'legato' }),
      n('hb2', 'D4', 'd/4', '8', 'D', 0, 'up', 1, { slurEnd: true, articulation: 'legato' }),
      n('hb3', 'E4', 'e/4', 'q', 'D', 1, 'down', 1),
      n('hb4', 'D4', 'd/4', 'q', 'D', 0, 'up', 1),
      // M2: G(q) F#(h)
      n('hb5', 'G4', 'g/4', 'q', 'D', 3, 'down', 2),
      n('hb6', 'F#4', 'f#/4', 'h', 'D', 2, 'up', 2),
      // M3: D(8) D(8) E(q) D(q)
      n('hb7', 'D4', 'd/4', '8', 'D', 0, 'down', 3, { slurStart: true, articulation: 'legato' }),
      n('hb8', 'D4', 'd/4', '8', 'D', 0, 'down', 3, { slurEnd: true, articulation: 'legato' }),
      n('hb9', 'E4', 'e/4', 'q', 'D', 1, 'up', 3),
      n('hb10', 'D4', 'd/4', 'q', 'D', 0, 'down', 3),
      // M4: A(q) G(h)
      n('hb11', 'A4', 'a/4', 'q', 'A', 0, 'up', 4),
      n('hb12', 'G4', 'g/4', 'h', 'D', 3, 'down', 4),
      // M5: D(8) D(8) D5(q) B(q)
      n('hb13', 'D4', 'd/4', '8', 'D', 0, 'up', 5),
      n('hb14', 'D4', 'd/4', '8', 'D', 0, 'up', 5),
      n('hb15', 'D5', 'd/5', 'q', 'A', 3, 'down', 5),
      n('hb16', 'B4', 'b/4', 'q', 'A', 1, 'up', 5),
      // M6: G(q) F#(q) E(q)
      n('hb17', 'G4', 'g/4', 'q', 'D', 3, 'down', 6),
      n('hb18', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 6),
      n('hb19', 'E4', 'e/4', 'q', 'D', 1, 'down', 6),
      // M7: C5(8) C5(8) B(q) G(q)
      n('hb20', 'C5', 'c/5', '8', 'A', 2, 'up', 7),
      n('hb21', 'C5', 'c/5', '8', 'A', 2, 'up', 7),
      n('hb22', 'B4', 'b/4', 'q', 'A', 1, 'down', 7),
      n('hb23', 'G4', 'g/4', 'q', 'D', 3, 'up', 7),
      // M8: A(q) G(h)
      n('hb24', 'A4', 'a/4', 'q', 'A', 0, 'down', 8),
      n('hb25', 'G4', 'g/4', 'h', 'D', 3, 'up', 8),
    ],
  },
  {
    id: 'rep-slur-etude',
    title: '第一把位连弓与换弦练习曲',
    subtitle: '仿沃尔法特风格原创练习曲 · 二音连弓与跨弦流畅度',
    composer: 'Violin Academy 教研原创',
    stage: 4,
    stageName: '第四阶段：连弓、换弦与基础弓法',
    difficulty: '入门实战',
    keySignature: 'G',
    keyNameZh: 'G 大调',
    timeSignature: '4/4',
    defaultBpm: 76,
    goal: '专项训练两音一弓连奏（Legato），做到左手干净落指的同时右手平稳走弓、跨弦不生硬。',
    tips: [
      '每两个音共用半弓，注意两音之间不要停弓。',
      '从 G 弦过渡到 D 弦、再到 A 弦时，保持圆润弧线运动。',
    ],
    licenseNote: '原创教学练习曲（开放教学使用）',
    notes: [
      n('se1', 'G3', 'g/3', 'q', 'G', 0, 'down', 1, { slurStart: true, articulation: 'legato' }),
      n('se2', 'B3', 'b/3', 'q', 'G', 2, 'down', 1, { slurEnd: true, articulation: 'legato' }),
      n('se3', 'D4', 'd/4', 'q', 'D', 0, 'up', 1, { slurStart: true, articulation: 'legato' }),
      n('se4', 'B3', 'b/3', 'q', 'G', 2, 'up', 1, { slurEnd: true, articulation: 'legato' }),
      n('se5', 'D4', 'd/4', 'q', 'D', 0, 'down', 2, { slurStart: true, articulation: 'legato' }),
      n('se6', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 2, { slurEnd: true, articulation: 'legato' }),
      n('se7', 'A4', 'a/4', 'q', 'A', 0, 'up', 2, { slurStart: true, articulation: 'legato' }),
      n('se8', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 2, { slurEnd: true, articulation: 'legato' }),
      n('se9', 'G4', 'g/4', 'q', 'D', 3, 'down', 3, { slurStart: true, articulation: 'legato' }),
      n('se10', 'B4', 'b/4', 'q', 'A', 1, 'down', 3, { slurEnd: true, articulation: 'legato' }),
      n('se11', 'D5', 'd/5', 'q', 'A', 3, 'up', 3, { slurStart: true, articulation: 'legato' }),
      n('se12', 'B4', 'b/4', 'q', 'A', 1, 'up', 3, { slurEnd: true, articulation: 'legato' }),
      n('se13', 'A4', 'a/4', 'q', 'A', 0, 'down', 4),
      n('se14', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 4),
      n('se15', 'G4', 'g/4', 'h', 'D', 3, 'down', 4),
    ],
  },

  // ============ 第五阶段：完整经典入门曲目 ============
  {
    id: 'rep-minuet-g',
    title: 'G 大调小步舞曲（Minuet in G）',
    subtitle: '巴赫笔记簿经典名曲（佩措尔德） · 第一段完整主题',
    composer: '克里斯蒂安·佩措尔德 / 巴赫编录（公有领域）',
    stage: 5,
    stageName: '第五阶段：完整经典入门曲目',
    difficulty: '综合演奏',
    keySignature: 'G',
    keyNameZh: 'G 大调（1个升号：F#）',
    timeSignature: '3/4',
    defaultBpm: 92,
    goal: '综合运用分弓、八分音符流畅级进、A/D/E 三弦灵活转换以及 3/4 拍宫廷舞曲优雅气质。',
    tips: [
      'A 弦 C5 为低 2 指（贴靠 B4），D 弦 F#4 为高 2 指（贴靠 G4）——这是检验 G 大调跨弦手型转换的试金石！',
      '每小节第一拍保持轻盈的舞曲重心，八分音符用轻巧中弓流畅带过。',
    ],
    licenseNote: '公有领域巴洛克经典（Notebook for Anna Magdalena Bach, BWV Anh. 114）',
    notes: [
      // M1: D5(q) G4(8) A4(8) B4(8) C5(8)
      n('mg1', 'D5', 'd/5', 'q', 'A', 3, 'down', 1),
      n('mg2', 'G4', 'g/4', '8', 'D', 3, 'up', 1),
      n('mg3', 'A4', 'a/4', '8', 'A', 0, 'down', 1),
      n('mg4', 'B4', 'b/4', '8', 'A', 1, 'up', 1),
      n('mg5', 'C5', 'c/5', '8', 'A', 2, 'down', 1),
      // M2: D5(q) G4(q) G4(q)
      n('mg6', 'D5', 'd/5', 'q', 'A', 3, 'up', 2),
      n('mg7', 'G4', 'g/4', 'q', 'D', 3, 'down', 2),
      n('mg8', 'G4', 'g/4', 'q', 'D', 3, 'up', 2),
      // M3: E5(q) C5(8) D5(8) E5(8) F#5(8)
      n('mg9', 'E5', 'e/5', 'q', 'E', 0, 'down', 3),
      n('mg10', 'C5', 'c/5', '8', 'A', 2, 'up', 3),
      n('mg11', 'D5', 'd/5', '8', 'A', 3, 'down', 3),
      n('mg12', 'E5', 'e/5', '8', 'E', 0, 'up', 3),
      n('mg13', 'F#5', 'f#/5', '8', 'E', 1, 'down', 3),
      // M4: G5(q) G4(q) G4(q)
      n('mg14', 'G5', 'g/5', 'q', 'E', 2, 'up', 4),
      n('mg15', 'G4', 'g/4', 'q', 'D', 3, 'down', 4),
      n('mg16', 'G4', 'g/4', 'q', 'D', 3, 'up', 4),
      // M5: C5(q) D5(8) C5(8) B4(8) A4(8)
      n('mg17', 'C5', 'c/5', 'q', 'A', 2, 'down', 5),
      n('mg18', 'D5', 'd/5', '8', 'A', 3, 'up', 5),
      n('mg19', 'C5', 'c/5', '8', 'A', 2, 'down', 5),
      n('mg20', 'B4', 'b/4', '8', 'A', 1, 'up', 5),
      n('mg21', 'A4', 'a/4', '8', 'A', 0, 'down', 5),
      // M6: B4(q) C5(8) B4(8) A4(8) G4(8)
      n('mg22', 'B4', 'b/4', 'q', 'A', 1, 'up', 6),
      n('mg23', 'C5', 'c/5', '8', 'A', 2, 'down', 6),
      n('mg24', 'B4', 'b/4', '8', 'A', 1, 'up', 6),
      n('mg25', 'A4', 'a/4', '8', 'A', 0, 'down', 6),
      n('mg26', 'G4', 'g/4', '8', 'D', 3, 'up', 6),
      // M7: F#4(q) G4(8) A4(8) B4(8) G4(8)
      n('mg27', 'F#4', 'f#/4', 'q', 'D', 2, 'down', 7),
      n('mg28', 'G4', 'g/4', '8', 'D', 3, 'up', 7),
      n('mg29', 'A4', 'a/4', '8', 'A', 0, 'down', 7),
      n('mg30', 'B4', 'b/4', '8', 'A', 1, 'up', 7),
      n('mg31', 'G4', 'g/4', '8', 'D', 3, 'down', 7),
      // M8: A4(hd)
      n('mg32', 'A4', 'a/4', 'hd', 'A', 0, 'up', 8),
    ],
  },
  {
    id: 'rep-canon-theme',
    title: 'D 大调卡农（经典抒情主题）',
    subtitle: '帕赫贝尔不朽名作 · 长弓如歌音色与高把位前导第一把位全弦覆盖',
    composer: '约翰·帕赫贝尔（公有领域）',
    stage: 5,
    stageName: '第五阶段：完整经典入门曲目',
    difficulty: '综合演奏',
    keySignature: 'D',
    keyNameZh: 'D 大调（2个升号：F# C#）',
    timeSignature: '4/4',
    defaultBpm: 68,
    goal: '以缓慢深情的长弓拉出如歌旋律，展现稳定的音色控制、柔顺的换弓与优美的乐句呼吸。',
    tips: [
      '速度宁慢勿赶，每个二分音符都要用饱满的弓段从头唱到尾。',
      'E 弦 F#5（1指）和 A 弦 C#5（2指）注意保持稳定柔和的接触点，避免刺耳。',
    ],
    licenseNote: '公有领域巴洛克经典（Johann Pachelbel, c.1680）',
    notes: [
      // M1: F#5(h) E5(h)
      n('cn1', 'F#5', 'f#/5', 'h', 'E', 1, 'down', 1, { articulation: 'legato' }),
      n('cn2', 'E5', 'e/5', 'h', 'E', 0, 'up', 1, { articulation: 'legato' }),
      // M2: D5(h) C#5(h)
      n('cn3', 'D5', 'd/5', 'h', 'A', 3, 'down', 2, { articulation: 'legato' }),
      n('cn4', 'C#5', 'c#/5', 'h', 'A', 2, 'up', 2, { articulation: 'legato' }),
      // M3: B4(h) A4(h)
      n('cn5', 'B4', 'b/4', 'h', 'A', 1, 'down', 3, { articulation: 'legato' }),
      n('cn6', 'A4', 'a/4', 'h', 'A', 0, 'up', 3, { articulation: 'legato' }),
      // M4: B4(h) C#5(h)
      n('cn7', 'B4', 'b/4', 'h', 'A', 1, 'down', 4, { articulation: 'legato' }),
      n('cn8', 'C#5', 'c#/5', 'h', 'A', 2, 'up', 4, { articulation: 'legato' }),
      // M5: D5(q) C#5(q) B4(q) A4(q)
      n('cn9', 'D5', 'd/5', 'q', 'A', 3, 'down', 5),
      n('cn10', 'C#5', 'c#/5', 'q', 'A', 2, 'up', 5),
      n('cn11', 'B4', 'b/4', 'q', 'A', 1, 'down', 5),
      n('cn12', 'A4', 'a/4', 'q', 'A', 0, 'up', 5),
      // M6: G4(q) F#4(q) G4(q) E4(q)
      n('cn13', 'G4', 'g/4', 'q', 'D', 3, 'down', 6),
      n('cn14', 'F#4', 'f#/4', 'q', 'D', 2, 'up', 6),
      n('cn15', 'G4', 'g/4', 'q', 'D', 3, 'down', 6),
      n('cn16', 'E4', 'e/4', 'q', 'D', 1, 'up', 6),
      // M7: D4(h) F#4(h)
      n('cn17', 'D4', 'd/4', 'h', 'D', 0, 'down', 7, { articulation: 'legato' }),
      n('cn18', 'F#4', 'f#/4', 'h', 'D', 2, 'up', 7, { articulation: 'legato' }),
      // M8: A4(h) D5(h)
      n('cn19', 'A4', 'a/4', 'h', 'A', 0, 'down', 8, { articulation: 'legato' }),
      n('cn20', 'D5', 'd/5', 'h', 'A', 3, 'up', 8, { articulation: 'legato' }),
    ],
  },
];
