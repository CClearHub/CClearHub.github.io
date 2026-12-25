import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, SearchX } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { AppCard } from './components/AppCard';
import { DocsView } from './components/DocsView';
import { Header } from './components/Header';
import { APPS, SITE_CONFIG, type Language } from './data/apps';
import { useLatestVersions } from './hooks/useLatestVersions';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('clear-hub-lang');
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'ru';
}

function getDocFromHash(): 'intro' | string | null {
  const hash = window.location.hash;
  if (hash === '#docs') return 'intro';
  if (hash.startsWith('#docs/')) {
    return hash.slice('#docs/'.length) || 'intro';
  }
  return null;
}

export function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDocId, setActiveDocId] = useState<'intro' | string | null>(getDocFromHash);
  const versions = useLatestVersions(APPS);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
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

  // Sync URL hash for browser Back/Forward navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveDocId(getDocFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openDocs = useCallback((docId: 'intro' | string) => {
    setActiveDocId(docId);
    window.location.hash = docId === 'intro' ? '#docs' : `#docs/${docId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeDocs = useCallback(() => {
    setActiveDocId(null);
    if (window.location.hash.startsWith('#docs')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Instant search across name, description, tags, platforms
  const filteredApps = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return APPS;

    return APPS.filter((app) => {
      const haystack = [
        app.name,
        app.shortDescription,
        app.shortDescriptionEn ?? '',
        ...app.tags,
        ...app.platforms,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [searchQuery]);

  // If user searches while in docs view, return to catalog so results are visible
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (activeDocId !== null && value.trim()) {
        setActiveDocId(null);
        if (window.location.hash.startsWith('#docs')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    },
    [activeDocId]
  );

  return (
    <>
      <AmbientBackground />
      <div id="top" className="relative z-10 min-h-screen flex flex-col">
        <Header
          lang={lang}
          onLanguageChange={setLang}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          searchInputRef={searchInputRef}
        />

        <main className="hub-container flex-1 pt-36 pb-8 sm:pt-28 sm:pb-12">
          {activeDocId !== null ? (
            <DocsView
              lang={lang}
              activeDocId={activeDocId}
              versions={versions}
              onSelectDoc={openDocs}
              onBackToCatalog={closeDocs}
            />
          ) : (
            <>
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

              {/* App Catalog Grid */}
              <section aria-label={isEn ? 'App catalog' : 'Каталог приложений'} className="mt-10 sm:mt-12">
                {filteredApps.length > 0 ? (
                  <div
                    className={
                      filteredApps.length === 1
                        ? 'max-w-md mx-auto'
                        : filteredApps.length === 2
                          ? 'max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6'
                          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6'
                    }
                  >
                    {filteredApps.map((app) => (
                      <AppCard
                        key={app.id}
                        lang={lang}
                        app={app}
                        liveVersion={versions[app.id]}
                        onOpenDocs={openDocs}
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
                        ? `No apps matched “${searchQuery}”. Try another query or reset search.`
                        : `По запросу «${searchQuery}» ничего не найдено. Попробуйте изменить запрос.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="mt-5 min-h-11 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>{isEn ? 'Reset search' : 'Сбросить поиск'}</span>
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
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
      </div>
    </>
  );
}

export default App;
