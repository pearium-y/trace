import type { Lang } from './types';

export const APP_VERSION = '1.1.0';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '新增项目与标签体系：每个项目独立管理习惯、热力图与报告，标签可自定义管理（不再内置预设标签），并支持「全部项目」汇总视图。',
    '新增全局搜索：可跨项目搜索习惯名称、标签、备注与项目名；今日与习惯列表支持按标签、频率、目标筛选及多种排序。',
    '新增便签墙（默认关闭，可在设置中开启）：支持便签颜色、关联习惯与每日提醒，并随主数据一同备份。',
    '新增快排 Quick Plan（默认关闭，可在设置中开启）：在时间轴上安排今日习惯，自动插入休息，支持临时计划、调整时长、完成打卡与 .ics 导出。',
    '快排体验优化：开始时间默认取当前时间且不可早于当前；放大习惯方格并显示名称；英文名称统一为 Quick Plan。',
    '界面与体验：完整简体中文 / English 切换，移动端底部导航与桌面侧栏，习惯备注，统一纸感视觉；同时完成底层重构并修复多处显示细节。',
  ],
  en: [
    'New projects and tags: each project keeps its own habits, heatmaps and reports; tags are fully customizable (preset tags removed), with an All Projects aggregate view.',
    'New global search: search habit names, tags, notes and project names across projects; Today and Habits lists can be filtered by tag, frequency and goal type and sorted in multiple ways.',
    'New Notes Wall (off by default, enable in Settings): sticky notes with colors, habit links and daily reminders, included in main-data backups.',
    'New Quick Plan (off by default, enable in Settings): plan today\'s habits on a timeline with automatic breaks, temporary plans, adjustable durations, check-off and .ics export.',
    'Quick Plan refinements: the start time defaults to now and cannot be earlier; larger habit tiles show names; English name unified as Quick Plan.',
    'Interface and experience: full Simplified Chinese / English switching, mobile bottom navigation and desktop sidebar, habit notes, consistent paper-journal styling; includes internal refactors and numerous display fixes.',
  ],
};
