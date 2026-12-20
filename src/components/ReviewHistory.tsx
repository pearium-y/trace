import { useMemo, useState } from 'react';
import type { Review } from '../types';
import { useStore } from '../store';
import { Icon } from './Icon';
import { ProgressBar } from './Basics';
import { RatingDots, ReviewDetailSheet } from './ReviewDetailSheet';
import { dateLabel, weekdayLabel } from '../utils/date';
import { fmtPct } from '../utils/format';
import {
  filterReviews,
  ltext,
  reviewScore,
  reviewTextAnswers,
  weekRangeText,
} from '../utils/review';
import type { ReviewSort } from '../utils/review';
import styles from './ReviewHistory.module.css';

export function ReviewHistory({ onGoStart }: { onGoStart: () => void }) {
  const { db, lang, t, activeProjectId } = useStore();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const scoped = useMemo(
    () => db.reviews.filter((r) => !activeProjectId || r.projectId === activeProjectId),
    [db.reviews, activeProjectId],
  );

  const list = useMemo(
    () => filterReviews(scoped, { query, sort, lang }),
    [scoped, query, sort, lang],
  );

  const selected: Review | null = selectedId
    ? scoped.find((r) => r.id === selectedId) ?? null
    : null;

  if (scoped.length === 0) {
    return (
      <div className={`card ${styles.empty}`}>
        <div className="empty-seal">复</div>
        <p className="muted">{t('reviewHistoryEmpty')}</p>
        <button type="button" className="btn btn-primary" onClick={onGoStart}>
          {t('reviewHistoryGoStart')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className={styles.controls}>
        <div className={styles.searchBox}>
          <Icon name="search" size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('reviewHistorySearchPlaceholder')}
            aria-label={t('search')}
          />
          {query && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => setQuery('')}
              aria-label={t('clearSearch')}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        <select
          className={`select ${styles.sortSelect}`}
          value={sort}
          onChange={(e) => setSort(e.target.value as ReviewSort)}
          aria-label={t('sortBy')}
        >
          <option value="newest">{t('reviewHistorySortNewest')}</option>
          <option value="oldest">{t('reviewHistorySortOldest')}</option>
          <option value="scoreHigh">{t('reviewHistorySortScoreHigh')}</option>
          <option value="scoreLow">{t('reviewHistorySortScoreLow')}</option>
          <option value="rateHigh">{t('reviewHistorySortRateHigh')}</option>
        </select>
      </div>

      <div className={styles.countLine}>{t('reviewHistoryCount', { n: list.length })}</div>

      {list.length === 0 ? (
        <p className={`card ${styles.noMatch} muted`}>{t('reviewHistoryEmptySearch')}</p>
      ) : (
        <div className={`${styles.list} stagger`}>
          {list.map((r) => {
            const score = reviewScore(r);
            const snap = r.snapshot;
            const ratings = r.answers.filter(
              (a) => a.type === 'rating' && typeof a.rating === 'number',
            );
            const excerpt = reviewTextAnswers(r)[0];
            return (
              <button
                key={r.id}
                type="button"
                className={`card ${styles.card}`}
                onClick={() => setSelectedId(r.id)}
              >
                <div className={styles.cardTop}>
                  <span className={styles.emoji}>{r.templateEmoji}</span>
                  <span className={styles.info}>
                    <span className={styles.name}>{ltext(r.templateName, lang)}</span>
                    <span className={styles.date}>
                      {dateLabel(r.filledAt, lang)} {weekdayLabel(r.filledAt, lang)} ·{' '}
                      {t('reviewDetailWeek')} {weekRangeText(snap.weekStart, snap.weekEnd, lang)}
                    </span>
                  </span>
                  <span className={styles.score}>
                    <b className="num">{score === null ? '—' : score.toFixed(1)}</b>
                    <small>{t('reviewAverageScore')}</small>
                  </span>
                </div>

                <div className={styles.snapshot}>
                  <div className={styles.snapItem}>
                    <b className="num">{fmtPct(snap.rate)}</b>
                    <span>{t('reviewStatRate')}</span>
                    <i>{t('reviewStatItems', { met: snap.metItems, due: snap.dueItems })}</i>
                  </div>
                  <div className={styles.snapItem}>
                    <b className="num">
                      {t('reviewStatHabitVal', { done: snap.doneHabits, total: snap.habitCount })}
                    </b>
                    <span>{t('reviewStatHabits')}</span>
                  </div>
                  <div className={styles.snapItem}>
                    <b className="num">
                      {t('reviewStatDaysVal', { done: snap.recordedDays, total: snap.elapsedDays })}
                    </b>
                    <span>{t('reviewStatDays')}</span>
                  </div>
                </div>
                <ProgressBar ratio={snap.rate} color="var(--seal)" />

                {ratings.length > 0 && (
                  <div className={styles.ratings}>
                    {ratings.map((a) => (
                      <div key={a.questionId} className={styles.ratingRow}>
                        <span className={styles.ratingQ}>{ltext(a.prompt, lang)}</span>
                        <RatingDots value={a.rating ?? 0} />
                        <span className={`${styles.ratingNum} num`}>{a.rating}</span>
                      </div>
                    ))}
                  </div>
                )}

                {excerpt && <p className={styles.excerpt}>{excerpt}</p>}

                <span className={styles.more}>
                  {t('reviewViewDetail')} <Icon name="chevron-right" size={13} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <ReviewDetailSheet
          review={selected}
          onClose={() => setSelectedId(null)}
          onDeleted={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
