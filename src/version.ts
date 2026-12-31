import type { Lang } from './types';

export const APP_VERSION = '1.2-rc.3';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '「复盘」页面顶部标签调整为「历史」「开始」「趋势」，并默认展示「开始」标签页。',
    '「报告」页面的周报、月报、年报视图切换改用与「复盘」页面一致的滑动标签页效果。',
  ],
  en: [
    'The Review page tabs are now History, Start and Trends, with Start shown by default.',
    'The Weekly, Monthly and Yearly switcher on the Report page now uses the same sliding tab effect as the Review page.',
  ],
};
