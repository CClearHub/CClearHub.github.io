/**
 * ЕДИНЫЙ КОНФИГ КАТАЛОГА ПРИЛОЖЕНИЙ CLEAR HUB
 * ------------------------------------------
 * Чтобы добавить своё приложение, просто допишите новый объект в массив `APPS` ниже.
 * Поля с суффиксом `En` необязательны: если их не указать, в английской версии
 * аккуратно отобразится основной текст.
 *
 * Шаблон нового приложения:
 * {
 *   id: 'my-app',
 *   name: 'Название приложения',
 *   shortDescription: 'Короткое описание в 1–2 строки для карточки.',
 *   shortDescriptionEn: 'Short 1-2 line description for the card.',
 *   fullDescription: 'Подробное описание для модального окна.',
 *   fullDescriptionEn: 'Detailed description for the modal window.',
 *   categories: ['Утилиты', 'ПК / Windows'], // 'Утилиты' | 'ПК / Windows' | 'Android' | 'Веб'
 *   platforms: ['Windows 11', 'Windows 10'],
 *   platformsEn: ['Windows 11', 'Windows 10'],
 *   version: 'v1.0.0',
 *   badge: 'NEW', // необязательно: 'NEW' | 'FREE' | 'BETA' | 'PRO' | 'OPEN SOURCE'
 *   icon: 'Sparkles', // имя иконки Lucide (или укажите iconUrl)
 *   iconUrl: '/apps/my-app-logo.png', // необязательно: путь к своей иконке
 *   accentColor: '#ffffff',
 *   tags: ['тег1', 'тег2'],
 *   features: ['Возможность 1', 'Возможность 2'],
 *   featuresEn: ['Feature 1', 'Feature 2'],
 *   size: '12.4 МБ',
 *   sizeEn: '12.4 MB',
 *   updatedAt: 'Декабрь 2026',
 *   updatedAtEn: 'December 2026',
 *   previews: [
 *     {
 *       title: 'Главный экран',
 *       titleEn: 'Main Screen',
 *       caption: 'Подпись к скриншоту',
 *       captionEn: 'Screenshot caption',
 *       accent: '#e4e4e7',
 *       imageUrl: '/apps/my-app-banner.webp', // или mockType: 'desktop'
 *     },
 *   ],
 *   links: [
 *     { label: 'Скачать', labelEn: 'Download', url: 'https://example.com/download', variant: 'primary', icon: 'download' },
 *     { label: 'GitHub', url: 'https://github.com/user/repo', variant: 'secondary', icon: 'github' },
 *   ],
 * }
 */

export type Language = 'ru' | 'en';

export const SITE_CONFIG = {
  name: 'Clear Hub',
  tagline: {
    ru: 'Чистый каталог авторских приложений, системных утилит и быстрых веб-инструментов.',
    en: 'A clean directory of original apps, system utilities, and fast web tools.',
  },
  telegramUrl: 'https://t.me/clear_hub',
  githubUrl: 'https://github.com/CClearHub',
  authorLabel: 'Clear Hub',
} as const;

export type AppCategory = 'Все' | 'Утилиты' | 'ПК / Windows' | 'Android' | 'Веб';

export type CategoryMeta = {
  id: AppCategory;
  label: string;
  labelEn: string;
  icon: 'LayoutGrid' | 'Wrench' | 'Monitor' | 'Smartphone' | 'Globe';
};

export const CATEGORIES: CategoryMeta[] = [
  { id: 'Все', label: 'Все', labelEn: 'All', icon: 'LayoutGrid' },
  { id: 'Утилиты', label: 'Утилиты', labelEn: 'Utilities', icon: 'Wrench' },
  { id: 'ПК / Windows', label: 'ПК / Windows', labelEn: 'PC / Windows', icon: 'Monitor' },
  { id: 'Android', label: 'Android', labelEn: 'Android', icon: 'Smartphone' },
  { id: 'Веб', label: 'Веб', labelEn: 'Web', icon: 'Globe' },
];

