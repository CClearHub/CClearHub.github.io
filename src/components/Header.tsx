import { useEffect, useRef, useState, type RefObject } from 'react';
import { Search, X } from 'lucide-react';
import { SITE_CONFIG, type Language } from '../data/apps';

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}

export function Header({
  lang,
  onLanguageChange,
  searchQuery,
  onSearchChange,
  searchInputRef,
}: HeaderProps) {
  const isEn = lang === 'en';
  const [hideTopRow, setHideTopRow] = useState(false);
  const lastScrollY = useRef(0);
  const lastToggleAt = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      const now = performance.now();

      if (currentY <= 24) {
        setHideTopRow(false);
      } else if (now - lastToggleAt.current > 180) {
        if (delta > 8 && currentY > 72) {
          setHideTopRow((prev) => {
            if (!prev) lastToggleAt.current = now;
            return true;
          });
        } else if (delta < -10) {
          setHideTopRow((prev) => {
            if (prev) lastToggleAt.current = now;
            return false;
          });
        }
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 glass-bar transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        hideTopRow
          ? '-translate-y-[52px] sm:-translate-y-full'
          : 'translate-y-0'
      }`}
    >
      <div className="hub-container py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3">
        {/* Top Row on Mobile (fades while header slides up cleanly) / Left & Right on Desktop */}
        <div
          className={`order-1 w-full sm:w-auto sm:contents flex items-center justify-between gap-2 mb-3 sm:mb-0 transition-opacity duration-200 ${
            hideTopRow
              ? 'opacity-0 pointer-events-none sm:opacity-100 sm:pointer-events-auto'
              : 'opacity-100'
          }`}
        >
          {/* Brand Logo */}
          <a
            href="#top"
            className="flex items-center gap-2.5 sm:gap-3 group rounded-xl py-1 pr-1 sm:pr-2 transition-opacity hover:opacity-95 shrink-0"
          >
            <img
              src="/clear-hub-logo.png"
              alt={SITE_CONFIG.name}
              className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 object-contain drop-shadow-[0_2px_10px_rgba(255,255,255,0.16)] transition-transform duration-300 group-hover:scale-105"
            />
            <span className="flex flex-col leading-none">
              <span className="text-base sm:text-xl font-bold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                {SITE_CONFIG.name}
              </span>
              <span className="text-[11px] font-medium text-neutral-400 tracking-wide mt-0.5 hidden sm:block">
                {isEn ? 'App & Tool Directory' : 'Каталог приложений'}
              </span>
            </span>
          </a>

          {/* Social Links + Language Switcher (aligned right) */}
          <div className="order-2 sm:order-3 ml-auto sm:ml-0 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <nav aria-label={isEn ? 'Project links' : 'Ссылки проекта'} className="flex items-center gap-1.5 sm:gap-2">
              <a
                href={SITE_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                title="Telegram"
                className="glass-pill crystal-shine group flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl hover:border-white/40 transition-colors"
              >
                <img
                  src="/icons/telegram-crystal.png"
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5 sm:h-7 sm:w-7 object-contain drop-shadow-[0_2px_8px_rgba(255,255,255,0.18)] transition-transform duration-300 group-hover:scale-110"
                />
              </a>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="glass-pill crystal-shine crystal-shine-delay group flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl hover:border-white/40 transition-colors"
              >
                <img
                  src="/icons/github-crystal.png"
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5 sm:h-7 sm:w-7 object-contain drop-shadow-[0_2px_8px_rgba(255,255,255,0.18)] transition-transform duration-300 group-hover:scale-110"
                />
              </a>
            </nav>

            {/* RU / EN Language Switcher */}
            <div
              role="group"
              aria-label={isEn ? 'Language switcher' : 'Переключение языка'}
              className="glass-pill inline-flex h-9 sm:h-11 items-center rounded-xl p-1 gap-0.5"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('ru')}
                aria-pressed={lang === 'ru'}
                className={`h-7 sm:h-9 px-2 sm:px-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  lang === 'ru'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                aria-pressed={lang === 'en'}
                className={`h-7 sm:h-9 px-2 sm:px-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Quick Search */}
        <div className="order-3 sm:order-2 w-full sm:w-auto sm:flex-1 sm:max-w-md lg:max-w-lg">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isEn ? 'Search apps and tags...' : 'Поиск приложений и тегов...'}
              aria-label={isEn ? 'Search app catalog' : 'Поиск по каталогу приложений'}
              className={`w-full h-11 pl-10 ${searchQuery ? 'pr-11' : 'pr-4 md:pr-12'} rounded-xl bg-white/[0.05] border border-white/15 text-sm text-neutral-100 placeholder:text-neutral-400 focus:border-white/45 focus:bg-white/[0.08] transition-colors [&::-webkit-search-cancel-button]:hidden`}
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  searchInputRef.current?.focus();
                }}
                aria-label={isEn ? 'Clear search' : 'Очистить поиск'}
                className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="hidden md:inline-flex items-center justify-center absolute right-3 px-2 py-0.5 text-[11px] font-medium text-neutral-400 bg-white/[0.06] border border-white/15 rounded-md pointer-events-none"
              >
                /
              </kbd>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
