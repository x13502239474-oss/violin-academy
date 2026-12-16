import type { BowArticulation, StringId } from '../types';

export interface BowingLesson {
  id: string;
  part: 1 | 2 | 3;
  partTitle: string;
  name: string;
  enName: string;
  symbol?: string;
  bowSegment: '全弓' | '中弓' | '下半弓' | '上半弓' | '弓根至中弓' | '中下弓平衡点';
  articulation: BowArticulation;
  speedDesc: string;
  weightDesc: string;
  contactPointDesc: string;
  principle: string;
  correctCues: string[];
  commonMistakes: string[];
  exerciseDesc: string;
  demoSequence: {
    note: string;
    stringId: StringId;
    durationSec: number;
    bow: 'down' | 'up';
    articulation: BowArticulation;
  }[];
  animationStyle: 'long' | 'detache' | 'legato' | 'staccato' | 'spiccato' | 'ricochet';
}

export const BOWING_LESSONS: BowingLesson[] = [
  // 第一部分：空弦练习
  {
    id: 'bow-open-long',
    part: 1,
    partTitle: '第一部分：空弦练习',
    name: '四弦空弦长弓（下弓 ∏ 与上弓 V）',
    enName: 'Open Strings & Whole Bow',
    symbol: '∏ / V',
    bowSegment: '全弓',
    articulation: 'detache',
    speedDesc: '均匀恒定（每弓 4 拍）',
    weightDesc: '自然放松垂落的臂重',
    contactPointDesc: '琴马与指板正中（中央通道）',
    principle: '零基础最核心的每日热身。不按左手，将 100% 注意力放在“弓毛与琴马始终保持平行”、音色从弓根到弓尖一样饱满稳定。下弓（∏）从弓根向弓尖拉动，上弓（V）从弓尖推回弓根。',
    correctCues: [
      '拉动 G、D、A、E 不同琴弦时，整个右大臂平面随之升降（G 弦最高，E 弦最低），绝不只靠折手腕够弦。',
      '下半弓靠大臂主导，中弓到弓尖转为前臂打开并微微前推，保持弓杆笔直走线。',
      '拉满整根弓，听到持续均匀的共鸣，没有忽强忽弱的“肚子音”。',
    ],
    commonMistakes: [
      '拉到弓尖时右肘往后缩，导致弓尖滑向指板歪斜。',
      '右手食指和拇指死死捏紧弓杆，声音干瘪发紧。',
      '换弦时碰到相邻琴弦发出双重杂音。',
    ],
    exerciseDesc: '跟随节拍器 60 BPM，在 G → D → A → E 四根空弦上各拉 4 拍下弓 + 4 拍上弓，对着镜子观察弓毛是否始终平行琴马。',
    demoSequence: [
      { note: 'G3', stringId: 'G', durationSec: 1.4, bow: 'down', articulation: 'detache' },
      { note: 'D4', stringId: 'D', durationSec: 1.4, bow: 'up', articulation: 'detache' },
      { note: 'A4', stringId: 'A', durationSec: 1.4, bow: 'down', articulation: 'detache' },
      { note: 'E5', stringId: 'E', durationSec: 1.4, bow: 'up', articulation: 'detache' },
    ],
    animationStyle: 'long',
  },
  // 第二部分：基础弓法
  {
    id: 'bow-detache',
    part: 2,
    partTitle: '第二部分：基础弓法',
    name: '分弓（Détaché）',
    enName: 'Détaché',
    symbol: '∏ V ∏ V',
    bowSegment: '中弓',
    articulation: 'detache',
    speedDesc: '中等均衡，一音一弓',
    weightDesc: '稳定贴弦，换弓不重压',
    contactPointDesc: '中央通道偏琴马侧',
    principle: '小提琴最常用、最基础的弓法——每个音符独立换一次弓向（一下一上），但音与音之间**饱满衔接、没有明显停顿缝隙**，就像连贯流畅的说话。',
    correctCues: [
      '以右前臂肘关节为轴顺畅摆动，大臂保持相对稳定。',
      '换弓瞬间右手手指与手腕顺势产生微小柔性缓冲，消除“咔哒”换弓噪音。',
      '上下弓长度保持一致，避免越拉越偏向弓尖或弓根。',
    ],
    commonMistakes: [
      '把分弓拉成每个音中间都停顿断开（那是顿弓，不是分弓）。',
      '大臂剧烈甩动导致速度提不上去且声音晃动。',
    ],
    exerciseDesc: '在 A 弦和 D 弦中弓区域拉奏四分音符与八分音符交替（如《小星星》节奏），确保每一下与每一下音量相等。',
    demoSequence: [
      { note: 'A4', stringId: 'A', durationSec: 0.52, bow: 'down', articulation: 'detache' },
      { note: 'B4', stringId: 'A', durationSec: 0.52, bow: 'up', articulation: 'detache' },
      { note: 'C#5', stringId: 'A', durationSec: 0.52, bow: 'down', articulation: 'detache' },
      { note: 'D5', stringId: 'A', durationSec: 0.52, bow: 'up', articulation: 'detache' },
      { note: 'C#5', stringId: 'A', durationSec: 0.52, bow: 'down', articulation: 'detache' },
      { note: 'B4', stringId: 'A', durationSec: 0.52, bow: 'up', articulation: 'detache' },
      { note: 'A4', stringId: 'A', durationSec: 0.9, bow: 'down', articulation: 'detache' },
    ],
    animationStyle: 'detache',
  },
  {
    id: 'bow-legato',
    part: 2,
    partTitle: '第二部分：基础弓法',
    name: '连弓（Legato）与弓段分配',
    enName: 'Legato & Bow Division',
    symbol: '⌒',
    bowSegment: '全弓',
    articulation: 'legato',
    speedDesc: '按连线内音数平均规划弓长',
    weightDesc: '连贯柔和、无突兀起伏',
    contactPointDesc: '中央通道（换弦时圆滑过渡）',
    principle: '乐谱上用弧线（连音线）括起的若干音符，用**同一方向的一弓**连贯拉完。小提琴如歌般（Cantabile）的迷人质感很大程度上来自优美的连弓。',
    correctCues: [
      '提前规划弓段：一弓拉 2 个四分音符就每音占半弓；一弓拉 4 个音就每音占四分之一弓，切忌前两个音就把弓用完！',
      '右手继续匀速走弓，左手干净利落抬落指，做到“右手如流水，左手如打字”。',
      '连弓跨弦时右臂提前贴近目标弦平面，圆润滚过，避免出现生硬棱角。',
    ],
    commonMistakes: [
      '左手每次换指时右手不自觉停顿或猛然加速，把连弓拉成“波浪颤音”。',
      '弓段分配不均，最后一个音挤在弓尖没弓可拉。',
    ],
    exerciseDesc: '练习 D 大调音阶：先二音一弓，再四音一弓，用眼睛把弓杆分成等份检验是否均匀。',
    demoSequence: [
      { note: 'D4', stringId: 'D', durationSec: 0.65, bow: 'down', articulation: 'legato' },
      { note: 'E4', stringId: 'D', durationSec: 0.65, bow: 'down', articulation: 'legato' },
      { note: 'F#4', stringId: 'D', durationSec: 0.65, bow: 'up', articulation: 'legato' },
      { note: 'G4', stringId: 'D', durationSec: 0.65, bow: 'up', articulation: 'legato' },
      { note: 'A4', stringId: 'A', durationSec: 1.2, bow: 'down', articulation: 'legato' },
    ],
    animationStyle: 'legato',
  },
  {
    id: 'bow-martele',
    part: 2,
    partTitle: '第二部分：基础弓法',
    name: '顿弓（Martelé）与换弓控制',
    enName: 'Martelé / Staccato',
    symbol: '• / >',
    bowSegment: '上半弓',
    articulation: 'staccato',
    speedDesc: '发声前蓄力 → 爆发快速出弓 → 立即停止',
    weightDesc: '起音瞬间食指轻压咬弦，出弓即刻卸压',
    contactPointDesc: '偏靠近琴马的稳定通道',
    principle: '顿弓（法语意为“锤击”）的特点是**每个音都有清脆干净的“咬字”起音，音与音之间留有清晰停顿，但弓毛始终贴在琴弦上不离弦**。它是训练右手食指发力与瞬间释放的最佳基本功。',
    correctCues: [
      '三步骤循环：压弦咬住（不发声）→ 瞬间加速拉出并松压（清脆出声）→ 稳稳停弓在弦上。',
      '听觉检验：起音像清脆的“嗒”字，尾音自然带有一点共鸣余韵，不刺耳、不刮弦。',
    ],
    commonMistakes: [
      '全过程一直死压不放松，拉出粗糙难听的“嘎吱”噪音。',
      '停弓时把弓子抬离琴弦（顿弓要求贴弦停止）。',
    ],
    exerciseDesc: '在 A 弦上半弓练习 4 个下上交替顿弓，每音之间停顿半拍，体会“咬—放—停”的手指触感。',
    demoSequence: [
      { note: 'A4', stringId: 'A', durationSec: 0.45, bow: 'down', articulation: 'staccato' },
      { note: 'A4', stringId: 'A', durationSec: 0.45, bow: 'up', articulation: 'staccato' },
      { note: 'B4', stringId: 'A', durationSec: 0.45, bow: 'down', articulation: 'staccato' },
      { note: 'C#5', stringId: 'A', durationSec: 0.45, bow: 'up', articulation: 'staccato' },
      { note: 'D5', stringId: 'A', durationSec: 0.7, bow: 'down', articulation: 'staccato' },
    ],
    animationStyle: 'staccato',
  },
  // 第三部分：进阶弓法
  {
    id: 'bow-spiccato',
    part: 3,
    partTitle: '第三部分：进阶弓法',
    name: '跳弓（Spiccato）',
    enName: 'Spiccato',
    symbol: '• (离弦)',
    bowSegment: '中下弓平衡点',
    articulation: 'spiccato',
    speedDesc: '轻快短促的 U 形弧线擦弦',
    weightDesc: '借助弓杆自身弹性，手指柔韧控制',
    contactPointDesc: '中央通道（平衡点位置）',
    principle: '跳弓是一种**主动离弦**的弹性弓法：在弓杆最富弹性的“平衡点”（中弓略偏弓根处），弓毛以极小的弧线轻落擦过琴弦并借反作用力弹起，发出颗粒晶莹、轻盈跳跃的音色。',
    correctCues: [
      '先找到你的琴弓平衡点（通常距弓根约 1/3 处），在此处上下轻拍感受自然回弹。',
      '运弓轨迹是扁平的微笑弧线（U 形），横向“擦”出声音，而不是垂直“砸”向琴弦。',
      '右手手指像柔软的弹簧吸收与引导弹性，手腕绝不可僵硬。',
    ],
    commonMistakes: [
      '垂直往下砸弦，发出全是木头敲击声而没有乐音核心。',
      '在太靠弓尖的位置强行做跳弓，缺乏弹性支撑导致失控。',
    ],
    exerciseDesc: '先在 A 弦平衡点上做极小幅度的快速贴弦小分弓，逐渐放松手指让弓杆自然微微跳起。',
    demoSequence: [
      { note: 'A4', stringId: 'A', durationSec: 0.28, bow: 'down', articulation: 'spiccato' },
      { note: 'A4', stringId: 'A', durationSec: 0.28, bow: 'up', articulation: 'spiccato' },
      { note: 'B4', stringId: 'A', durationSec: 0.28, bow: 'down', articulation: 'spiccato' },
      { note: 'B4', stringId: 'A', durationSec: 0.28, bow: 'up', articulation: 'spiccato' },
      { note: 'C#5', stringId: 'A', durationSec: 0.28, bow: 'down', articulation: 'spiccato' },
      { note: 'D5', stringId: 'A', durationSec: 0.28, bow: 'up', articulation: 'spiccato' },
      { note: 'E5', stringId: 'E', durationSec: 0.45, bow: 'down', articulation: 'spiccato' },
    ],
    animationStyle: 'spiccato',
  },
  {
    id: 'bow-slurred-staccato',
    part: 3,
    partTitle: '第三部分：进阶弓法',
    name: '连顿弓（Slurred Staccato）与断弓',
    enName: 'Slurred Staccato',
    symbol: '⌒ + • • •',
    bowSegment: '上半弓',
    articulation: 'staccato',
    speedDesc: '同一弓向内连续短促顿停',
    weightDesc: '食指规律点压与瞬时释放',
    contactPointDesc: '靠近琴马中上段',
    principle: '连顿弓（也称一弓断弓）是在**同一个运弓方向（通常是上弓）内，连续奏出多个短促断开的颗粒音**。它是顿弓与连弓的结合体，在古典协奏曲与进阶练习曲中极为常见。',
    correctCues: [
      '从两音一弓的慢速上弓连顿开始，每音之间清晰停顿不离弦。',
      '确保上弓推动时整个右臂顺势平稳左送，不要在原位干蹭。',
    ],
    commonMistakes: [
      '弓子走得太快，拉完两个音就顶到弓根没空间了。',
      '手臂紧绷抖动，节奏变得忽快忽慢。',
    ],
    exerciseDesc: '以一弓 2 音 → 3 音 → 4 音阶梯练习上弓连顿，先求节奏绝对均匀，再逐步提速。',
    demoSequence: [
      { note: 'D5', stringId: 'A', durationSec: 0.34, bow: 'up', articulation: 'staccato' },
      { note: 'C#5', stringId: 'A', durationSec: 0.34, bow: 'up', articulation: 'staccato' },
      { note: 'B4', stringId: 'A', durationSec: 0.34, bow: 'up', articulation: 'staccato' },
      { note: 'A4', stringId: 'A', durationSec: 0.55, bow: 'down', articulation: 'detache' },
    ],
    animationStyle: 'staccato',
  },
  {
    id: 'bow-ricochet',
    part: 3,
    partTitle: '第三部分：进阶弓法',
    name: '抛弓（Ricochet）与弓段控制',
    enName: 'Ricochet & Bow Control',
    symbol: '∏ ⌒ • • •',
    bowSegment: '上半弓',
    articulation: 'spiccato',
    speedDesc: '单次投落借自然重力连弹 2–4 下',
    weightDesc: '仅靠初始投落动量，严禁手指强压',
    contactPointDesc: '中上弓高弹性区',
    principle: '抛弓是将琴弓从离弦约 2–3 厘米处沿下弓方向轻盈“抛落”到琴弦上，利用弓杆物理弹性自动连续弹跳出 2 至 4 个清脆均匀的音符（如同拍皮球自然回弹），是极具戏剧效果的炫技弓法。',
    correctCues: [
      '先在单音空弦上练习“一抛两跳”（下弓 2 音），体会完全松手让弓子自己跳的感觉。',
      '弓杆略微放平让全部弓毛接触琴弦，可获得更稳定的回弹节奏。',
      '不同弓段控制总原则：弓根有力控稳靠小指，中弓灵活最通用，弓尖轻巧靠食指轻扶。',
    ],
    commonMistakes: [
      '试图用手腕一颗一颗去“数着砸”，破坏了弓杆自然回弹频率。',
      '在太靠弓根处抛弓导致跳不起来。',
    ],
    exerciseDesc: '入门阶段重在理解抛弓的物理原理与听辨效果，待中弓分弓、连弓和跳弓稳固后再系统训练。',
    demoSequence: [
      { note: 'E5', stringId: 'E', durationSec: 0.19, bow: 'down', articulation: 'spiccato' },
      { note: 'E5', stringId: 'E', durationSec: 0.19, bow: 'down', articulation: 'spiccato' },
      { note: 'E5', stringId: 'E', durationSec: 0.19, bow: 'down', articulation: 'spiccato' },
      { note: 'A4', stringId: 'A', durationSec: 0.55, bow: 'up', articulation: 'detache' },
    ],
    animationStyle: 'ricochet',
  },
];
