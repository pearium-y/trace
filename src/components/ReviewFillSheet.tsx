import { useMemo, useState } from 'react';
import type { Review, ReviewQuestion, ReviewTemplate } from '../types';
import { useStore } from '../store';
import { ProgressBar } from './Basics';
import { Sheet } from './Sheet';
import { today } from '../utils/date';
import { fmtPct } from '../utils/format';
import {
  buildReviewAnswers,
  computeWeekSnapshot,
  ltext,
  weekRangeText,
} from '../utils/review';
import type { AnswerDraft } from '../utils/review';
import styles from './ReviewFillSheet.module.css';

export function ReviewFillSheet({
  template,
  onClose,
  onSaved,
}: {
  template: ReviewTemplate;
  onClose: () => void;
  onSaved: (review: Review) => void;
}) {
  const { db, lang, t, activeProjectId, addReview } = useStore();

  const snapshot = useMemo(() => {
    const habits = db.habits.filter((h) => !activeProjectId || h.projectId === activeProjectId);
    return computeWeekSnapshot(habits, db.records, today());
  }, [db.habits, db.records, activeProjectId]);

  const [drafts, setDrafts] = useState<Record<string, AnswerDraft>>(() => {
    const init: Record<string, AnswerDraft> = {};
    for (const q of template.questions) {
      if (q.type === 'rating') init[q.id] = { rating: 3 };
    }
    return init;
  });

  const setRating = (id: string, rating: number) =>
    setDrafts((d) => ({ ...d, [id]: { ...d[id], rating } }));
  const setText = (id: string, text: string) =>
    setDrafts((d) => ({ ...d, [id]: { ...d[id], text } }));
  const setChoice = (id: string, choice: string) =>
    setDrafts((d) => ({
      ...d,
      [id]: { ...d[id], choice: d[id]?.choice === choice ? undefined : choice },
    }));

  const save = () => {
    const review = addReview({
      projectId: activeProjectId,
      templateId: template.id,
      templateName: template.name,
      templateEmoji: template.emoji,
      weekStart: snapshot.weekStart,
      filledAt: snapshot.filledAt,
      answers: buildReviewAnswers(template.questions, drafts),
      snapshot,
    });
    onSaved(review);
  };

  const renderQuestion = (q: ReviewQuestion, index: number) => {
    const draft = drafts[q.id];
    return (
      <section key={q.id} className={styles.question}>
        <div className={styles.qHead}>
          <span className={styles.qIndex}>{index + 1}</span>
          <h3 className={styles.qPrompt}>{ltext(q.prompt, lang)}</h3>
        </div>

        {q.type === 'rating' && (
          <div className={styles.ratingBox}>
            <div className={styles.ratingVal}>
              {draft?.rating ?? 3}
              <small>/ 5</small>
            </div>
            <input
              className={styles.slider}
              type="range"
              min={1}
              max={5}
              step={1}
              value={draft?.rating ?? 3}
              aria-label={ltext(q.prompt, lang)}
              onChange={(e) => setRating(q.id, Number(e.target.value))}
            />
            <div className={styles.ratingEnds}>
              <span>{ltext(q.minLabel, lang) || t('reviewRatingLow')}</span>
              <span>{ltext(q.maxLabel, lang) || t('reviewRatingHigh')}</span>
            </div>
          </div>
        )}

        {q.type === 'text' && (
          <textarea
            className={`textarea ${styles.textAnswer}`}
            rows={3}
            maxLength={500}
            placeholder={ltext(q.placeholder, lang) || t('reviewAnswerPlaceholder')}
            value={draft?.text ?? ''}
            onChange={(e) => setText(q.id, e.target.value)}
          />
        )}

        {q.type === 'choice' && (
          <div className={styles.choices}>
            {(q.options ?? []).map((opt, i) => {
              const label = ltext(opt, lang);
              const on = draft?.choice === label;
              return (
                <button
                  key={i}
                  type="button"
                  className={`${styles.choice} ${on ? styles.choiceOn : ''}`}
                  onClick={() => setChoice(q.id, label)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <Sheet
      title={
        <span className={styles.title}>
          <span className={styles.titleEmoji}>{template.emoji}</span>
          {ltext(template.name, lang)}
        </span>
      }
      onClose={onClose}
    >
      <div className={styles.weekLine}>
        {weekRangeText(snapshot.weekStart, snapshot.weekEnd, lang)}
      </div>

      <div className={styles.dataCard}>
        <div className={styles.dataHead}>
          <span className={styles.dataTitle}>{t('reviewThisWeekData')}</span>
          <span className={styles.dataHint}>{t('reviewDataAutoHint')}</span>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <b className="num">
              {t('reviewStatHabitVal', { done: snapshot.doneHabits, total: snapshot.habitCount })}
            </b>
            <span>{t('reviewStatHabits')}</span>
          </div>
          <div className={styles.stat}>
            <b className="num">{fmtPct(snapshot.rate)}</b>
            <span>{t('reviewStatRate')}</span>
            <i>{t('reviewStatItems', { met: snapshot.metItems, due: snapshot.dueItems })}</i>
          </div>
          <div className={styles.stat}>
            <b className="num">
              {t('reviewStatDaysVal', { done: snapshot.recordedDays, total: snapshot.elapsedDays })}
            </b>
            <span>{t('reviewStatDays')}</span>
          </div>
        </div>
        <ProgressBar ratio={snapshot.rate} color="var(--seal)" />
        {snapshot.habitCount === 0 && <p className={styles.noHabits}>{t('reviewNoHabitsHint')}</p>}
      </div>

      <div className={styles.questions}>{template.questions.map(renderQuestion)}</div>

      <div className={styles.footer}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          {t('cancel')}
        </button>
        <button type="button" className="btn btn-primary" onClick={save}>
          {t('reviewSave')}
        </button>
      </div>
    </Sheet>
  );
}
