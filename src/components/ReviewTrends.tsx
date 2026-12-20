import { useMemo } from 'react';
import { useStore } from '../store';
import { SectionTitle } from './Basics';
import { Icon } from './Icon';
import { dateOf, monthOf } from '../utils/date';
import { fmtPct } from '../utils/format';
import {
  reviewScore,
  reviewWeekStreak,
  weekRangeText,
  weeklyTrends,
} from '../utils/review';
import type { WeekTrend } from '../utils/review';
import styles from './ReviewTrends.module.css';

interface ChartItem {
  label: string;
  value: number;
  display: string;
  hint: string;
}

function WeekChart({
  items,
  max,
  color,
}: {
  items: ChartItem[];
  max: number;
  color: string;
}) {
  return (
    <div className={styles.chart}>
      {items.map((item) => {
        const ratio = max > 0 ? Math.max(0, Math.min(1, item.value / max)) : 0;
        return (
          <div key={item.label} className={styles.chartCol} title={item.hint}>
            <span className={styles.colVal}>{item.display}</span>
            <div className={styles.barTrack}>
              <div
                className={styles.bar}
                style={{
                  height: `${ratio * 100}%`,
                  background: color,
                  opacity: item.value > 0 ? 1 : 0.16,
                }}
              />
            </div>
            <span className={styles.colLabel}>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function ReviewTrends({ onGoStart }: { onGoStart: () => void }) {
  const { db, lang, t, activeProjectId } = useStore();

  const scopedReviews = useMemo(
    () => db.reviews.filter((r) => !activeProjectId || r.projectId === activeProjectId),
    [db.reviews, activeProjectId],
  );

  const habits = useMemo(
    () => db.habits.filter((h) => !activeProjectId || h.projectId === activeProjectId),
    [db.habits, activeProjectId],
  );

  const trends = useMemo(
    () => weeklyTrends(habits, db.records, scopedReviews, 8),
    [habits, db.records, scopedReviews],
  );

  if (habits.length === 0 && scopedReviews.length === 0) {
    return (
      <div className={`card ${styles.empty}`}>
        <div className="empty-seal">趋</div>
        <p className="muted">{t('reviewTrendsNoReview')}</p>
        <button type="button" className="btn btn-primary" onClick={onGoStart}>
          {t('reviewHistoryGoStart')}
        </button>
      </div>
    );
  }

  const scores = scopedReviews
    .map((r) => reviewScore(r))
    .filter((s): s is number => s !== null);
  const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const streak = reviewWeekStreak(scopedReviews);
  const thisWeekCount = trends[trends.length - 1]?.reviewCount ?? 0;

  const weekLabel = (w: WeekTrend) => `${monthOf(w.weekStart) + 1}/${dateOf(w.weekStart)}`;
  const fullWeekLabel = (w: WeekTrend) => weekRangeText(w.weekStart, w.weekEnd, lang);

  const countItems: ChartItem[] = trends.map((w) => ({
    label: weekLabel(w),
    value: w.reviewCount,
    display: String(w.reviewCount),
    hint: `${fullWeekLabel(w)} · ${t('reviewHistoryCount', { n: w.reviewCount })}`,
  }));

  const scoreItems: ChartItem[] = trends.map((w) => ({
    label: weekLabel(w),
    value: w.avgScore ?? 0,
    display: w.avgScore === null ? '—' : w.avgScore.toFixed(1),
    hint: `${fullWeekLabel(w)} · ${t('reviewAverageScore')} ${w.avgScore === null ? '—' : w.avgScore.toFixed(1)}`,
  }));

  const rateItems: ChartItem[] = trends.map((w) => ({
    label: weekLabel(w),
    value: w.completionRate,
    display: fmtPct(w.completionRate),
    hint: `${fullWeekLabel(w)} · ${t('reviewStatRate')} ${fmtPct(w.completionRate)}`,
  }));

  const maxCount = Math.max(1, ...trends.map((w) => w.reviewCount));
  const currentWeekStart = trends[trends.length - 1]?.weekStart;

  return (
    <div>
      <p className={`${styles.hint} muted`}>{t('reviewTrendsHint')}</p>

      {scopedReviews.length === 0 && (
        <div className={`card ${styles.notice}`}>
          <span>{t('reviewTrendsNoReview')}</span>
          <button type="button" className="btn btn-ghost" onClick={onGoStart}>
            {t('reviewHistoryGoStart')}
            <Icon name="chevron-right" size={14} />
          </button>
        </div>
      )}

      <div className={styles.cardsGrid}>
        <div className={`card ${styles.statCard}`}>
          <b className="num">{scopedReviews.length}</b>
          <span>{t('reviewTrendsTotal')}</span>
        </div>
        <div className={`card ${styles.statCard}`}>
          <b className="num">
            {streak}
            <i>{t('unitWeek')}</i>
          </b>
          <span>{t('reviewTrendsStreak')}</span>
        </div>
        <div className={`card ${styles.statCard}`}>
          <b className="num">
            {avgScore === null ? '—' : avgScore.toFixed(1)}
            <i>/ 5</i>
          </b>
          <span>{t('reviewTrendsAvgScore')}</span>
        </div>
        <div className={`card ${styles.statCard}`}>
          <b className="num">{thisWeekCount}</b>
          <span>{t('reviewTrendsThisWeek')}</span>
        </div>
      </div>

      <SectionTitle>{t('reviewTrendsReviewCount')}</SectionTitle>
      <div className={`card ${styles.chartCard}`}>
        <WeekChart items={countItems} max={maxCount} color="var(--seal)" />
      </div>

      <SectionTitle>{t('reviewTrendsAvgScoreChart')}</SectionTitle>
      <div className={`card ${styles.chartCard}`}>
        <WeekChart items={scoreItems} max={5} color="var(--ochre, #b07d2e)" />
      </div>

      <SectionTitle>{t('reviewTrendsCompletionChart')}</SectionTitle>
      <div className={`card ${styles.chartCard}`}>
        <WeekChart items={rateItems} max={1} color="var(--bamboo)" />
      </div>

      <SectionTitle>{t('reviewTrendsWeeklyList')}</SectionTitle>
      <div className={styles.weekList}>
        {[...trends].reverse().map((w) => (
          <div key={w.weekStart} className={`card ${styles.weekRow}`}>
            <div className={styles.weekInfo}>
              <b>
                {fullWeekLabel(w)}
                {w.weekStart === currentWeekStart && (
                  <span className={styles.currentTag}>{t('reviewCurrentWeek')}</span>
                )}
              </b>
              <span>
                {w.reviewCount > 0
                  ? t('reviewHistoryCount', { n: w.reviewCount })
                  : t('reviewWeekNoReview')}
              </span>
            </div>
            <div className={styles.weekMetrics}>
              <span className={styles.metric}>
                <i>{t('reviewAverageScore')}</i>
                <b className="num">{w.avgScore === null ? '—' : w.avgScore.toFixed(1)}</b>
              </span>
              <span className={styles.metric}>
                <i>{t('reviewStatRate')}</i>
                <b className="num">{fmtPct(w.completionRate)}</b>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
