import type {
  Habit,
  Lang,
  LText,
  RecordMap,
  Review,
  ReviewAnswer,
  ReviewQuestion,
  ReviewSnapshot,
  ReviewTemplate,
} from '../types';
import { addDays, dateLabel, rangeDays, startOfWeek, today } from './date';
import { habitRangeStat } from './stats';

/** 读取可本地化文本 */
export function ltext(v: LText | undefined | null, lang: Lang): string {
  if (!v) return '';
  return typeof v === 'string' ? v : v[lang] || v.zh;
}

/** 计算从本周一截止到指定日期的数据快照 */
export function computeWeekSnapshot(
  habits: Habit[],
  records: RecordMap,
  date: string = today(),
): ReviewSnapshot {
  const weekStart = startOfWeek(date);
  const scoped = habits.filter((h) => h.createdAt <= date);
  const days = rangeDays(weekStart, date);
  let dueItems = 0;
  let metItems = 0;
  let doneHabits = 0;
  for (const h of scoped) {
    const stat = habitRangeStat(h, records, weekStart, date);
    dueItems += stat.due;
    metItems += stat.met;
    if (stat.met > 0) doneHabits++;
  }
  const recordedDays = days.filter((d) => scoped.some((h) => Boolean(records[h.id]?.[d]))).length;
  return {
    weekStart,
    weekEnd: date,
    filledAt: date,
    elapsedDays: days.length,
    habitCount: scoped.length,
    doneHabits,
    dueItems,
    metItems,
    rate: dueItems > 0 ? metItems / dueItems : 0,
    recordedDays,
  };
}

/** 一次复盘中所有评分题的平均分（1–5），没有评分题返回 null */
export function reviewScore(review: Review): number | null {
  const ratings = review.answers.filter(
    (a) => a.type === 'rating' && typeof a.rating === 'number',
  );
  if (ratings.length === 0) return null;
  const sum = ratings.reduce((s, a) => s + (a.rating ?? 0), 0);
  return sum / ratings.length;
}

/** 模板中所有文字答案拼接为纯文本（用于搜索与摘要） */
export function reviewTextAnswers(review: Review): string[] {
  return review.answers
    .filter((a) => a.type === 'text' && a.text)
    .map((a) => a.text as string);
}

function reviewSearchBlob(review: Review, lang: Lang): string {
  const parts: string[] = [
    ltext(review.templateName, lang),
    review.filledAt,
    review.weekStart,
    dateLabel(review.weekStart, lang),
    dateLabel(review.filledAt, lang),
  ];
  for (const a of review.answers) {
    parts.push(ltext(a.prompt, lang));
    if (a.text) parts.push(a.text);
    if (a.choice) parts.push(a.choice);
  }
  return parts.join(' ').toLowerCase();
}

export type ReviewSort = 'newest' | 'oldest' | 'scoreHigh' | 'scoreLow' | 'rateHigh';

export function filterReviews(
  reviews: Review[],
  opts: { query: string; sort: ReviewSort; lang: Lang },
): Review[] {
  const q = opts.query.trim().toLowerCase();
  const list = q
    ? reviews.filter((r) => reviewSearchBlob(r, opts.lang).includes(q))
    : [...reviews];
  const score = (r: Review) => reviewScore(r);
  const byScore = (a: Review, b: Review, dir: 1 | -1) => {
    const sa = score(a);
    const sb = score(b);
    if (sa === null && sb === null) return b.createdAt - a.createdAt;
    if (sa === null) return 1;
    if (sb === null) return -1;
    return (sa - sb) * dir || b.createdAt - a.createdAt;
  };
  switch (opts.sort) {
    case 'oldest':
      return list.sort((a, b) => a.createdAt - b.createdAt);
    case 'scoreHigh':
      return list.sort((a, b) => byScore(a, b, -1));
    case 'scoreLow':
      return list.sort((a, b) => byScore(a, b, 1));
    case 'rateHigh':
      return list.sort((a, b) => b.snapshot.rate - a.snapshot.rate || b.createdAt - a.createdAt);
    case 'newest':
    default:
      return list.sort((a, b) => b.createdAt - a.createdAt);
  }
}

export interface WeekTrend {
  weekStart: string;
  /** 该周周日 */
  weekEnd: string;
  /** 复盘次数 */
  reviewCount: number;
  /** 该周评分的平均分（1–5），无评分时为 null */
  avgScore: number | null;
  /** 习惯完成率 0..1 */
  completionRate: number;
}

/** 生成最近 N 周（含本周）的复盘与习惯趋势 */
export function weeklyTrends(
  habits: Habit[],
  records: RecordMap,
  reviews: Review[],
  weeks = 8,
  anchor: string = today(),
): WeekTrend[] {
  const currentWeek = startOfWeek(anchor);
  const out: WeekTrend[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = addDays(currentWeek, -7 * i);
    const weekEnd = addDays(weekStart, 6);
    const end = weekEnd > anchor ? anchor : weekEnd;
    const snap = computeWeekSnapshot(habits, records, end);
    const weekReviews = reviews.filter((r) => r.weekStart === weekStart);
    const scores = weekReviews
      .map((r) => reviewScore(r))
      .filter((s): s is number => s !== null);
    out.push({
      weekStart,
      weekEnd,
      reviewCount: weekReviews.length,
      avgScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
      completionRate: snap.rate,
    });
  }
  return out;
}

/** 连续复盘的周数（当前周未复盘时从上一周往前数） */
export function reviewWeekStreak(reviews: Review[], anchor: string = today()): number {
  const weeks = new Set(reviews.map((r) => r.weekStart));
  let w = startOfWeek(anchor);
  if (!weeks.has(w)) w = addDays(w, -7);
  let n = 0;
  while (weeks.has(w)) {
    n++;
    w = addDays(w, -7);
  }
  return n;
}

export interface AnswerDraft {
  rating?: number;
  text?: string;
  choice?: string;
}

/** 把填写状态整理为复盘答案，跳过未作答的题目 */
export function buildReviewAnswers(
  questions: ReviewQuestion[],
  drafts: Record<string, AnswerDraft>,
): ReviewAnswer[] {
  const out: ReviewAnswer[] = [];
  for (const q of questions) {
    const d = drafts[q.id];
    if (!d) continue;
    if (q.type === 'rating' && typeof d.rating === 'number') {
      out.push({ questionId: q.id, type: 'rating', prompt: q.prompt, rating: d.rating });
    } else if (q.type === 'text' && d.text?.trim()) {
      out.push({ questionId: q.id, type: 'text', prompt: q.prompt, text: d.text.trim() });
    } else if (q.type === 'choice' && d.choice) {
      out.push({ questionId: q.id, type: 'choice', prompt: q.prompt, choice: d.choice });
    }
  }
  return out;
}

export function templateQuestionCount(template: ReviewTemplate): number {
  return template.questions.length;
}

export function weekRangeText(weekStart: string, weekEnd: string, lang: Lang): string {
  return `${dateLabel(weekStart, lang)} – ${dateLabel(weekEnd, lang)}`;
}
