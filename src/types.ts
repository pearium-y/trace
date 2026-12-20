export type Frequency = 'daily' | 'weekly';
export type GoalType = 'none' | 'count' | 'duration';

/** 调色板（习惯专属色 / 标签色 / 项目色共用） */
export type PaletteColor = 'seal' | 'ochre' | 'bamboo' | 'indigo' | 'wisteria' | 'ink';

export type Lang = 'zh' | 'en';

export interface Project {
  id: string;
  name: string;
  emoji: string;
  color: PaletteColor;
  createdAt: string;
  /** 默认项目不可删除 */
  builtin?: boolean;
}

export interface Tag {
  id: string;
  projectId: string;
  name: string;
  color: PaletteColor;
}

export interface Habit {
  id: string;
  projectId: string;
  name: string;
  emoji: string;
  color: PaletteColor;
  tagIds: string[];
  /** 习惯备注 */
  notes?: string;
  frequency: Frequency;
  goalType: GoalType;
  /** count: 次; duration: 分钟; none: 0 */
  target: number;
  /** YYYY-MM-DD，统计起算日 */
  createdAt: string;
}

export interface DayRecord {
  value: number;
  note?: string;
  updatedAt: number;
}

/** 便签墙上的便签 */
export interface StickyNote {
  id: string;
  text: string;
  color: PaletteColor;
  createdAt: string;
  updatedAt: number;
  /** 是否每天提醒 */
  remind: boolean;
  /** 关联的习惯 */
  habitId?: string;
  /** 最近一次查看提醒的日期（YYYY-MM-DD），用于每日小红点 */
  lastViewedDate?: string;
}

/** habitId -> date(YYYY-MM-DD) -> record */
export type RecordMap = Record<string, Record<string, DayRecord>>;

/** 可本地化文本：内置复盘模板按当前语言展示，自定义模板为普通字符串 */
export type LText = string | { zh: string; en: string };

/** 复盘题型：评分滑块 / 文字 / 单选 */
export type ReviewQuestionType = 'rating' | 'text' | 'choice';

export interface ReviewQuestion {
  id: string;
  type: ReviewQuestionType;
  prompt: LText;
  /** 单选选项 */
  options?: LText[];
  /** 评分两端提示（默认 1–5 分） */
  minLabel?: LText;
  maxLabel?: LText;
  placeholder?: LText;
}

export interface ReviewTemplate {
  id: string;
  name: LText;
  emoji: string;
  description?: LText;
  color: PaletteColor;
  questions: ReviewQuestion[];
  createdAt: string;
  /** 内置模板不可编辑或删除 */
  builtin?: boolean;
}

export interface ReviewAnswer {
  questionId: string;
  type: ReviewQuestionType;
  prompt: LText;
  rating?: number;
  text?: string;
  choice?: string;
}

/** 填写复盘时自动记录的本周数据快照 */
export interface ReviewSnapshot {
  /** 周一 */
  weekStart: string;
  /** 本周截止日期（填写当天） */
  weekEnd: string;
  filledAt: string;
  elapsedDays: number;
  habitCount: number;
  /** 本周至少完成过一次的习惯数 */
  doneHabits: number;
  dueItems: number;
  metItems: number;
  /** 完成率 0..1 */
  rate: number;
  recordedDays: number;
}

export interface Review {
  id: string;
  /** 填写时所在项目；null = 全部项目 */
  projectId: string | null;
  templateId: string;
  templateName: LText;
  templateEmoji: string;
  /** 本次复盘对应的周（周一） */
  weekStart: string;
  filledAt: string;
  createdAt: number;
  answers: ReviewAnswer[];
  snapshot: ReviewSnapshot;
}

export interface DB {
  version: 2;
  projects: Project[];
  tags: Tag[];
  habits: Habit[];
  records: RecordMap;
  /** 便签墙功能开关 */
  notesEnabled: boolean;
  notes: StickyNote[];
  /** 快排功能开关 */
  rushEnabled: boolean;
  /** 自定义复盘模板（内置模板由代码提供） */
  reviewTemplates: ReviewTemplate[];
  /** 复盘记录 */
  reviews: Review[];
  /** null = 全部项目汇总 */
  activeProjectId: string | null;
  lang: Lang;
}

export interface ExportPayload {
  app: 'trace';
  version: 2;
  exportedAt: string;
  projects: Project[];
  tags: Tag[];
  habits: Habit[];
  records: RecordMap;
  notesEnabled?: boolean;
  notes?: StickyNote[];
  rushEnabled?: boolean;
  reviewTemplates?: ReviewTemplate[];
  reviews?: Review[];
  lang: Lang;
}
