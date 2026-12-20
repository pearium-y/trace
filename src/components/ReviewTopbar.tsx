import { useStore } from '../store';
import styles from './ReviewTopbar.module.css';

export type ReviewTab = 'history' | 'start' | 'trends';

export const REVIEW_TABS: ReviewTab[] = ['history', 'start', 'trends'];

export function ReviewTopbar({
  active,
  onChange,
}: {
  active: ReviewTab;
  onChange: (tab: ReviewTab) => void;
}) {
  const { t } = useStore();
  const labels: Record<ReviewTab, string> = {
    history: t('reviewTabHistory'),
    start: t('reviewTabStart'),
    trends: t('reviewTabTrends'),
  };
  const index = Math.max(0, REVIEW_TABS.indexOf(active));

  return (
    <header className={styles.topbar}>
      <h1 className={styles.title}>
        {t('reviewTitle')}
        <small>REVIEW</small>
      </h1>
      <div className={styles.tabs} role="tablist" aria-label={t('reviewTitle')}>
        <span
          className={styles.indicator}
          style={{ transform: `translateX(${index * 100}%)` }}
          aria-hidden="true"
        />
        {REVIEW_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            className={`${styles.tab} ${active === tab ? styles.active : ''}`}
            onClick={() => onChange(tab)}
          >
            {labels[tab]}
          </button>
        ))}
      </div>
    </header>
  );
}
