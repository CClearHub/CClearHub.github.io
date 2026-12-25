import { useEffect, useState } from 'react';
import type { AppItem } from '../data/apps';

const CACHE_KEY = 'clear-hub-gh-versions-v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface CachedVersions {
  timestamp: number;
  versions: Record<string, string>;
}

function readCachedVersions(): Record<string, string> | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedVersions;
    if (
      typeof parsed?.timestamp === 'number' &&
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      parsed.versions &&
      typeof parsed.versions === 'object'
    ) {
      return parsed.versions;
    }
  } catch {
    // Ignore storage/JSON errors
  }
  return null;
}

function writeCachedVersions(versions: Record<string, string>): void {
  try {
    const payload: CachedVersions = {
      timestamp: Date.now(),
      versions,
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches the latest release `tag_name` from GitHub Releases for every app
 * that defines `githubRepo`, keeping version badges up to date automatically.
 */
export function useLatestVersions(apps: AppItem[]): Record<string, string> {
  const [versions, setVersions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const app of apps) {
      initial[app.id] = app.version;
    }
    const cached = typeof window !== 'undefined' ? readCachedVersions() : null;
    return cached ? { ...initial, ...cached } : initial;
  });

  useEffect(() => {
    const cached = readCachedVersions();
    if (cached) return;

    let cancelled = false;
    const targets = apps.filter((app) => Boolean(app.githubRepo));
    if (targets.length === 0) return;

    Promise.all(
      targets.map(async (app) => {
        try {
          const res = await fetch(
            `https://api.github.com/repos/${app.githubRepo}/releases/latest`,
            { headers: { Accept: 'application/vnd.github+json' } }
          );
          if (!res.ok) return null;
          const data = (await res.json()) as { tag_name?: string };
          if (typeof data.tag_name === 'string' && data.tag_name.trim()) {
            return [app.id, data.tag_name.trim()] as const;
          }
        } catch {
          // Ignore network errors and keep fallback version
        }
        return null;
      })
    ).then((results) => {
      if (cancelled) return;
      const fetched: Record<string, string> = {};
      for (const entry of results) {
        if (entry) fetched[entry[0]] = entry[1];
      }
      if (Object.keys(fetched).length > 0) {
        setVersions((prev) => {
          const next = { ...prev, ...fetched };
          writeCachedVersions(next);
          return next;
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [apps]);

  return versions;
}
