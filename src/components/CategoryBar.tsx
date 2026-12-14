import { useRef, type KeyboardEvent } from 'react';
import { CATEGORIES, type AppCategory, type Language } from '../data/apps';
import { AppIcon } from './AppIcon';

interface CategoryBarProps {
  lang: Language;
  activeCategory: AppCategory;
  counts: Record<AppCategory, number>;
  onSelectCategory: (category: AppCategory) => void;
}

export function CategoryBar({
  lang,
  activeCategory,
  counts,
  onSelectCategory,
}: CategoryBarProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isEn = lang === 'en';

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + dir + CATEGORIES.length) % CATEGORIES.length;
    const nextBtn = buttonRefs.current[nextIndex];
    if (nextBtn) {
      nextBtn.focus();
      onSelectCategory(CATEGORIES[nextIndex].id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={isEn ? 'App categories' : 'Категории приложений'}
      className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-5 -my-4 px-5 -mx-5"
    >
      {CATEGORIES.map((category, index) => {
        const isActive = activeCategory === category.id;
        return (
          <button
            key={category.id}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
              isActive
                ? 'bg-white/16 text-white border border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_18px_rgba(255,255,255,0.14)]'
                : 'glass-pill text-neutral-300 hover:text-white hover:border-white/30'
            }`}
          >
            <AppIcon
              name={category.icon}
              className={`w-4 h-4 ${isActive ? 'text-white' : 'text-neutral-400'}`}
            />
            <span>{isEn ? category.labelEn : category.label}</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-white/[0.08] text-neutral-400'
              }`}
            >
              {counts[category.id] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
