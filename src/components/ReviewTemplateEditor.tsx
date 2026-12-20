import { useMemo, useState } from 'react';
import type { PaletteColor, ReviewQuestion, ReviewQuestionType, ReviewTemplate } from '../types';
import { uid, useStore } from '../store';
import type { ReviewTemplateInput } from '../store';
import { Segmented } from './Basics';
import { ColorPicker } from './ColorPicker';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { ltext } from '../utils/review';
import styles from './ReviewTemplateEditor.module.css';

const TEMPLATE_EMOJIS = ['📝', '🪞', '🧭', '🌿', '🌱', '🎯', '🔍', '🧠', '⏳', '💡', '🧩', '📌'];

interface QuestionDraft {
  id: string;
  type: ReviewQuestionType;
  prompt: string;
  options: string[];
}

function blankQuestion(type: ReviewQuestionType): QuestionDraft {
  return { id: uid(), type, prompt: '', options: type === 'choice' ? ['', ''] : [] };
}

export function ReviewTemplateEditor({
  template,
  onClose,
}: {
  template?: ReviewTemplate;
  onClose: () => void;
}) {
  const { lang, t, addReviewTemplate, updateReviewTemplate, deleteReviewTemplate } = useStore();

  const [name, setName] = useState(template ? ltext(template.name, lang) : '');
  const [emoji, setEmoji] = useState(template?.emoji ?? '📝');
  const [description, setDescription] = useState(
    template?.description ? ltext(template.description, lang) : '',
  );
  const [color, setColor] = useState<PaletteColor>(template?.color ?? 'seal');
  const [questions, setQuestions] = useState<QuestionDraft[]>(() =>
    template
      ? template.questions.map((q) => ({
          id: q.id,
          type: q.type,
          prompt: ltext(q.prompt, lang),
          options: q.type === 'choice' ? (q.options ?? []).map((o) => ltext(o, lang)) : [],
        }))
      : [blankQuestion('rating')],
  );
  const [error, setError] = useState('');

  const emojiChoices = useMemo(
    () => Array.from(new Set([emoji, ...TEMPLATE_EMOJIS])),
    [emoji],
  );

  const addQuestion = () => setQuestions((qs) => [...qs, blankQuestion('rating')]);
  const removeQuestion = (id: string) => setQuestions((qs) => qs.filter((q) => q.id !== id));

  const changeType = (id: string, type: ReviewQuestionType) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === id
          ? {
              ...q,
              type,
              options:
                type === 'choice' ? (q.options.length >= 2 ? q.options : ['', '']) : [],
            }
          : q,
      ),
    );

  const updatePrompt = (id: string, prompt: string) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, prompt } : q)));

  const updateOption = (id: string, index: number, value: string) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === id ? { ...q, options: q.options.map((o, i) => (i === index ? value : o)) } : q,
      ),
    );

  const addOption = (id: string) =>
    setQuestions((qs) =>
      qs.map((q) => (q.id === id ? { ...q, options: [...q.options, ''] } : q)),
    );

  const removeOption = (id: string, index: number) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === id ? { ...q, options: q.options.filter((_, i) => i !== index) } : q,
      ),
    );

  const save = () => {
    const n = name.trim();
    if (!n) {
      setError(t('reviewTemplateNameRequired'));
      return;
    }
    if (questions.length === 0) {
      setError(t('reviewTemplateQuestionsRequired'));
      return;
    }
    const qs: ReviewQuestion[] = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const prompt = q.prompt.trim();
      if (!prompt) {
        setError(t('reviewQuestionPromptRequired', { n: i + 1 }));
        return;
      }
      if (q.type === 'choice') {
        const options = q.options.map((o) => o.trim()).filter(Boolean);
        if (options.length < 2) {
          setError(t('reviewQuestionOptionsRequired', { n: i + 1 }));
          return;
        }
        qs.push({ id: q.id, type: 'choice', prompt, options });
      } else {
        qs.push({ id: q.id, type: q.type, prompt });
      }
    }

    const input: ReviewTemplateInput = {
      name: n,
      emoji,
      description: description.trim() || undefined,
      color,
      questions: qs,
    };
    if (template) updateReviewTemplate(template.id, input);
    else addReviewTemplate(input);
    onClose();
  };

  const remove = () => {
    if (!template) return;
    if (window.confirm(t('reviewTemplateDeleteConfirm', { name: ltext(template.name, lang) }))) {
      deleteReviewTemplate(template.id);
      onClose();
    }
  };

  return (
    <Sheet title={template ? t('reviewEditTemplate') : t('reviewNewTemplate')} onClose={onClose}>
      <div className="field">
        <label className="field-label" htmlFor="tpl-name">
          {t('reviewTemplateName')}
        </label>
        <input
          id="tpl-name"
          className="input"
          maxLength={24}
          placeholder={t('reviewTemplateNamePlaceholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="field">
        <span className="field-label">{t('reviewTemplateEmoji')}</span>
        <div className={styles.emojiGrid}>
          {emojiChoices.map((e) => (
            <button
              key={e}
              type="button"
              className={`${styles.emojiItem} ${e === emoji ? styles.emojiOn : ''}`}
              onClick={() => setEmoji(e)}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label">{t('reviewTemplateColor')}</span>
        <ColorPicker value={color} onChange={setColor} />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="tpl-desc">
          {t('reviewTemplateDesc')}
        </label>
        <textarea
          id="tpl-desc"
          className="textarea"
          rows={2}
          maxLength={120}
          placeholder={t('reviewTemplateDescPlaceholder')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="field">
        <span className="field-label">{t('reviewTemplateQuestions')}</span>
        <div className={styles.questionList}>
          {questions.map((q, qi) => (
            <div key={q.id} className={styles.qCard}>
              <div className={styles.qTop}>
                <span className={styles.qNum}>{qi + 1}</span>
                {questions.length > 1 && (
                  <button
                    type="button"
                    className={styles.qRemove}
                    onClick={() => removeQuestion(q.id)}
                    aria-label={t('reviewRemoveQuestion')}
                    title={t('reviewRemoveQuestion')}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>

              <div className={styles.qField}>
                <span className={styles.qLabel}>{t('reviewQuestionType')}</span>
                <Segmented
                  small
                  value={q.type}
                  onChange={(type) => changeType(q.id, type)}
                  options={[
                    { value: 'rating', label: t('reviewQRating') },
                    { value: 'text', label: t('reviewQText') },
                    { value: 'choice', label: t('reviewQChoice') },
                  ]}
                />
              </div>

              <div className={styles.qField}>
                <label className={styles.qLabel} htmlFor={`tpl-q-${q.id}`}>
                  {t('reviewQuestionPrompt')}
                </label>
                <input
                  id={`tpl-q-${q.id}`}
                  className="input"
                  maxLength={120}
                  placeholder={t('reviewQuestionPromptPlaceholder')}
                  value={q.prompt}
                  onChange={(e) => updatePrompt(q.id, e.target.value)}
                />
              </div>

              {q.type === 'choice' && (
                <div className={styles.qField}>
                  <div className={styles.optionList}>
                    {q.options.map((opt, oi) => (
                      <div key={oi} className={styles.optionRow}>
                        <input
                          className="input"
                          maxLength={40}
                          placeholder={t('reviewOptionPlaceholder', { n: oi + 1 })}
                          value={opt}
                          onChange={(e) => updateOption(q.id, oi, e.target.value)}
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            className={styles.optRemove}
                            onClick={() => removeOption(q.id, oi)}
                            aria-label={t('delete')}
                          >
                            <Icon name="close" size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button type="button" className={styles.addOption} onClick={() => addOption(q.id)}>
                    <Icon name="plus" size={14} /> {t('reviewAddOption')}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <button type="button" className={styles.addQuestion} onClick={addQuestion}>
          <Icon name="plus" size={15} /> {t('reviewAddQuestion')}
        </button>
      </div>

      {error && <p className="field-error">{error}</p>}

      <div className={styles.footer}>
        {template ? (
          <button type="button" className="btn btn-danger" onClick={remove}>
            <Icon name="trash" size={15} /> {t('delete')}
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="btn btn-primary" onClick={save}>
          <Icon name="check" size={15} /> {t('reviewSaveTemplate')}
        </button>
      </div>
    </Sheet>
  );
}
