/**
 * ЕДИНЫЙ КОНФИГ КАТАЛОГА ПРИЛОЖЕНИЙ CLEAR HUB
 * ------------------------------------------
 * Чтобы добавить своё приложение, просто допишите новый объект в массив `APPS` ниже.
 * Поля с суффиксом `En` необязательны: если их не указать, в английской версии
 * аккуратно отобразится основной текст.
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

export type AppBadge = 'NEW' | 'FREE' | 'BETA' | 'PRO' | 'OPEN SOURCE';

export interface AppDocFaq {
  question: string;
  questionEn?: string;
  answer: string;
  answerEn?: string;
}

export interface AppDocumentation {
  intro: string;
  introEn?: string;
  capabilities: string[];
  capabilitiesEn?: string[];
  installSteps: string[];
  installStepsEn?: string[];
  installNote?: string;
  installNoteEn?: string;
  faq: AppDocFaq[];
  privacy: string;
  privacyEn?: string;
}

export interface AppItem {
  id: string;
  name: string;
  shortDescription: string;
  shortDescriptionEn?: string;
  platforms: string[];
  version: string;
  badge?: AppBadge;
  icon: string;
  iconUrl?: string;
  tags: string[];
  downloadUrl: string;
  githubUrl: string;
  docs: AppDocumentation;
}

export const APPS: AppItem[] = [
  {
    id: 'clearcore',
    name: 'ClearCore',
    shortDescription:
      'Бесплатная портативная утилита для Windows 10 и 11: сохраняет прогресс игр, настройки программ и ветки реестра в один клик. Сама находит установленные игры, фильтрует лишний кэш, упаковывает копии в ZIP-архивы или облако и корректно восстанавливает их даже после переустановки системы — без установки и телеметрии.',
    shortDescriptionEn:
      'Free portable utility for Windows 10 and 11 that backs up game saves, app settings, and registry keys in one click. Auto-detects installed games, skips temporary cache, packs snapshots into ZIP archives or cloud folders, and restores cleanly even on a fresh Windows install — with zero installation or telemetry.',
    platforms: ['Windows 11', 'Windows 10'],
    version: 'v1.0.3',
    badge: 'FREE',
    icon: 'Shield',
    iconUrl: '/apps/clearcore-logo.png',
    tags: [
      'бэкап',
      'резервные копии',
      'сохранения',
      'игры',
      'реестр',
      'backup',
      'portable',
    ],
    downloadUrl:
      'https://github.com/CClearHub/ClearCore/releases/latest/download/ClearCore.exe',
    githubUrl: 'https://github.com/CClearHub',
    docs: {
      intro:
        'ClearCore — бесплатная портативная программа для резервного копирования и умного восстановления данных на Windows 10 и 11. Она сохраняет прогресс игр, конфигурации рабочих программ и нужные ветки реестра, а при переезде на чистую систему автоматически подстраивает пути и буквы дисков. Работает без инсталлятора и сторонних библиотек — достаточно одного файла.',
      introEn:
        'ClearCore is a free portable backup and smart restore manager for Windows 10 and 11. It preserves game saves, application configs, and registry keys, and automatically adapts user paths and drive letters when moving to a fresh Windows install. Works as a single standalone executable with zero dependencies.',
      capabilities: [
        'Сама находит установленные игры и их сохранения по обновляемой базе;',
        'Находит настройки любых программ в AppData, ProgramData, Документах, MS Store и реестре — достаточно перетащить ярлык .lnk или .exe;',
        'Автоматически отсеивает временный кэш, логи и отчёты о сбоях, сохраняя только важные конфиги и моды;',
        'Зеркалирует файлы в папки Storage и создаёт сжатые ZIP-архивы с автоочисткой старых копий;',
        'Защищает уже готовые бэкапы от случайной перезаписи и поддерживает облачную синхронизацию с автообновлением.',
      ],
      capabilitiesEn: [
        'Automatically detects installed games and save locations using an updatable database;',
        'Locates app settings across AppData, ProgramData, Documents, MS Store, and the Registry — just drop a .lnk or .exe;',
        'Filters out temporary caches, logs, and crash dumps while keeping important configs and mods;',
        'Mirrors backups into Storage folders and creates rotating ZIP snapshots automatically;',
        'Protects existing backups from accidental overwrites and supports cloud sync with built-in OTA updates.',
      ],
      installSteps: [
        'Скачайте ClearCore.exe по кнопке «Скачать» на сайте или со страницы релизов на GitHub.',
        'Положите файл в любую удобную папку (программа портативная — рядом автоматически появятся config.json и папка Storage\\).',
        'Запустите ClearCore.exe. Для работы с папкой Program Files или системными ветками реестра HKLM запускайте утилиту от имени Администратора.',
      ],
      installStepsEn: [
        'Download ClearCore.exe using the Download button on this site or from the GitHub Releases page.',
        'Place the executable into any folder (it is completely portable and creates config.json and Storage\\ next to itself).',
        'Run ClearCore.exe. Run as Administrator when backing up or restoring paths inside Program Files or HKLM registry keys.',
      ],
      installNote:
        'Некоторые антивирусы могут реагировать на неподписанные портативные утилиты, работающие с реестром и системными папками — это типичная ложная тревога. Исходный код полностью открыт, вы можете проверить его самостоятельно на GitHub.',
      installNoteEn:
        'Some antivirus tools may flag unsigned portable utilities that access the Registry and system folders — this is a common false positive. The source code is completely open and can be inspected directly on GitHub.',
      faq: [
        {
          question: 'Что делать при переносе копий на чистую Windows?',
          questionEn: 'How does restore work on a fresh Windows install?',
          answer:
            'Просто скопируйте папку с ClearCore и вашими бэкапами на новую систему и нажмите «Восстановить». Программа сама подставит актуальные %USERPROFILE%, %APPDATA%, %LOCALAPPDATA% и буквы дисков, а при необходимости создаст инструкцию для ручного переноса.',
          answerEn:
            'Simply copy the ClearCore folder and your backups to the new PC and click Restore. ClearCore automatically maps %USERPROFILE%, %APPDATA%, %LOCALAPPDATA%, and drive letters, and generates a manual fallback script if needed.',
        },
        {
          question: 'Не удалится ли старый бэкап, если игра была удалена с ПК?',
          questionEn: 'Will my backup be deleted if I uninstall a game?',
          answer:
            'Нет. В ClearCore включён безопасный режим Only Constructive: если исходная папка на диске исчезла или пуста, программа не затрёт уже сохранённую резервную копию.',
          answerEn:
            'No. ClearCore uses the safe Only Constructive mode by default: if a source folder is missing or empty, it never overwrites your existing backup.',
        },
      ],
      privacy:
        'ClearCore работает полностью локально, не собирает телеметрию и не отправляет статистику на сторонние серверы. Все ваши файлы остаются только у вас на диске или в вашем личном облаке, а исходный код открыт на GitHub.',
      privacyEn:
        'ClearCore runs completely locally with zero telemetry, ads, or analytics. All your backups stay strictly on your drive or your own cloud folder, and the source code is open on GitHub.',
    },
  },
];
