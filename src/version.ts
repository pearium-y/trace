import type { Lang } from './types';

export const APP_VERSION = '1.2-rc.2';

/** 当前版本的发行注记 */
export const RELEASE_NOTES: Record<Lang, string[]> = {
  zh: [
    '霞鹜文楷（LXGW WenKai）改为本地子集字体：仅打包界面用字与常用汉字，体积更小，离线也能正常显示。',
    '移除 jsDelivr 与 Google Fonts 在线字体加载，首屏不再依赖外部网络。',
  ],
  en: [
    'LXGW WenKai is now a locally hosted subset font covering the interface and common Chinese characters — smaller and works offline.',
    'Removed the jsDelivr and Google Fonts online font requests, so the first paint no longer depends on external networks.',
  ],
};
