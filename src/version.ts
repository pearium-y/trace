import type { Lang } from './types';

export const APP_VERSION = '1.2-rc.4';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '修复单项目报告将其他项目的记录计入「记录天数」和「最长连续记录」的问题。',
    '修复复盘历史按评分从低到高排序时，未评分的复盘排在最前的问题。',
    '修复导入数据中的失效项目引用被归入不存在项目的问题。',
    '提升 V1.0 数据迁移与启动加载的可靠性：迁移保存失败时保留旧数据，无法解析的本地数据会先备份到 trace-data-v2-recovery。',
  ],
  en: [
    'Fixed project-scoped reports counting records from other projects in “Days recorded” and “Longest daily run”.',
    'Fixed the lowest-score sort in Review history placing unrated reviews first.',
    'Fixed orphaned project references in imported data being assigned to a non-existent project.',
    'Improved V1.0 migration and startup safety: legacy data is kept when saving the migration fails, and unreadable local data is backed up to trace-data-v2-recovery before starting fresh.',
  ],
};
