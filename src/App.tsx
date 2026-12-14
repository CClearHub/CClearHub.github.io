import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { RotateCcw, SearchX } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { AppCard } from './components/AppCard';
import { AppModal } from './components/AppModal';
import { CategoryBar } from './components/CategoryBar';
import { Header } from './components/Header';
import {
  APPS,
  SITE_CONFIG,
  type AppCategory,
  type AppItem,
  type Language,
} from './data/apps';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('clear-hub-lang');
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'ru';
}

export function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeCategory, setActiveCategory] = useState<AppCategory>('Все');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<AppItem | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastFocusedCardRef = useRef<HTMLButtonElement | null>(null);

  const isEn = lang === 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = isEn ? 'Clear Hub — App Directory' : 'Clear Hub — Каталог приложений';
    try {
      window.localStorage.setItem('clear-hub-lang', lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang, isEn]);

  // Category counts across full catalog
  const categoryCounts = useMemo(() => {
    const counts: Record<AppCategory, number> = {
      Все: APPS.length,
      Утилиты: 0,
      'ПК / Windows': 0,
      Android: 0,
      Веб: 0,
    };

    for (const app of APPS) {
      for (const cat of app.categories) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, []);

  // Filtered apps by category + instant search (name, description, tags, platforms)
  const filteredApps = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return APPS.filter((app) => {
      const matchesCategory =
        activeCategory === 'Все' || app.categories.includes(activeCategory);

      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        app.name,
        app.shortDescription,
        app.shortDescriptionEn ?? '',
        app.fullDescription,
        app.fullDescriptionEn ?? '',
        ...app.tags,
        ...app.platforms,
        ...app.categories,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [activeCategory, searchQuery]);

  // Global "/" shortcut to focus search bar
  useEffect(() => {
    const onGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || selectedApp) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) {
        return;
      }

      e.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [selectedApp]);

  // 2D Arrow-Key Grid Navigation for keyboards & Smart TV remotes
  const handleGridKeyDown = useCallback((e: KeyboardEvent<HTMLButtonElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    if (!keys.includes(e.key)) return;

    const current = e.currentTarget;
    const cards = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (cards.length <= 1) return;

    const currentRect = current.getBoundingClientRect();
    const curX = currentRect.left + currentRect.width / 2;
    const curY = currentRect.top + currentRect.height / 2;

    let bestEl: HTMLButtonElement | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const candidate of cards) {
      if (candidate === current) continue;
      const r = candidate.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - curX;
      const dy = cy - curY;

      let valid = false;
      let score = 0;

      if (e.key === 'ArrowRight' && dx > 12) {
        valid = true;
        score = Math.abs(dy) * 3 + dx;
      } else if (e.key === 'ArrowLeft' && dx < -12) {
        valid = true;
        score = Math.abs(dy) * 3 + Math.abs(dx);
      } else if (e.key === 'ArrowDown' && dy > 12) {
        valid = true;
        score = dy + Math.abs(dx) * 0.45;
      } else if (e.key === 'ArrowUp' && dy < -12) {
        valid = true;
        score = Math.abs(dy) + Math.abs(dx) * 0.45;
      }

      if (valid && score < bestScore) {
        bestScore = score;
        bestEl = candidate;
      }
    }

    if (bestEl) {
      e.preventDefault();
      bestEl.focus();
      bestEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }, []);

  const handleSelectApp = useCallback(
    (app: AppItem, triggerElement: HTMLButtonElement | null) => {
      lastFocusedCardRef.current = triggerElement;
      setSelectedApp(app);
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setSelectedApp(null);
    window.setTimeout(() => {
      lastFocusedCardRef.current?.focus();
    }, 10);
  }, []);

  const resetFilters = () => {
    setActiveCategory('Все');
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  return (
    <>
      <AmbientBackground />
      <div id="top" className="relative z-10 min-h-screen flex flex-col">
        <Header
          lang={lang}
          onLanguageChange={setLang}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchInputRef={searchInputRef}
        />

        <main className="hub-container flex-1 pt-36 pb-8 sm:pt-28 sm:pb-12">
          {/* Hero */}
          <section aria-labelledby="hero-heading" className="text-center max-w-3xl mx-auto">
            <img
              src="/clear-hub-logo.png"
              alt={SITE_CONFIG.name}
              className="mx-auto mb-5 h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_14px_32px_rgba(0,0,0,0.75)]"
            />

            <h1
              id="hero-heading"
              className="hero-title font-extrabold bg-gradient-to-b from-white via-neutral-200 to-neutral-500 bg-clip-text text-transparent"
            >
              {SITE_CONFIG.name}
            </h1>

            <p className="hero-subtitle glass-pill mt-4 mx-auto max-w-2xl rounded-2xl px-5 py-3.5 text-neutral-300">
              {SITE_CONFIG.tagline[lang]}
            </p>
          </section>

          {/* Category Filter Strip */}
          <section aria-label={isEn ? 'Category filter' : 'Фильтр категорий'} className="mt-8 sm:mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CategoryBar
                lang={lang}
                activeCategory={activeCategory}
                counts={categoryCounts}
                onSelectCategory={setActiveCategory}
              />

              <p className="text-xs sm:text-sm text-neutral-400 tabular-nums">
                {isEn ? 'Showing:' : 'Показано:'}{' '}
                <span className="font-semibold text-neutral-100">{filteredApps.length}</span>{' '}
                {isEn ? 'of' : 'из'} {APPS.length}
              </p>
            </div>
          </section>

          {/* App Catalog Grid */}
          <section aria-label={isEn ? 'App catalog' : 'Каталог приложений'} className="mt-6 sm:mt-8">
            {filteredApps.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                {filteredApps.map((app, idx) => (
                  <AppCard
                    key={app.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    lang={lang}
                    app={app}
                    onSelect={handleSelectApp}
                    onGridKeyDown={handleGridKeyDown}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-card rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto my-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-neutral-200">
                  <SearchX className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-neutral-100">
                  {isEn ? 'Nothing found' : 'Ничего не найдено'}
                </h2>
                <p className="mt-2 text-sm text-neutral-400">
                  {isEn
                    ? `No apps matched “${searchQuery || activeCategory}”. Try another query or reset filters.`
                    : `По запросу «${searchQuery || activeCategory}» нет подходящих приложений. Попробуйте изменить запрос или сбросить фильтры.`}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 min-h-11 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{isEn ? 'Reset filters' : 'Сбросить фильтры'}</span>
                </button>
              </div>
            )}
          </section>
        </main>

        {/* Minimal Glass Footer */}
        <footer className="mt-12 pb-8 pt-4">
          <div className="hub-container flex justify-center">
            <div className="glass-pill rounded-full px-5 py-2.5 text-xs sm:text-sm text-neutral-400">
              <span>
                © {new Date().getFullYear()} {SITE_CONFIG.authorLabel}
              </span>
            </div>
          </div>
        </footer>

        <AppModal lang={lang} app={selectedApp} onClose={handleCloseModal} />
      </div>
    </>
  );
}

export default App;
