import type { ReviewTemplate } from './types';

/**
 * 内置每周复盘模板。
 * 围绕「本周做了什么 / 没做什么 / 下周怎么改进」设计，题型保持简单：
 * 1–5 评分滑块、单选、文字。
 */
export const BUILTIN_REVIEW_TEMPLATES: ReviewTemplate[] = [
  {
    id: 'builtin-weekly-standard',
    emoji: '🪞',
    color: 'seal',
    builtin: true,
    createdAt: '2000-01-01',
    name: { zh: '每周标准复盘', en: 'Weekly Standard Review' },
    description: {
      zh: '回顾本周做成了什么、卡在哪里，并定下下周的改进。',
      en: 'Look back at what got done, where you got stuck, and set next week’s improvements.',
    },
    questions: [
      {
        id: 'std-overall',
        type: 'rating',
        prompt: { zh: '本周整体状态如何？', en: 'How was your overall state this week?' },
        minLabel: { zh: '很糟', en: 'Rough' },
        maxLabel: { zh: '很好', en: 'Great' },
      },
      {
        id: 'std-done',
        type: 'text',
        prompt: {
          zh: '本周做得最好的事情是什么？（写 1–3 件）',
          en: 'What went best this week? (List 1–3 things)',
        },
        placeholder: {
          zh: '例如：坚持早起 5 天、完成了报告初稿…',
          en: 'e.g. Woke up early 5 days, finished the report draft…',
        },
      },
      {
        id: 'std-missed',
        type: 'text',
        prompt: {
          zh: '有哪些计划没有完成？最主要是因为什么？',
          en: 'Which plans were not completed? What was the main reason?',
        },
        placeholder: {
          zh: '例如：周三周四的跑步没做，因为加班太累…',
          en: 'e.g. Missed runs on Wed and Thu because of late work…',
        },
      },
      {
        id: 'std-blocker',
        type: 'choice',
        prompt: { zh: '本周最大的阻碍是？', en: 'What was the biggest obstacle this week?' },
        options: [
          { zh: '时间不够', en: 'Not enough time' },
          { zh: '精力不足', en: 'Low energy' },
          { zh: '计划排太满', en: 'Overplanned' },
          { zh: '拖延', en: 'Procrastination' },
          { zh: '外部打扰', en: 'Interruptions' },
          { zh: '没有明显阻碍', en: 'No major obstacle' },
        ],
      },
      {
        id: 'std-discipline',
        type: 'rating',
        prompt: {
          zh: '本周计划执行的稳定性如何？',
          en: 'How consistent were you in following your plans?',
        },
        minLabel: { zh: '经常中断', en: 'Often broke off' },
        maxLabel: { zh: '稳定执行', en: 'Very consistent' },
      },
      {
        id: 'std-improve',
        type: 'text',
        prompt: {
          zh: '下周准备怎么改进？（只写 1–2 条，越具体越好）',
          en: 'How will you improve next week? (1–2 concrete changes)',
        },
        placeholder: {
          zh: '例如：把跑步改到早上，前一天晚上准备好衣服…',
          en: 'e.g. Move runs to the morning and lay out clothes the night before…',
        },
      },
    ],
  },
  {
    id: 'builtin-procrastination',
    emoji: '🧭',
    color: 'ochre',
    builtin: true,
    createdAt: '2000-01-01',
    name: { zh: '拖延与执行力复盘', en: 'Procrastination & Execution Review' },
    description: {
      zh: '找出最容易拖延的时段和事情，想办法降低开始难度。',
      en: 'Spot when and what you delay most, and make starting easier.',
    },
    questions: [
      {
        id: 'proc-on-time',
        type: 'rating',
        prompt: {
          zh: '本周有多少计划是按时完成的？',
          en: 'How many plans were completed on time this week?',
        },
        minLabel: { zh: '几乎没有', en: 'Almost none' },
        maxLabel: { zh: '基本按时', en: 'Mostly on time' },
      },
      {
        id: 'proc-period',
        type: 'choice',
        prompt: {
          zh: '本周最容易拖延的时段是？',
          en: 'When did you procrastinate most this week?',
        },
        options: [
          { zh: '早晨', en: 'Morning' },
          { zh: '下午', en: 'Afternoon' },
          { zh: '晚上', en: 'Evening' },
          { zh: '说不清', en: 'Not sure' },
        ],
      },
      {
        id: 'proc-delay',
        type: 'text',
        prompt: {
          zh: '哪件事拖得最久？当时卡在哪里？',
          en: 'What was delayed the longest? What got in the way?',
        },
        placeholder: {
          zh: '例如：周报拖到最后一刻，因为不知道从哪开始…',
          en: 'e.g. Put off the weekly report until the last minute because I didn’t know where to start…',
        },
      },
      {
        id: 'proc-satisfaction',
        type: 'rating',
        prompt: {
          zh: '对自己本周执行力的满意程度？',
          en: 'How satisfied are you with your follow-through this week?',
        },
        minLabel: { zh: '不满意', en: 'Unsatisfied' },
        maxLabel: { zh: '很满意', en: 'Very satisfied' },
      },
      {
        id: 'proc-friction',
        type: 'text',
        prompt: {
          zh: '下周可以怎样降低开始难度？',
          en: 'How can you make starting easier next week?',
        },
        placeholder: {
          zh: '例如：拆成 10 分钟的小步骤、提前放好资料、设提醒…',
          en: 'e.g. Break it into 10-minute steps, prepare materials in advance, set reminders…',
        },
      },
      {
        id: 'proc-first',
        type: 'text',
        prompt: {
          zh: '下周想优先完成的一件事是什么？',
          en: 'What is the one thing you want to finish first next week?',
        },
        placeholder: {
          zh: '只写一件最想推进的事…',
          en: 'Name just one priority…',
        },
      },
    ],
  },
  {
    id: 'builtin-time-energy',
    emoji: '🌿',
    color: 'bamboo',
    builtin: true,
    createdAt: '2000-01-01',
    name: { zh: '时间与精力复盘', en: 'Time & Energy Review' },
    description: {
      zh: '留意精力高低与时间去向，把时间放到真正重要的事上。',
      en: 'Notice your energy and where time went, then spend it on what matters.',
    },
    questions: [
      {
        id: 'energy-level',
        type: 'rating',
        prompt: { zh: '本周整体精力状态如何？', en: 'How was your overall energy this week?' },
        minLabel: { zh: '精疲力尽', en: 'Drained' },
        maxLabel: { zh: '精力充沛', en: 'Energetic' },
      },
      {
        id: 'energy-peak',
        type: 'choice',
        prompt: {
          zh: '精力最充沛的时段是？',
          en: 'When were you most energetic?',
        },
        options: [
          { zh: '清晨', en: 'Early morning' },
          { zh: '上午', en: 'Morning' },
          { zh: '下午', en: 'Afternoon' },
          { zh: '夜晚', en: 'Night' },
        ],
      },
      {
        id: 'energy-time-satisfaction',
        type: 'rating',
        prompt: {
          zh: '对本周时间安排的满意程度？',
          en: 'How satisfied are you with how you spent your time?',
        },
        minLabel: { zh: '不满意', en: 'Unsatisfied' },
        maxLabel: { zh: '很满意', en: 'Very satisfied' },
      },
      {
        id: 'energy-drain-gain',
        type: 'text',
        prompt: {
          zh: '什么最消耗精力？什么让你有成就感？',
          en: 'What drained your energy most? What gave you a sense of achievement?',
        },
        placeholder: {
          zh: '例如：长时间开会很累；晚上读书很有收获…',
          en: 'e.g. Long meetings were exhausting; reading at night felt rewarding…',
        },
      },
      {
        id: 'energy-adjust',
        type: 'text',
        prompt: {
          zh: '下周想减少什么、增加什么？',
          en: 'What will you do less of and more of next week?',
        },
        placeholder: {
          zh: '例如：减少睡前刷手机，增加 20 分钟散步…',
          en: 'e.g. Less phone time before bed, more 20-minute walks…',
        },
      },
    ],
  },
  {
    id: 'builtin-habit',
    emoji: '🌱',
    color: 'indigo',
    builtin: true,
    createdAt: '2000-01-01',
    name: { zh: '习惯坚持复盘', en: 'Habit Consistency Review' },
    description: {
      zh: '看清哪些习惯坚持住了、哪些中断了，并调整到更容易坚持。',
      en: 'See which habits held up and which broke, then adjust them to be easier to keep.',
    },
    questions: [
      {
        id: 'habit-satisfaction',
        type: 'rating',
        prompt: {
          zh: '对本周习惯完成情况的满意程度？',
          en: 'How satisfied are you with your habit completion this week?',
        },
        minLabel: { zh: '不满意', en: 'Unsatisfied' },
        maxLabel: { zh: '很满意', en: 'Very satisfied' },
      },
      {
        id: 'habit-break-reason',
        type: 'choice',
        prompt: {
          zh: '习惯中断最常见的原因是？',
          en: 'What most often caused a habit to break?',
        },
        options: [
          { zh: '忘记了', en: 'Forgot' },
          { zh: '太忙', en: 'Too busy' },
          { zh: '太累', en: 'Too tired' },
          { zh: '目标定太高', en: 'Goal too high' },
          { zh: '缺少固定触发点', en: 'No fixed cue' },
          { zh: '没有中断', en: 'No breaks' },
        ],
      },
      {
        id: 'habit-best',
        type: 'text',
        prompt: {
          zh: '哪个习惯坚持得最好？是什么帮到了你？',
          en: 'Which habit held up best? What helped you keep it?',
        },
        placeholder: {
          zh: '例如：每天喝水坚持得最好，因为水杯就放在桌上…',
          en: 'e.g. Drinking water worked best because the bottle sits on my desk…',
        },
      },
      {
        id: 'habit-hardest',
        type: 'text',
        prompt: {
          zh: '哪个习惯最难坚持？可以把目标或做法调整成什么样？',
          en: 'Which habit was hardest to keep? How could you adjust the goal or approach?',
        },
        placeholder: {
          zh: '例如：跑步太难，改成每周两次、每次 15 分钟…',
          en: 'e.g. Running is hard; try twice a week for 15 minutes instead…',
        },
      },
      {
        id: 'habit-small-change',
        type: 'text',
        prompt: {
          zh: '下周只做一个小改变，会是什么？',
          en: 'If you make just one small change next week, what will it be?',
        },
        placeholder: {
          zh: '小到几乎不会失败的那种…',
          en: 'Something so small it’s hard to fail…',
        },
      },
    ],
  },
];