export type AppBadge = 'NEW' | 'FREE' | 'BETA' | 'PRO' | 'OPEN SOURCE';

export interface AppActionLink {
  label: string;
  labelEn?: string;
  url: string;
  variant: 'primary' | 'secondary' | 'ghost';
  icon?: 'download' | 'external' | 'github' | 'docs';
}

export interface AppPreview {
  title: string;
  titleEn?: string;
  caption: string;
  captionEn?: string;
  accent: string;
  imageUrl?: string;
  mockType?: 'desktop' | 'mobile' | 'web' | 'terminal';
}

export interface AppItem {
  id: string;
  name: string;
  shortDescription: string;
  shortDescriptionEn?: string;
  fullDescription: string;
  fullDescriptionEn?: string;
  categories: Exclude<AppCategory, 'Все'>[];
  platforms: string[];
  platformsEn?: string[];
  version: string;
  badge?: AppBadge;
  icon: string;
  iconUrl?: string;
  accentColor: string;
  tags: string[];
  features: string[];
  featuresEn?: string[];
  size?: string;
  sizeEn?: string;
  updatedAt?: string;
  updatedAtEn?: string;
  previews: AppPreview[];
  links: AppActionLink[];
}

export const APPS: AppItem[] = [
  {
    id: 'clearcore',
    name: 'ClearCore',
    shortDescription:
      'Портативная утилита для быстрого резервного копирования и умного восстановления сохранений игр, настроек программ и веток реестра.',
    shortDescriptionEn:
      'Lightweight standalone Windows utility to back up and smartly restore game saves, app settings, and registry keys.',
    fullDescription:
      'ClearCore — лёгкая, полностью портативная утилита для Windows (нативный C# / WPF на .NET Framework 4.x, без установки и сторонних зависимостей), созданная для быстрого резервного копирования и умного восстановления сохранений игр, настроек программ и веток реестра.',
    fullDescriptionEn:
      'ClearCore is a lightweight, standalone portable Windows utility (pure C# / WPF on .NET Framework 4.x, zero external runtime dependencies) designed to back up and restore game saves, application configurations, and Windows registry keys.',
    categories: ['ПК / Windows', 'Утилиты'],
    platforms: ['Windows 11', 'Windows 10'],
    platformsEn: ['Windows 11', 'Windows 10'],
    version: 'v1.0.3',
    badge: 'OPEN SOURCE',
    icon: 'Shield',
    iconUrl: '/apps/clearcore-logo.png',
    accentColor: '#ffffff',
    tags: [
      'бэкап',
      'резервные копии',
      'сохранения',
      'игры',
      'реестр',
      'backup',
      'portable',
    ],
    features: [
      'Автопоиск установленных игр и их сохранений',
      'Бэкап программ и настроек перетаскиванием ярлыка',
      'Восстановление в 1 клик после переустановки Windows',
      'Сохранение в папки, ZIP-архивы и облако',
    ],
    featuresEn: [
      'Auto-detects installed games and save files',
      'Back up any app by dropping its shortcut or .exe',
      'One-click restore after reinstalling Windows',
      'Saves to folders, ZIP archives, and cloud storage',
    ],
    size: '724 КБ',
    sizeEn: '724 KB',
    updatedAt: 'Декабрь 2026',
    updatedAtEn: 'December 2026',
    previews: [],
    links: [
      {
        label: 'Скачать ClearCore.exe',
        labelEn: 'Download ClearCore.exe',
        url: 'https://github.com/CClearHub/ClearCore/releases/latest/download/ClearCore.exe',
        variant: 'primary',
        icon: 'download',
      },
      {
        label: 'GitHub',
        labelEn: 'GitHub',
        url: 'https://github.com/CClearHub/ClearCore',
        variant: 'secondary',
        icon: 'github',
      },
    ],
  },
];
