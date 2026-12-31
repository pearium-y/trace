import type {
  DB,
  DayRecord,
  ExportPayload,
  Habit,
  Lang,
  LText,
  PaletteColor,
  Project,
  Review,
  ReviewAnswer,
  ReviewQuestion,
  ReviewSnapshot,
  ReviewTemplate,
  StickyNote,
  Tag,
} from './types';

export const DB_KEY = 'trace-data-v2';
export const LEGACY_KEY = 'trace-data-v1';
/** 无法解析的本地数据备份键，避免被默认数据直接覆盖 */
export const RECOVERY_KEY = 'trace-data-v2-recovery';

export const DEFAULT_PROJECT_ID = 'project-default';
const COLORS: PaletteColor[] = ['seal', 'ochre', 'bamboo', 'indigo', 'wisteria', 'ink'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

export function detectLang(): Lang {
  try {
    return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'zh';
  }
}

export function makeDefaultProject(): Project {
  return {
    id: DEFAULT_PROJECT_ID,
    name: '默认项目',
    emoji: '🗂️',
    color: 'ink',
    createdAt: '2000-01-01',
    builtin: true,
  };
}

export function createDefaultDB(lang: Lang = detectLang()): DB {
  const project = makeDefaultProject();
  return {
    version: 2,
    projects: [project],
    tags: [],
    habits: [],
    records: {},
    notesEnabled: false,
    notes: [],
    rushEnabled: false,
    reviewTemplates: [],
    reviews: [],
    activeProjectId: project.id,
    lang,
  };
}

function parseProject(x: unknown): Project | null {
  if (!isObj(x)) return null;
  const { id, name, emoji, color, createdAt, builtin } = x;
  if (typeof id !== 'string' || !id) return null;
  if (typeof name !== 'string') return null;
  if (typeof emoji !== 'string') return null;
  if (typeof color !== 'string' || !COLORS.includes(color as PaletteColor)) return null;
  if (typeof createdAt !== 'string' || !DATE_RE.test(createdAt)) return null;
  return {
    id,
    name,
    emoji,
    color: color as PaletteColor,
    createdAt,
    builtin: builtin === true,
  };
}

function parseTag(x: unknown): Tag | null {
  if (!isObj(x)) return null;
  const { id, projectId, name, color } = x;
  if (typeof id !== 'string' || !id) return null;
  if (typeof projectId !== 'string' || !projectId) return null;
  if (typeof name !== 'string') return null;
  if (typeof color !== 'string' || !COLORS.includes(color as PaletteColor)) return null;
  return {
    id,
    projectId,
    name,
    color: color as PaletteColor,
  };
}

function parseHabit(x: unknown): Habit | null {
  if (!isObj(x)) return null;
  const { id, projectId, name, emoji, color, frequency, goalType, target, createdAt, tagIds, notes } = x;
  if (typeof id !== 'string' || typeof name !== 'string' || typeof emoji !== 'string') return null;
  if (typeof projectId !== 'string') return null;
  if (typeof color !== 'string' || !COLORS.includes(color as PaletteColor)) return null;
  if (frequency !== 'daily' && frequency !== 'weekly') return null;
  if (goalType !== 'none' && goalType !== 'count' && goalType !== 'duration') return null;
  if (typeof target !== 'number' || !Number.isFinite(target) || target < 0) return null;
  if (typeof createdAt !== 'string' || !DATE_RE.test(createdAt)) return null;
  const ids = Array.isArray(tagIds) ? tagIds.filter((t): t is string => typeof t === 'string') : [];
  return {
    id,
    projectId,
    name,
    emoji,
    color: color as PaletteColor,
    frequency,
    goalType,
    target: Math.floor(target),
    createdAt,
    tagIds: ids,
    notes: typeof notes === 'string' && notes.trim() ? notes : undefined,
  };
}

function parseNote(x: unknown): StickyNote | null {
  if (!isObj(x)) return null;
  const { id, text, color, createdAt, updatedAt, remind, habitId, lastViewedDate } = x;
  if (typeof id !== 'string' || !id) return null;
  if (typeof text !== 'string' || !text.trim()) return null;
  if (typeof color !== 'string' || !COLORS.includes(color as PaletteColor)) return null;
  if (typeof createdAt !== 'string' || !DATE_RE.test(createdAt)) return null;
  return {
    id,
    text,
    color: color as PaletteColor,
    createdAt,
    updatedAt: typeof updatedAt === 'number' && Number.isFinite(updatedAt) ? updatedAt : Date.now(),
    remind: remind === true,
    habitId: typeof habitId === 'string' && habitId ? habitId : undefined,
    lastViewedDate:
      typeof lastViewedDate === 'string' && DATE_RE.test(lastViewedDate) ? lastViewedDate : undefined,
  };
}

function parseLText(x: unknown): LText | null {
  if (typeof x === 'string') return x.trim() ? x : null;
  if (!isObj(x)) return null;
  const zh = typeof x.zh === 'string' ? x.zh : '';
  const en = typeof x.en === 'string' ? x.en : '';
  if (!zh.trim() && !en.trim()) return null;
  return { zh: zh || en, en: en || zh };
}

function parseReviewQuestion(x: unknown): ReviewQuestion | null {
  if (!isObj(x)) return null;
  const { id, type, prompt, options, minLabel, maxLabel, placeholder } = x;
  if (typeof id !== 'string' || !id) return null;
  if (type !== 'rating' && type !== 'text' && type !== 'choice') return null;
  const p = parseLText(prompt);
  if (!p) return null;
  const opts = Array.isArray(options)
    ? options.map(parseLText).filter((o): o is LText => o !== null)
    : [];
  if (type === 'choice' && opts.length < 2) return null;
  return {
    id,
    type,
    prompt: p,
    options: type === 'choice' ? opts : undefined,
    minLabel: parseLText(minLabel) ?? undefined,
    maxLabel: parseLText(maxLabel) ?? undefined,
    placeholder: parseLText(placeholder) ?? undefined,
  };
}

function parseReviewTemplate(x: unknown): ReviewTemplate | null {
  if (!isObj(x)) return null;
  const { id, name, emoji, description, color, questions, createdAt } = x;
  if (typeof id !== 'string' || !id) return null;
  const n = parseLText(name);
  if (!n) return null;
  if (typeof emoji !== 'string' || !emoji) return null;
  if (typeof color !== 'string' || !COLORS.includes(color as PaletteColor)) return null;
  const qs = Array.isArray(questions)
    ? questions.map(parseReviewQuestion).filter((q): q is ReviewQuestion => q !== null)
    : [];
  if (qs.length === 0) return null;
  return {
    id,
    name: n,
    emoji,
    description: parseLText(description) ?? undefined,
    color: color as PaletteColor,
    questions: qs,
    createdAt: typeof createdAt === 'string' && DATE_RE.test(createdAt) ? createdAt : '2000-01-01',
    builtin: false,
  };
}

function parseReviewAnswer(x: unknown): ReviewAnswer | null {
  if (!isObj(x)) return null;
  const { questionId, type, prompt, rating, text, choice } = x;
  if (typeof questionId !== 'string' || !questionId) return null;
  if (type !== 'rating' && type !== 'text' && type !== 'choice') return null;
  const p = parseLText(prompt);
  if (!p) return null;
  const base: ReviewAnswer = { questionId, type, prompt: p };
  if (type === 'rating') {
    if (typeof rating !== 'number' || !Number.isFinite(rating)) return null;
    base.rating = Math.max(1, Math.min(5, Math.round(rating)));
  } else if (type === 'text') {
    if (typeof text !== 'string' || !text.trim()) return null;
    base.text = text;
  } else {
    if (typeof choice !== 'string' || !choice) return null;
    base.choice = choice;
  }
  return base;
}

function parseReviewSnapshot(x: unknown): ReviewSnapshot | null {
  if (!isObj(x)) return null;
  const { weekStart, weekEnd, filledAt, elapsedDays, habitCount, doneHabits, dueItems, metItems, rate, recordedDays } = x;
  if (typeof weekStart !== 'string' || !DATE_RE.test(weekStart)) return null;
  const dateOr = (v: unknown, fallback: string): string =>
    typeof v === 'string' && DATE_RE.test(v) ? v : fallback;
  const numOr = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  return {
    weekStart,
    weekEnd: dateOr(weekEnd, weekStart),
    filledAt: dateOr(filledAt, weekStart),
    elapsedDays: numOr(elapsedDays),
    habitCount: numOr(habitCount),
    doneHabits: numOr(doneHabits),
    dueItems: numOr(dueItems),
    metItems: numOr(metItems),
    rate: Math.max(0, Math.min(1, typeof rate === 'number' && Number.isFinite(rate) ? rate : 0)),
    recordedDays: numOr(recordedDays),
  };
}

function parseReview(x: unknown, projectIds: Set<string>): Review | null {
  if (!isObj(x)) return null;
  const { id, projectId, templateId, templateName, templateEmoji, weekStart, filledAt, createdAt, answers, snapshot } = x;
  if (typeof id !== 'string' || !id) return null;
  const name = parseLText(templateName);
  if (!name) return null;
  if (typeof templateId !== 'string' || !templateId) return null;
  if (typeof weekStart !== 'string' || !DATE_RE.test(weekStart)) return null;
  const snap = parseReviewSnapshot(snapshot);
  if (!snap) return null;
  const ans = Array.isArray(answers)
    ? answers.map(parseReviewAnswer).filter((a): a is ReviewAnswer => a !== null)
    : [];
  return {
    id,
    projectId: typeof projectId === 'string' && projectIds.has(projectId) ? projectId : null,
    templateId,
    templateName: name,
    templateEmoji: typeof templateEmoji === 'string' && templateEmoji ? templateEmoji : '📝',
    weekStart,
    filledAt: typeof filledAt === 'string' && DATE_RE.test(filledAt) ? filledAt : weekStart,
    createdAt: typeof createdAt === 'number' && Number.isFinite(createdAt) ? createdAt : Date.now(),
    answers: ans,
    snapshot: snap,
  };
}

function parseRecords(x: unknown): DB['records'] {
  const out: DB['records'] = {};
  if (!isObj(x)) return out;
  for (const [habitId, days] of Object.entries(x)) {
    if (!isObj(days)) continue;
    const dayMap: Record<string, DayRecord> = {};
    for (const [date, rec] of Object.entries(days)) {
      if (!isObj(rec) || !DATE_RE.test(date)) continue;
      if (typeof rec.value !== 'number' || !Number.isFinite(rec.value)) continue;
      dayMap[date] = {
        value: rec.value,
        note: typeof rec.note === 'string' ? rec.note : undefined,
        updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now(),
      };
    }
    out[habitId] = dayMap;
  }
  return out;
}

/** 校验并修复 V2 数据（补齐默认项目，剔除失效引用） */
export function parseDB(x: unknown): DB | null {
  if (!isObj(x) || x.version !== 2) return null;
  if (!Array.isArray(x.projects) || !Array.isArray(x.tags) || !Array.isArray(x.habits)) return null;

  const projects = (x.projects as unknown[]).map(parseProject).filter((p): p is Project => p !== null);
  if (!projects.some((p) => p.builtin)) {
    const def = projects.find((p) => p.id === DEFAULT_PROJECT_ID) ?? makeDefaultProject();
    if (!projects.some((p) => p.id === def.id)) projects.unshift(def);
    def.builtin = true;
  }
  const projectIds = new Set(projects.map((p) => p.id));
  const fallbackProjectId =
    projects.find((p) => p.builtin)?.id ?? projects[0]?.id ?? DEFAULT_PROJECT_ID;

  const tags = (x.tags as unknown[]).map(parseTag).filter((t): t is Tag => t !== null);
  for (const tag of tags) {
    if (!projectIds.has(tag.projectId)) tag.projectId = fallbackProjectId;
  }
  const tagIds = new Set(tags.map((t) => t.id));

  const habits = (x.habits as unknown[]).map(parseHabit).filter((h): h is Habit => h !== null);
  for (const habit of habits) {
    if (!projectIds.has(habit.projectId)) habit.projectId = fallbackProjectId;
    habit.tagIds = habit.tagIds.filter((id) => tagIds.has(id));
  }

  const records = parseRecords(x.records);
  const habitIds = new Set(habits.map((h) => h.id));
  for (const k of Object.keys(records)) {
    if (!habitIds.has(k)) delete records[k];
  }

  const notes = Array.isArray(x.notes)
    ? (x.notes as unknown[]).map(parseNote).filter((n): n is StickyNote => n !== null)
    : [];
  for (const note of notes) {
    if (note.habitId && !habitIds.has(note.habitId)) delete note.habitId;
  }
  const notesEnabled = x.notesEnabled === true;
  const rushEnabled = x.rushEnabled === true;

  const reviewTemplates = Array.isArray(x.reviewTemplates)
    ? (x.reviewTemplates as unknown[])
        .map(parseReviewTemplate)
        .filter((t): t is ReviewTemplate => t !== null)
    : [];
  const reviews = Array.isArray(x.reviews)
    ? (x.reviews as unknown[])
        .map((r) => parseReview(r, projectIds))
        .filter((r): r is Review => r !== null)
    : [];

  const activeProjectId =
    typeof x.activeProjectId === 'string' && projectIds.has(x.activeProjectId)
      ? x.activeProjectId
      : null;
  const lang: Lang = x.lang === 'en' ? 'en' : 'zh';

  return {
    version: 2,
    projects,
    tags,
    habits,
    records,
    notesEnabled,
    notes,
    rushEnabled,
    reviewTemplates,
    reviews,
    activeProjectId,
    lang,
  };
}

function preserveCorruptDB(raw: string): void {
  try {
    if (!localStorage.getItem(RECOVERY_KEY)) localStorage.setItem(RECOVERY_KEY, raw);
  } catch {
    /* 存储空间不足时静默失败 */
  }
}

export function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return createDefaultDB();
    try {
      const db = parseDB(JSON.parse(raw));
      if (db) return db;
    } catch {
      /* 下方保留损坏数据副本 */
    }
    preserveCorruptDB(raw);
    return createDefaultDB();
  } catch {
    return createDefaultDB();
  }
}

