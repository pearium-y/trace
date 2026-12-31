import { useStore } from '../store';
import { SlidingTabs } from './SlidingTabs';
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

  return (
    <header className={styles.topbar}>
      <h1 className={styles.title}>
        {t('reviewTitle')}
        <small>REVIEW</small>
      </h1>
      <SlidingTabs
        tabs={REVIEW_TABS.map((value) => ({ value, label: labels[value] }))}
        active={active}
        onChange={onChange}
        ariaLabel={t('reviewTitle')}
      />
    </header>
  );
}
