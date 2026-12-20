import type { ReviewTab } from '../components/ReviewTopbar';
import { useStore } from '../store';
import styles from './ReviewPage.module.css';

export default function ReviewPage({
  tab,
  dir,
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
      <div className={`card ${styles.placeholder}`}>
        {tab === 'history' && t('reviewTabHistory')}
        {tab === 'start' && t('reviewTabStart')}
        {tab === 'trends' && t('reviewTabTrends')}
      </div>
    </div>
  );
}
