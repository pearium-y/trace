import type { Review } from '../types';
import { useStore } from '../store';
import { ProgressBar } from './Basics';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { dateLabel, weekdayLabel } from '../utils/date';
import { fmtPct } from '../utils/format';
import { ltext, reviewScore, weekRangeText } from '../utils/review';
import styles from './ReviewDetailSheet.module.css';

export function RatingDots({ value }: { value: number }) {
  return (
    <span className={styles.dots} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={`${styles.dot} ${n <= value ? styles.dotOn : ''}`} />
      ))}
    </span>
  );
}

export function ReviewDetailSheet({
  review,
  onClose,
  onDeleted,
}: {
  review: Review;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { lang, t, deleteReview } = useStore();
  const score = reviewScore(review);
  const snap = review.snapshot;

  const remove = () => {
    if (!window.confirm(t('reviewDetailDeleteConfirm'))) return;
    deleteReview(review.id);
    onDeleted();
  };

  return (
    <Sheet
      title={
        <span className={styles.title}>
          <span className={styles.titleEmoji}>{review.templateEmoji}</span>
          {ltext(review.templateName, lang)}
        </span>
      }
      onClose={onClose}
    >
      <div className={styles.metaLine}>
        {t('reviewDetailFilledAt', {
          date: `${dateLabel(review.filledAt, lang)} ${weekdayLabel(review.filledAt, lang)}`,
        })}
        {' · '}
        {t('reviewDetailWeek')} {weekRangeText(snap.weekStart, snap.weekEnd, lang)}
      </div>

      <div className={styles.dataCard}>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <b className="num">{score === null ? '—' : score.toFixed(1)}</b>
            <span>{t('reviewAverageScore')}</span>
          </div>
          <div className={styles.stat}>
            <b className="num">{fmtPct(snap.rate)}</b>
            <span>{t('reviewStatRate')}</span>
            <i>{t('reviewStatItems', { met: snap.metItems, due: snap.dueItems })}</i>
          </div>
          <div className={styles.stat}>
            <b className="num">
              {t('reviewStatHabitVal', { done: snap.doneHabits, total: snap.habitCount })}
            </b>
            <span>{t('reviewStatHabits')}</span>
          </div>
          <div className={styles.stat}>
            <b className="num">
              {t('reviewStatDaysVal', { done: snap.recordedDays, total: snap.elapsedDays })}
            </b>
            <span>{t('reviewStatDays')}</span>
          </div>
        </div>
        <ProgressBar ratio={snap.rate} color="var(--seal)" />
      </div>

      <div className={styles.answers}>
        {review.answers.map((a, i) => (
          <div key={`${a.questionId}-${i}`} className={styles.answer}>
            <div className={styles.aPrompt}>
              <span className={styles.aIndex}>{i + 1}</span>
              <span>{ltext(a.prompt, lang)}</span>
            </div>
            {a.type === 'rating' && (
              <div className={styles.aRating}>
                <RatingDots value={a.rating ?? 0} />
                <b className="num">
                  {a.rating ?? '—'}
                  <small>/ 5</small>
                </b>
              </div>
            )}
            {a.type === 'choice' && <span className={styles.aChoice}>{a.choice}</span>}
            {a.type === 'text' && <p className={styles.aText}>{a.text}</p>}
          </div>
        ))}
        {review.answers.length === 0 && <p className="muted">{t('reviewUnanswered')}</p>}
      </div>

      <div className={styles.footer}>
        <button type="button" className="btn btn-danger" onClick={remove}>
          <Icon name="trash" size={15} /> {t('reviewDeleteReview')}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          {t('close')}
        </button>
      </div>
    </Sheet>
  );
}
