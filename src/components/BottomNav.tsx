import { useStore } from '../store';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import styles from './BottomNav.module.css';

export type TabKey = 'today' | 'habits' | 'report' | 'review' | 'notes' | 'rush' | 'settings';

const TAB_KEYS: TabKey[] = ['today', 'habits', 'report', 'review', 'notes', 'rush', 'settings'];

const TAB_ICONS: Record<TabKey, IconName> = {
  today: 'today',
  habits: 'habits',
  report: 'report',
  review: 'review',
  notes: 'sticky',
  rush: 'clock',
  settings: 'settings',
};

const TAB_LABELS: Record<TabKey, string> = {
  today: 'tabToday',
  habits: 'tabHabits',
  report: 'tabReport',
  review: 'tabReview',
  notes: 'tabNotes',
  rush: 'rush',
  settings: 'tabSettings',
};

export function useTabs() {
  const { db, t } = useStore();
  return TAB_KEYS.filter(
    (key) =>
      (key !== 'notes' || db.notesEnabled) && (key !== 'rush' || db.rushEnabled),
  ).map((key) => ({
    key,
    label: t(TAB_LABELS[key]),
    icon: TAB_ICONS[key],
  }));
}

export function BottomNav({
  active,
  onSelect,
  notesBadge = 0,
}: {
  active: TabKey;
  onSelect: (tab: TabKey) => void;
  notesBadge?: number;
}) {
  const tabs = useTabs();
  return (
    <nav className={styles.nav}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`${styles.item} ${active === tab.key ? styles.active : ''}`}
          onClick={() => onSelect(tab.key)}
        >
          <span className={styles.iconWrap}>
            <Icon name={tab.icon} size={22} />
            {tab.key === 'notes' && notesBadge > 0 && (
              <span className={`nav-badge ${styles.badge}`}>{notesBadge}</span>
            )}
          </span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
