import { useMemo, useState } from 'react';
import type { ReviewTemplate } from '../types';
import { BUILTIN_REVIEW_TEMPLATES } from '../reviewTemplates';
import { useStore } from '../store';
import { startOfWeek, today } from '../utils/date';
import { colorOf } from '../utils/colors';
import { ltext, templateQuestionCount } from '../utils/review';
import { ReviewFillSheet } from './ReviewFillSheet';
import styles from './ReviewStart.module.css';

export function ReviewStart({ onSaved }: { onSaved: () => void }) {
  const { db, lang, t, activeProjectId } = useStore();
  const [filling, setFilling] = useState<ReviewTemplate | null>(null);

  const templates = useMemo(
    () => [...BUILTIN_REVIEW_TEMPLATES, ...db.reviewTemplates.filter((tpl) => !tpl.builtin)],
    [db.reviewTemplates],
  );

  const weekStart = startOfWeek(today());
  const weekReviews = db.reviews.filter(
    (r) => r.weekStart === weekStart && (!activeProjectId || r.projectId === activeProjectId),
  );

  return (
    <div>
      <p className={`${styles.hint} muted`}>{t('reviewStartHint')}</p>
      <div className={`${styles.grid} stagger`}>
        {templates.map((tpl) => {
          const c = colorOf(tpl.color);
          const doneCount = weekReviews.filter((r) => r.templateId === tpl.id).length;
          return (
            <button
              key={tpl.id}
              type="button"
              className={`card ${styles.card}`}
              onClick={() => setFilling(tpl)}
            >
              <span
                className={styles.emoji}
                style={{ background: `${c.accent}1f`, borderColor: `${c.accent}55` }}
              >
                {tpl.emoji}
              </span>
              <span className={styles.info}>
                <span className={styles.name}>{ltext(tpl.name, lang)}</span>
                {tpl.description && (
                  <span className={styles.desc}>{ltext(tpl.description, lang)}</span>
                )}
                <span className={styles.meta}>
                  <span>{t('reviewTemplateMeta', { n: templateQuestionCount(tpl) })}</span>
                  {doneCount > 0 && (
                    <span className={styles.done}>
                      {t('reviewReviewedThisWeek')} · {doneCount}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {filling && (
        <ReviewFillSheet
          template={filling}
          onClose={() => setFilling(null)}
          onSaved={() => {
            setFilling(null);
            onSaved();
          }}
        />
      )}
    </div>
  );
}
