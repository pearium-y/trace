import { useMemo, useState } from 'react';
import type { ReviewTemplate } from '../types';
import { BUILTIN_REVIEW_TEMPLATES } from '../reviewTemplates';
import { useStore } from '../store';
import { startOfWeek, today } from '../utils/date';
import { colorOf } from '../utils/colors';
import { ltext, templateQuestionCount } from '../utils/review';
import { Icon } from './Icon';
import { ReviewFillSheet } from './ReviewFillSheet';
import { ReviewTemplateEditor } from './ReviewTemplateEditor';
import styles from './ReviewStart.module.css';

export function ReviewStart({ onSaved }: { onSaved: () => void }) {
  const { db, lang, t, activeProjectId, deleteReviewTemplate } = useStore();
  const [filling, setFilling] = useState<ReviewTemplate | null>(null);
  const [editor, setEditor] = useState<ReviewTemplate | 'new' | null>(null);

  const templates = useMemo(
    () => [...BUILTIN_REVIEW_TEMPLATES, ...db.reviewTemplates.filter((tpl) => !tpl.builtin)],
    [db.reviewTemplates],
  );

  const weekStart = startOfWeek(today());
  const weekReviews = db.reviews.filter(
    (r) => r.weekStart === weekStart && (!activeProjectId || r.projectId === activeProjectId),
  );

  const removeTemplate = (tpl: ReviewTemplate) => {
    if (window.confirm(t('reviewTemplateDeleteConfirm', { name: ltext(tpl.name, lang) }))) {
      deleteReviewTemplate(tpl.id);
    }
  };

  return (
    <div>
      <p className={`${styles.hint} muted`}>{t('reviewStartHint')}</p>
      <div className={`${styles.grid} stagger`}>
        {templates.map((tpl) => {
          const c = colorOf(tpl.color);
          const doneCount = weekReviews.filter((r) => r.templateId === tpl.id).length;
          return (
            <div key={tpl.id} className={styles.tplWrap}>
              <button
                type="button"
                className={`card ${styles.card} ${tpl.builtin ? '' : styles.hasActions}`}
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
              {!tpl.builtin && (
                <div className={styles.tplActions}>
                  <button
                    type="button"
                    className={styles.actionBtn}
                    onClick={() => setEditor(tpl)}
                    aria-label={t('edit')}
                    title={t('edit')}
                  >
                    <Icon name="edit" size={14} />
                  </button>
                  <button
                    type="button"
                    className={styles.actionBtn}
                    onClick={() => removeTemplate(tpl)}
                    aria-label={t('delete')}
                    title={t('delete')}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          className={`card ${styles.addCard}`}
          onClick={() => setEditor('new')}
        >
          <span className={styles.addIcon}>
            <Icon name="plus" size={21} />
          </span>
          <span className={styles.addInfo}>
            <span className={styles.addTitle}>{t('reviewAddTemplate')}</span>
            <span className={styles.addDesc}>{t('reviewAddTemplateHint')}</span>
          </span>
        </button>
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

      {editor && (
        <ReviewTemplateEditor
          template={editor === 'new' ? undefined : editor}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
