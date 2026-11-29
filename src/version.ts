import type { Lang } from './types';

export const APP_VERSION = '1.1.0-rc.6';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '「快排」的英文名称调整为 Quick Plan。',
    '当天首次进入时，计划开始时间默认取当前时间，且不允许早于当前时间。',
    '放大快排中的习惯方格，并在方格底部显示名称（过长自动省略）。',
    '新增「临时计划」：不关联任何习惯，可自由修改文字与时长，并随计划一同导出。',
  ],
  en: [
    'Renamed the English name of Rush to Quick Plan.',
    'The plan start time now defaults to the current time on first use each day and cannot be earlier than now.',
    'Larger habit tiles with names shown under each emoji (truncated when too long).',
    'Added Temporary plans: unlinked ad-hoc blocks with editable text and duration, included in the calendar export.',
  ],
};
