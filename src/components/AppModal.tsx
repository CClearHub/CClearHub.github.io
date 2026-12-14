import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  HardDrive,
  Tag,
  X,
} from 'lucide-react';
import type { AppActionLink, AppItem, AppPreview, Language } from '../data/apps';
import { AppIcon, GitHubIcon } from './AppIcon';

interface AppModalProps {
  lang: Language;
  app: AppItem | null;
  onClose: () => void;
}

function ActionIcon({ icon }: { icon?: AppActionLink['icon'] }) {
  switch (icon) {
    case 'download':
      return <Download className="w-4 h-4" aria-hidden="true" />;
    case 'github':
      return <GitHubIcon className="w-4 h-4" />;
    case 'docs':
      return <BookOpen className="w-4 h-4" aria-hidden="true" />;
    case 'external':
    default:
      return <ExternalLink className="w-4 h-4" aria-hidden="true" />;
  }
}

function PreviewViewport({
  preview,
  appName,
  title,
}: {
  preview: AppPreview;
  appName: string;
  title: string;
}) {
  if (preview.imageUrl) {
    return (
      <img
        src={preview.imageUrl}
        alt={`${appName} — ${title}`}
        className="w-full h-full object-contain rounded-xl"
      />
    );
  }

  const accent = preview.accent || '#ffffff';

  if (preview.mockType === 'mobile') {
    return (
      <div className="w-full h-full flex items-center justify-center p-4">
        <div className="w-40 sm:w-44 h-full max-h-48 rounded-2xl border border-white/20 bg-black/65 p-3 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-8 rounded-full bg-neutral-700" />
            <span className="h-2 w-2 rounded-full bg-white/80" />
          </div>
          <div className="space-y-2 my-auto">
            <div
              className="h-14 rounded-xl border border-white/15"
              style={{
                background: `linear-gradient(135deg, ${accent}24 0%, rgba(255,255,255,0.04) 100%)`,
              }}
            />
            <div className="h-2.5 w-3/4 rounded-full bg-neutral-700/80" />
            <div className="h-2 w-1/2 rounded-full bg-neutral-800" />
          </div>
          <div className="flex gap-1.5">
            <span className="h-5 flex-1 rounded-lg bg-white/20" />
            <span className="h-5 w-8 rounded-lg bg-neutral-800/90" />
          </div>
        </div>
      </div>
    );
  }

  if (preview.mockType === 'terminal') {
    return (
      <div className="w-full h-full p-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-xl border border-white/15 bg-black/75 p-3.5 font-mono text-xs text-neutral-300 space-y-2">
          <div className="flex items-center gap-1.5 pb-1 border-b border-white/10">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="ml-2 text-[11px] text-neutral-500">{appName.toLowerCase()} — console</span>
          </div>
          <p className="text-neutral-400">
            <span className="text-white">$</span> init --profile clear-crystal
          </p>
          <p className="text-neutral-200">✓ Engine ready in 14ms</p>
          <div className="h-2 w-2/3 rounded bg-neutral-800" />
          <div className="h-2 w-1/2 rounded bg-neutral-800/70" />
        </div>
      </div>
    );
  }

  // Default desktop / web crystal glass UI preview
  return (
    <div className="w-full h-full p-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-white/15 bg-black/65 p-3.5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
          </div>
          <span className="h-2 w-24 rounded-full bg-neutral-800" />
          <span className="h-4 w-10 rounded-md bg-white/15" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="col-span-1 space-y-2">
            <div className="h-5 rounded-lg bg-white/10" />
            <div className="h-5 rounded-lg bg-white/[0.05]" />
            <div className="h-5 rounded-lg bg-white/[0.05]" />
          </div>
          <div
            className="col-span-2 h-20 rounded-lg border border-white/15 p-2.5 flex flex-col justify-between"
            style={{
              background: `linear-gradient(135deg, ${accent}1c 0%, rgba(255,255,255,0.03) 100%)`,
            }}
          >
            <span className="h-2.5 w-1/2 rounded-full bg-white/30" />
            <div className="flex gap-2">
              <span className="h-6 flex-1 rounded-md bg-white/10" />
              <span className="h-6 flex-1 rounded-md bg-white/10" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppModal({ lang, app, onClose }: AppModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const isEn = lang === 'en';

  useEffect(() => {
    setSlideIndex(0);
  }, [app?.id]);

  useEffect(() => {
    if (!app) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [app, onClose]);

  if (!app) return null;

  const previews = app.previews.length > 0 ? app.previews : [];
  const activePreview = previews[slideIndex] ?? previews[0];

  const fullDescription = isEn
    ? (app.fullDescriptionEn ?? app.fullDescription)
    : app.fullDescription;
  const features = isEn ? (app.featuresEn ?? app.features) : app.features;
  const sizeLabel = isEn ? (app.sizeEn ?? app.size) : app.size;
  const updatedLabel = isEn ? (app.updatedAtEn ?? app.updatedAt) : app.updatedAt;

  const handlePrev = () => {
    setSlideIndex((prev) => (prev - 1 + previews.length) % previews.length);
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev + 1) % previews.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-app-title"
        className="glass-modal relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 text-neutral-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <AppIcon
                name={app.icon}
                iconUrl={app.iconUrl}
                alt={app.name}
                className="w-7 h-7 text-white"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="modal-app-title"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-white"
                >
                  {app.name}
                </h2>
                {app.badge && (
                  <span className="rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {app.badge}
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-400">
                <span className="font-semibold text-neutral-200">{app.version}</span>
                {sizeLabel && (
                  <span className="inline-flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                    {sizeLabel}
                  </span>
                )}
                {updatedLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {updatedLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close modal' : 'Закрыть окно'}
            className="glass-pill flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-300 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Full Description */}
        <p className="mt-5 text-sm sm:text-base leading-relaxed text-neutral-300">
          {fullDescription}
        </p>

        {/* Preview Carousel */}
        {activePreview && (
          <div className="mt-5 rounded-2xl border border-white/15 bg-black/45 overflow-hidden">
            <div className="relative h-44 sm:h-52 bg-gradient-to-br from-white/[0.04] via-black/70 to-white/[0.02]">
              <PreviewViewport
                preview={activePreview}
                appName={app.name}
                title={isEn ? (activePreview.titleEn ?? activePreview.title) : activePreview.title}
              />

              {previews.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={isEn ? 'Previous slide' : 'Предыдущий слайд'}
                    className="glass-pill absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-neutral-200 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={isEn ? 'Next slide' : 'Следующий слайд'}
                    className="glass-pill absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-neutral-200 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-white/10 bg-black/35">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-neutral-200">
                  {isEn ? (activePreview.titleEn ?? activePreview.title) : activePreview.title}
                </p>
                <p className="text-xs text-neutral-400">
                  {isEn ? (activePreview.captionEn ?? activePreview.caption) : activePreview.caption}
                </p>
              </div>

              {previews.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {previews.map((item, idx) => {
                    const itemTitle = isEn ? (item.titleEn ?? item.title) : item.title;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={
                          isEn
                            ? `Show preview ${idx + 1}: ${itemTitle}`
                            : `Показать превью ${idx + 1}: ${itemTitle}`
                        }
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex ? 'w-6 bg-white' : 'w-2 bg-neutral-600 hover:bg-neutral-400'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Features */}
        {features.length > 0 && (
          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              {isEn ? 'Key features' : 'Ключевые возможности'}
            </h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-neutral-200"
                >
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5 text-neutral-200"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Platforms & Tags */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {(isEn ? (app.platformsEn ?? app.platforms) : app.platforms).map((platform) => (
            <span
              key={platform}
              className="rounded-lg border border-white/20 bg-white/[0.08] px-2.5 py-1 text-xs font-medium text-neutral-100"
            >
              {platform}
            </span>
          ))}
          {app.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-neutral-400"
            >
              <Tag className="w-3 h-3" aria-hidden="true" />
              {tag}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 pt-4 border-t border-white/12 flex flex-wrap items-center gap-3">
          {app.links.map((link) => {
            const isPrimary = link.variant === 'primary';
            const isSecondary = link.variant === 'secondary';
            const linkLabel = isEn ? (link.labelEn ?? link.label) : link.label;
            return (
              <a
                key={link.label}
                href={link.url}
                target={link.url.startsWith('http') ? '_blank' : undefined}
                rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                  isPrimary
                    ? 'bg-white text-neutral-950 shadow-[0_6px_24px_rgba(255,255,255,0.2)] hover:bg-neutral-200'
                    : isSecondary
                      ? 'glass-pill text-neutral-100 hover:border-white/40 hover:text-white'
                      : 'border border-white/15 text-neutral-300 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <ActionIcon icon={link.icon} />
                <span>{linkLabel}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
