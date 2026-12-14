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
  githubRepo?: string;
  badge?: AppBadge;
  icon: string;
  iconUrl?: string;
  tags: string[];
  downloadUrl: string;
  githubUrl: string;
  docs: AppDocumentation;
  /** Временно скрыть приложение с сайта (карточка, поиск, документация). */
  hidden?: boolean;
}

const ALL_APPS: AppItem[] = [
  {
    id: 'clearcore',
    name: 'ClearCore',
    shortDescription:
      'Бесплатная портативная утилита для Windows 10 и 11: сохраняет прогресс игр, настройки программ и ветки реестра в один клик. Сама находит установленные игры, фильтрует лишний кэш, упаковывает копии в ZIP-архивы или облако и корректно восстанавливает их даже после переустановки системы — без установки и телеметрии.',
    shortDescriptionEn:
      'Free portable utility for Windows 10 and 11 that backs up game saves, app settings, and registry keys in one click. Auto-detects installed games, skips temporary cache, packs snapshots into ZIP archives or cloud folders, and restores cleanly even on a fresh Windows install — with zero installation or telemetry.',
    platforms: ['Windows 11', 'Windows 10'],
    version: 'v1.0.3',
    githubRepo: 'CClearHub/ClearCore',
    badge: 'FREE',
    icon: 'Shield',
    iconUrl: '/apps/clearcore-logo.png?v=3',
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
  {
    id: 'gravecord',
    name: 'Shadowcord',
    hidden: true,
    shortDescription:
      'Нативный клиент Discord для Windows 10 и 11 на Rust (GPUI) без Electron и лишнего расхода памяти. Включает встроенный SOCKS5 (TCP + UDP для голоса и стримов) и HTTP-прокси, 328 плагинов Vencord/Equicord, магазин тем, QuickCSS и автообновления без перезапуска.',
    shortDescriptionEn:
      'Native Rust (GPUI) Discord client for Windows 10 and 11 without Electron bloat. Features built-in SOCKS5 (TCP + UDP for voice and Go Live) and HTTP proxy support, 328 built-in Vencord/Equicord plugins, a theme store, QuickCSS, and live updates without restarting.',
    platforms: ['Windows 11', 'Windows 10'],
    version: 'v0.6.0.5',
    githubRepo: 'SHADXWBXRN244/gravecord',
    badge: 'FREE',
    icon: 'MessageSquare',
    iconUrl: '/apps/shadowcord-logo.png?v=3',
    tags: [
      'discord',
      'shadowcord',
      'rust',
      'прокси',
      'socks5',
      'vencord',
      'темы',
      'клиент',
    ],
    downloadUrl:
      'https://github.com/SHADXWBXRN244/gravecord/releases/latest/download/gravecord-setup.exe',
    githubUrl: 'https://github.com/SHADXWBXRN244/gravecord',
    docs: {
      intro:
        'Shadowcord (Proxy Edition) — лёгкий нативный клиент Discord для Windows 10 и 11, написанный на Rust (GPUI) без браузерного движка Electron и DLL-инжекторов. Содержит 328 встроенных плагинов Vencord и Equicord, редактор тем и собственный сетевой стек с нативной поддержкой SOCKS5 TCP/UDP и HTTP-прокси.',
      introEn:
        'Shadowcord (Proxy Edition) is a lightweight native Discord client for Windows 10 and 11 built in Rust (GPUI) with no Electron overhead or DLL injectors. Includes 328 built-in Vencord & Equicord plugins, a theme store, and native SOCKS5 TCP/UDP + HTTP proxy support.',
      capabilities: [
        'Работает нативно на Rust + GPUI — заметно меньше потребление ОЗУ и CPU по сравнению со стандартным Discord;',
        'Встроенный SOCKS5 (TCP и UDP ASSOCIATE для голоса и Go Live) и HTTP-прокси прямо в настройках, плюс авто-фоллбэк на прямое соединение;',
        'Проксирование WebView2 для капчи при входе, встроенных плееров и Activities;',
        '328 встроенных плагинов Vencord/Equicord, магазин тем BetterDiscord, свои обои с затемнением и редактор QuickCSS;',
        'Встроенный Questify (автовыполнение заданий Orbs) и подписанные автообновления.',
      ],
      capabilitiesEn: [
        'Runs natively on Rust + GPUI with dramatically lower RAM and CPU usage than Electron Discord;',
        'Built-in SOCKS5 (TCP + UDP ASSOCIATE for voice & Go Live) and HTTP proxy with optional fallback to direct;',
        'Automatic WebView2 proxy forwarding for login captchas, embeds, and Activities;',
        '328 built-in Vencord/Equicord plugins, BetterDiscord theme store, custom backgrounds, and QuickCSS editor;',
        'Built-in Questify automation and signed automatic updates.',
      ],
      installSteps: [
        'Скачайте установщик gravecord-setup.exe по кнопке «Скачать» на сайте (или портативный архив gravecord-portable.zip со страницы релизов на GitHub).',
        'Запустите установщик и следуйте мастеру установки на Windows 10/11.',
        'При необходимости нажмите кнопку Proxy прямо на экране входа (или в Settings → Proxy), чтобы указать локальный SOCKS5/HTTP прокси.',
      ],
      installStepsEn: [
        'Download gravecord-setup.exe via the Download button (or grab gravecord-portable.zip from GitHub Releases).',
        'Run the installer on Windows 10/11.',
        'If needed, click Proxy right on the login screen (or Settings → Proxy) to configure your local SOCKS5/HTTP proxy.',
      ],
      installNote:
        'Для работы голосовых каналов и демонстрации экрана Go Live через SOCKS5 ваш прокси-клиент (v2rayN, NekoBox, Clash Verge, sing-box) должен разрешать UDP forwarding.',
      installNoteEn:
        'For voice channels and Go Live screen sharing over SOCKS5, ensure UDP forwarding is enabled in your proxy client (v2rayN, NekoBox, Clash Verge, sing-box).',
      faq: [
        {
          question: 'Как быстро проверить работу прокси в Shadowcord?',
          questionEn: 'How do I test my proxy connection in Shadowcord?',
          answer:
            'Откройте Proxy на экране входа или Settings → Proxy, включите Enable Proxy, выберите схему SOCKS5 (рекомендуется для голоса), введите хост/порт (например 127.0.0.1:20808) и нажмите Test Connection — проверятся оба канала TCP и UDP.',
          answerEn:
            'Open Proxy on the login screen or Settings → Proxy, enable Proxy, select SOCKS5, enter host and port (e.g. 127.0.0.1:20808), and click Test Connection to verify both TCP and UDP.',
        },
        {
          question: 'Нужно ли перезапускать клиент после изменения прокси?',
          questionEn: 'Do I need to restart Shadowcord after changing proxy settings?',
          answer:
            'Нет. При нажатии Save & Apply HTTP-пулы, Gateway, голос и WebView2 переключаются на лету без перезапуска программы.',
          answerEn:
            'No. Clicking Save & Apply updates HTTP pools, Gateway, voice, and WebView2 on the fly without restarting.',
        },
      ],
      privacy:
        'Shadowcord — проект с открытым исходным кодом под лицензией GPL-3.0-or-later. Весь код и сборка релизов доступны в репозитории на GitHub. Учтите, что использование сторонних клиентов Discord выполняется на ваше усмотрение.',
      privacyEn:
        'Shadowcord is open source under GPL-3.0-or-later, with full source code and automated builds available on GitHub. Note that third-party Discord clients are used at your own discretion.',
    },
  },
];

export const APPS: AppItem[] = ALL_APPS.filter((app) => !app.hidden);
