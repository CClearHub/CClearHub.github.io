import { BookOpen, Download } from 'lucide-react';
import type { AppBadge, AppItem, Language } from '../data/apps';
import { AppIcon, GitHubIcon } from './AppIcon';

interface AppCardProps {
  lang: Language;
  app: AppItem;
  liveVersion?: string;
  onOpenDocs: (appId: string) => void;
}

const BADGE_STYLES: Record<AppBadge, string> = {
  NEW: 'bg-white/16 text-white border-white/35',
  FREE: 'bg-white/14 text-white border-white/30',
  'OPEN SOURCE': 'bg-white/12 text-neutral-100 border-white/25',
  BETA: 'bg-neutral-500/20 text-neutral-200 border-white/20',
  PRO: 'bg-white/20 text-white border-white/40',
};

export function AppCard({ lang, app, liveVersion, onOpenDocs }: AppCardProps) {
  const isEn = lang === 'en';
  const description = isEn ? (app.shortDescriptionEn ?? app.shortDescription) : app.shortDescription;
  const displayVersion = liveVersion ?? app.version;

  return (
    <article className="glass-card relative flex h-full w-full flex-col rounded-2xl p-6 sm:p-7 text-left">
      {/* Top Row: Icon + Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/[0.06] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
          <AppIcon
            name={app.icon}
            iconUrl={app.iconUrl}
            alt={app.name}
            className="h-full w-full text-neutral-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {app.badge && (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${BADGE_STYLES[app.badge]}`}
            >
              {app.badge}
            </span>
          )}
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
            {displayVersion}
          </span>
        </div>
      </div>

      {/* Title & Full Description */}
      <div className="mt-5">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          {app.name}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">
          {description}
        </p>
      </div>

      {/* Action Buttons: Download + GitHub, and full-width Documentation */}
      <div className="mt-auto pt-6 space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={app.downloadUrl}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 shadow-[0_6px_22px_rgba(255,255,255,0.18)] hover:bg-neutral-200 active:scale-[0.98] transition-all"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Download' : 'Скачать'}</span>
          </a>

          <a
            href={app.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-pill min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-100 hover:border-white/40 hover:text-white active:scale-[0.98] transition-all"
          >
            <GitHubIcon className="w-4 h-4 shrink-0" />
            <span>GitHub</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => onOpenDocs(app.id)}
          className="glass-pill w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-100 hover:border-white/40 hover:text-white active:scale-[0.99] transition-all cursor-pointer"
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isEn ? 'Documentation' : 'Документация'}</span>
        </button>
      </div>
    </article>
  );
}
