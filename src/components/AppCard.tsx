import { forwardRef, type KeyboardEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { AppBadge, AppItem, Language } from '../data/apps';
import { AppIcon } from './AppIcon';

interface AppCardProps {
  lang: Language;
  app: AppItem;
  onSelect: (app: AppItem, triggerElement: HTMLButtonElement | null) => void;
  onGridKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

const BADGE_STYLES: Record<AppBadge, string> = {
  NEW: 'bg-white/16 text-white border-white/35',
  FREE: 'bg-white/12 text-neutral-100 border-white/25',
  'OPEN SOURCE': 'bg-white/12 text-neutral-100 border-white/25',
  BETA: 'bg-neutral-500/20 text-neutral-200 border-white/20',
  PRO: 'bg-white/20 text-white border-white/40',
};

export const AppCard = forwardRef<HTMLButtonElement, AppCardProps>(function AppCard(
  { lang, app, onSelect, onGridKeyDown },
  ref
) {
  const isEn = lang === 'en';
  const description = isEn ? (app.shortDescriptionEn ?? app.shortDescription) : app.shortDescription;
  const platforms = isEn ? (app.platformsEn ?? app.platforms) : app.platforms;

  return (
    <button
      ref={ref}
      type="button"
      data-app-card="true"
      onClick={(e) => onSelect(app, e.currentTarget)}
      onKeyDown={onGridKeyDown}
      className="glass-card group relative flex h-full w-full flex-col rounded-2xl p-5 sm:p-6 text-left cursor-pointer"
    >
      {/* Top Row: Icon + Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
          <AppIcon
            name={app.icon}
            iconUrl={app.iconUrl}
            alt={app.name}
            className="w-6 h-6 text-neutral-100"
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
            {app.version}
          </span>
        </div>
      </div>

      {/* Title & Short Description */}
      <div className="mt-4">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-100 group-hover:text-white transition-colors">
          {app.name}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-400 line-clamp-2">
          {description}
        </p>
      </div>

      {/* Platforms & Cue */}
      <div className="mt-auto pt-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {platforms.slice(0, 2).map((platform) => (
            <span
              key={platform}
              className="rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-neutral-300"
            >
              {platform}
            </span>
          ))}
        </div>

        <div className="flex justify-end">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-neutral-200 group-hover:text-white transition-colors">
            {isEn ? 'Details' : 'Подробнее'}
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </button>
  );
});
