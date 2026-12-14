export function sanitizeUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function buildMailtoHref(
  recipient: string,
  subject: string,
  body: string
): string {
  const safeRecipient = recipient.trim().replace(/[\r\n]/g, '');
  const params = new URLSearchParams();
  if (subject.trim()) params.set('subject', subject.trim());
  if (body.trim()) params.set('body', body.trim());
  const query = params.toString().replace(/\+/g, '%20');
  return `mailto:${encodeURIComponent(safeRecipient)}${query ? `?${query}` : ''}`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) return 'Recently';
  const diffMs = Date.now() - timestamp;
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getFitScoreMeta(score: number | null): {
  label: string;
  colorClass: string;
} {
  if (score === null || Number.isNaN(score)) {
    return { label: 'Unscored', colorClass: 'text-slate-500' };
  }
  if (score >= 80) {
    return { label: 'Strong fit', colorClass: 'text-emerald-400' };
  }
  if (score >= 60) {
    return { label: 'Partial fit', colorClass: 'text-amber-400' };
  }
  return { label: 'Low fit', colorClass: 'text-rose-400' };
}

export function getStatusColorClass(status: string): string {
  switch (status) {
    case 'Won':
      return 'text-emerald-400';
    case 'Interviewing':
      return 'text-blue-400';
    case 'Bid / Email Sent':
      return 'text-sky-400';
    case 'Draft Ready':
      return 'text-amber-400';
    case 'Archived':
      return 'text-slate-500';
    default:
      return 'text-slate-300';
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
