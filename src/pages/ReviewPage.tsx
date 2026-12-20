import type { ReviewTab } from '../components/ReviewTopbar';
import { ReviewHistory } from '../components/ReviewHistory';
import { ReviewStart } from '../components/ReviewStart';
import { ReviewTrends } from '../components/ReviewTrends';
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
  return (
    <div
      key={tab}
      className={`${styles.slide} ${dir === 'right' ? styles.fromRight : styles.fromLeft}`}
    >
      {tab === 'history' && <ReviewHistory onGoStart={() => onTabChange('start')} />}
      {tab === 'start' && <ReviewStart onSaved={() => onTabChange('history')} />}
      {tab === 'trends' && <ReviewTrends onGoStart={() => onTabChange('start')} />}
    </div>
  );
}
