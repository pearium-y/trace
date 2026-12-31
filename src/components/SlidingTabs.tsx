import type { CSSProperties } from 'react';
import styles from './SlidingTabs.module.css';

export function SlidingTabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel,
  fill,
}: {
  tabs: { value: T; label: string }[];
  active: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  fill?: boolean;
}) {
  const count = tabs.length;
  const index = Math.max(0, tabs.findIndex((tab) => tab.value === active));

  return (
    <div
      className={`${styles.tabs} ${fill ? styles.fill : ''}`}
      role="tablist"
      aria-label={ariaLabel}
      style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}
    >
      <span
        className={styles.indicator}
        style={
          {
            width: `calc((100% - var(--tab-pad) * 2) / ${count})`,
            transform: `translateX(${index * 100}%)`,
          } as CSSProperties
        }
        aria-hidden="true"
      />
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          className={`${styles.tab} ${active === tab.value ? styles.active : ''}`}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
