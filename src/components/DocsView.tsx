import { ArrowLeft, BookOpen, Download, Info, ShieldCheck } from 'lucide-react';
import { APPS, SITE_CONFIG, type Language } from '../data/apps';
import { AppIcon, GitHubIcon } from './AppIcon';

interface DocsViewProps {
  lang: Language;
  activeDocId: 'intro' | string;
  versions: Record<string, string>;
  onSelectDoc: (docId: 'intro' | string) => void;
  onBackToCatalog: () => void;
}

export function DocsView({
  lang,
  activeDocId,
  versions,
  onSelectDoc,
  onBackToCatalog,
}: DocsViewProps) {
  const isEn = lang === 'en';
  const activeApp =
    activeDocId === 'intro' ? null : (APPS.find((item) => item.id === activeDocId) ?? APPS[0] ?? null);

  return (
    <div className="space-y-5">
      {/* Back to catalog bar */}
      <div>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="glass-pill min-h-10 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-neutral-200 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{isEn ? 'Back to catalog' : 'Назад к каталогу'}</span>
        </button>
      </div>

      {/* Two-column layout matching nova.gratis/docs/ in Clear Hub monochrome glass */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 items-start">
        {/* Sidebar */}
        <aside
          aria-label={isEn ? 'Documentation navigation' : 'Навигация по документации'}
          className="glass-card rounded-2xl p-4 sm:p-5 lg:sticky lg:top-24"
        >
          <div>
            <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              {isEn ? 'General' : 'Общее'}
            </p>
            <ul className="mt-2 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectDoc('intro')}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    activeApp === null
                      ? 'bg-white/14 text-white border border-white/25'
                      : 'text-neutral-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {isEn ? 'Introduction' : 'Введение'}
                </button>
              </li>
            </ul>
          </div>

          <div className="mt-5">
            <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              {isEn ? 'Products' : 'Продукты'}
            </p>
            <ul className="mt-2 space-y-1">
              {APPS.map((app) => {
                const isSelected = activeApp?.id === app.id;
                return (
                  <li key={app.id}>
                    <button
                      type="button"
                      onClick={() => onSelectDoc(app.id)}
                      className={`w-full flex items-center gap-2.5 text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white/14 text-white border border-white/25'
                          : 'text-neutral-300 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      <AppIcon
                        name={app.icon}
                        iconUrl={app.iconUrl}
                        alt=""
                        className="w-5 h-5 shrink-0"
                      />
                      <span className="truncate">{app.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main Content Panel */}
        <section className="glass-card rounded-3xl p-5 sm:p-8 lg:p-10 text-neutral-200 min-w-0">
          {activeApp === null ? (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {isEn ? `Documentation — ${SITE_CONFIG.name}` : `Документация ${SITE_CONFIG.name}`}
                </h1>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-neutral-300">
                  {isEn
                    ? 'Welcome to the Clear Hub documentation center. Here you will find clear guides on installation, usage, and troubleshooting for all our apps.'
                    : 'Добро пожаловать в центр документации экосистемы Clear Hub. Здесь собраны подробные руководства по установке, настройке и решению вопросов для всех наших программ.'}
                </p>
              </div>

              {/* Callout */}
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Info className="w-4 h-4 shrink-0 text-neutral-200" aria-hidden="true" />
                  <span>{isEn ? 'In short' : 'Коротко о главном'}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  {isEn
                    ? 'All Clear Hub apps are free, work without registration or ads, collect zero telemetry, and their source code is completely open on GitHub.'
                    : 'Все приложения Clear Hub бесплатны, работают без регистрации и рекламы, не собирают телеметрию, а их исходный код полностью открыт на GitHub.'}
                </p>
              </div>

              {/* Product Cards */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {isEn ? 'Our products' : 'Наши продукты'}
                </h2>
                <p className="mt-1.5 text-sm text-neutral-400">
                  {isEn
                    ? 'Select a section in the menu or click a product card below:'
                    : 'Выберите интересующий раздел в меню или перейдите по карточке ниже:'}
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {APPS.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onSelectDoc(app.id)}
                      className="glass-pill rounded-2xl p-4 text-left hover:border-white/35 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <AppIcon
                          name={app.icon}
                          iconUrl={app.iconUrl}
                          alt={app.name}
                          className="w-10 h-10 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate">{app.name}</p>
                          <p className="text-xs text-neutral-400">{versions[app.id] ?? app.version}</p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-neutral-300 line-clamp-3">
                        {isEn ? (app.shortDescriptionEn ?? app.shortDescription) : app.shortDescription}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              {/* App Docs Header */}
              <div className="border-b border-white/10 pb-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/[0.06] p-1.5">
                    <AppIcon
                      name={activeApp.icon}
                      iconUrl={activeApp.iconUrl}
                      alt={activeApp.name}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      {activeApp.name}
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-neutral-400">
                      {versions[activeApp.id] ?? activeApp.version} · {activeApp.platforms.join(' / ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={activeApp.downloadUrl}
                    className="min-h-10 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{isEn ? 'Download' : 'Скачать'}</span>
                  </a>
                  <a
                    href={activeApp.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill min-h-10 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-neutral-100 hover:border-white/40 transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>

              {/* Intro */}
              <p className="text-sm sm:text-base leading-relaxed text-neutral-300">
                {isEn ? (activeApp.docs.introEn ?? activeApp.docs.intro) : activeApp.docs.intro}
              </p>

              {/* Capabilities */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {isEn ? `What ${activeApp.name} can do` : `Что умеет ${activeApp.name}`}
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm sm:text-base text-neutral-300 list-disc pl-5">
                  {(isEn
                    ? (activeApp.docs.capabilitiesEn ?? activeApp.docs.capabilities)
                    : activeApp.docs.capabilities
                  ).map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Installation & Launch */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {isEn ? 'Installation and launch' : 'Установка и запуск'}
                </h2>
                <ol className="mt-3 space-y-2.5 text-sm sm:text-base text-neutral-300 list-decimal pl-5">
                  {(isEn
                    ? (activeApp.docs.installStepsEn ?? activeApp.docs.installSteps)
                    : activeApp.docs.installSteps
                  ).map((step) => (
                    <li key={step} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>

                {(activeApp.docs.installNote || activeApp.docs.installNoteEn) && (
                  <div className="mt-4 rounded-2xl border border-white/15 bg-white/[0.04] p-4 text-sm leading-relaxed text-neutral-300 flex items-start gap-3">
                    <BookOpen className="w-4 h-4 shrink-0 mt-1 text-neutral-200" aria-hidden="true" />
                    <p>
                      {isEn
                        ? (activeApp.docs.installNoteEn ?? activeApp.docs.installNote)
                        : activeApp.docs.installNote}
                    </p>
                  </div>
                )}
              </div>

              {/* FAQ */}
              {activeApp.docs.faq.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {isEn ? 'Common questions and solutions' : 'Частые вопросы и решения'}
                  </h2>
                  {activeApp.docs.faq.map((item) => (
                    <div
                      key={item.question}
                      className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5"
                    >
                      <h3 className="text-base font-semibold text-white">
                        {isEn ? (item.questionEn ?? item.question) : item.question}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                        {isEn ? (item.answerEn ?? item.answer) : item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Privacy */}
              <div className="rounded-2xl border border-white/15 bg-white/[0.035] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-base font-bold text-white">
                  <ShieldCheck className="w-5 h-5 text-neutral-200" aria-hidden="true" />
                  <span>{isEn ? 'Privacy' : 'Приватность'}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  {isEn ? (activeApp.docs.privacyEn ?? activeApp.docs.privacy) : activeApp.docs.privacy}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
