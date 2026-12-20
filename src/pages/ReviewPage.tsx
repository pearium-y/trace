import type { ReviewTab } from '../components/ReviewTopbar';
import { ReviewHistory } from '../components/ReviewHistory';
import { ReviewStart } from '../components/ReviewStart';
import { useStore } from '../store';
import styles from './ReviewPage.module.css';

export default function ReviewPage({
  tab,
  dir,
  onTabChange,
}: {
  tab: ReviewTab;
  dir: 'left' | 'right';
  onTabChange: (tab: ReviewTab) => void;
}) {
  const { t } = useStore();

  return (
    <div
      key={tab}
      className={`${styles.slide} ${dir === 'right' ? styles.fromRight : styles.fromLeft}`}
    >
      {tab === 'start' && <ReviewStart onSaved={() => onTabChange('history')} />}
      {tab === 'history' && <ReviewHistory onGoStart={() => onTabChange('start')} />}
      {tab === 'trends' && (
        <div className={`card ${styles.placeholder}`}>{t('reviewTabTrends')}</div>
      )}
    </div>
  );
}
