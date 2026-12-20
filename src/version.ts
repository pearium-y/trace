import type { Lang } from './types';

export const APP_VERSION = '1.2-rc.1';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '新增「复盘」功能：侧栏可直接进入，顶栏以滑动标签页切换「复盘历史」「开始复盘」「数据变化趋势」。',
    '内置 4 套每周复盘模板（标准、拖延与执行力、时间与精力、习惯坚持），支持评分滑块、单选与文字题；也可点击加号自定义模板。',
    '填写问卷时自动带入本周数据参考（完成习惯、完成率、记录天数），保存后立即出现在复盘历史。',
    '复盘历史支持搜索、排序与量化评分展示；趋势页以周为单位查看复盘次数、平均评分与习惯完成率。',
  ],
  en: [
    'New Review feature: open it straight from the sidebar and switch between History, Start review and Trends with sliding tabs in the top bar.',
    'Four built-in weekly review templates (Standard, Procrastination & Execution, Time & Energy, Habit Consistency) with rating sliders, single choice and text questions; tap plus to build your own template.',
    'The questionnaire automatically pulls in this week’s data (habits done, completion rate, days logged), and saved reviews show up in History right away.',
    'History supports search, sorting and visual score breakdowns; Trends shows weekly review counts, average scores and habit completion.',
  ],
};