export function saveDB(db: DB): boolean {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export type BootState = { kind: 'ready'; db: DB } | { kind: 'legacy' };

/** 启动时判断：优先 V2 数据，其次检测 V1.0 旧数据 */
export function bootDB(): BootState {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      try {
        const db = parseDB(JSON.parse(raw));
        if (db) return { kind: 'ready', db };
      } catch {
        /* 下方保留损坏数据副本 */
      }
      preserveCorruptDB(raw);
    }
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      try {
        const parsed: unknown = JSON.parse(legacyRaw);
        if (isObj(parsed) && parsed.version === 1 && Array.isArray(parsed.habits)) {
          return { kind: 'legacy' };
        }
      } catch {
        /* 忽略损坏的旧数据 */
      }
    }
    return { kind: 'ready', db: createDefaultDB() };
  } catch {
    return { kind: 'ready', db: createDefaultDB() };
  }
}

/** 将 V1.0 数据迁移为 V2（成功后写入新键并移除旧键） */
export function migrateLegacy(): DB | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const db = migrateLegacyPayload(parsed);
    if (!db) return null;
    db.lang = detectLang();
    if (!saveDB(db)) return null;
    localStorage.removeItem(LEGACY_KEY);
    return db;
  } catch {
    return null;
  }
}

function migrateLegacyPayload(x: unknown): DB | null {
  if (!isObj(x) || !Array.isArray(x.habits)) return null;
  const project = makeDefaultProject();
  const colorSet = new Set<string>(COLORS);

  const habits: Habit[] = [];
  for (const item of x.habits as unknown[]) {
    if (!isObj(item)) continue;
    const { id, name, emoji, color, frequency, goalType, target, createdAt } = item;
    if (typeof id !== 'string' || typeof name !== 'string' || typeof emoji !== 'string') continue;
    if (frequency !== 'daily' && frequency !== 'weekly') continue;
    if (goalType !== 'none' && goalType !== 'count' && goalType !== 'duration') continue;
    if (typeof target !== 'number' || !Number.isFinite(target) || target < 0) continue;
    if (typeof createdAt !== 'string' || !DATE_RE.test(createdAt)) continue;
    const picked = typeof color === 'string' && colorSet.has(color) ? (color as PaletteColor) : 'seal';
    habits.push({
      id,
      projectId: project.id,
      name,
      emoji,
      color: picked,
      frequency,
      goalType,
      target: Math.floor(target),
      createdAt,
      tagIds: [],
    });
  }

  const records = parseRecords(x.records);
  const habitIds = new Set(habits.map((h) => h.id));
  for (const k of Object.keys(records)) {
    if (!habitIds.has(k)) delete records[k];
  }

  return {
    version: 2,
    projects: [project],
    tags: [],
    habits,
    records,
    notesEnabled: false,
    notes: [],
    rushEnabled: false,
    reviewTemplates: [],
    reviews: [],
    activeProjectId: project.id,
    lang: 'zh',
  };
}

export function buildExport(db: DB): ExportPayload {
  return {
    app: 'trace',
    version: 2,
    exportedAt: new Date().toISOString(),
    projects: db.projects,
    tags: db.tags,
    habits: db.habits,
    records: db.records,
    notesEnabled: db.notesEnabled,
    notes: db.notes,
    rushEnabled: db.rushEnabled,
    reviewTemplates: db.reviewTemplates,
    reviews: db.reviews,
    lang: db.lang,
  };
}

/** 校验导入的备份文件（支持 V2 及 V1.0 备份） */
export function parseImport(text: string): DB | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isObj(parsed) || parsed.app !== 'trace') return null;
    if (parsed.version === 2) return parseDB(parsed);
    if (parsed.version === 1) {
      const db = migrateLegacyPayload(parsed);
      if (!db) return null;
      db.lang = detectLang();
      return db;
    }
    return null;
  } catch {
    return null;
  }
}
