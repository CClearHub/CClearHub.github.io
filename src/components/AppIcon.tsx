import {
  Activity,
  AppWindow,
  Box,
  Compass,
  Cpu,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Keyboard,
  Layers,
  LayoutGrid,
  Monitor,
  Music2,
  Scissors,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Activity,
  AppWindow,
  Box,
  Compass,
  Cpu,
  FileText,
  FolderKanban,
  Globe,
  Image: ImageIcon,
  Keyboard,
  Layers,
  LayoutGrid,
  Monitor,
  Music2,
  Scissors,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
};

interface AppIconProps {
  name: string;
  iconUrl?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function AppIcon({ name, iconUrl, alt = '', className = 'w-6 h-6', style }: AppIconProps) {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt={alt}
        className={`${className} block object-contain object-center rounded-lg`}
        loading="lazy"
      />
    );
  }

  const IconComponent = ICON_MAP[name] ?? Box;
  return <IconComponent className={className} style={style} aria-hidden="true" />;
}

export function GitHubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
