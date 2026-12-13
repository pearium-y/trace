import type { Lang } from './types';

export const APP_VERSION = '1.1.1';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '新增「一键完成」：打开某个习惯的记录页即可一键把当日记录补足到目标值；每周目标会先扣除本周已完成的部分，只补差额。',
    '已达成目标时再次点击「一键完成」不会修改记录，并提示「你已经完成了这个计划」；无目标习惯不显示该按钮。',
    '设置页整理：便签墙与快排开关合并为「附加功能」分组，两个附加开关集中在一张卡片中管理。',
  ],
  en: [
    'New “Complete now”: from a habit’s record sheet, fill today’s record up to the goal in one tap; weekly goals count what is already done this week and only fill the difference.',
    'When the goal is already met, tapping “Complete now” changes nothing and shows “You have already completed this plan”; no-goal habits hide the button.',
    'Settings tidy-up: the Notes Wall and Quick Plan switches now share a single “Extras” section.',
  ],
};
