import type { Lang } from './i18n';

export interface ExtractResult {
  url?: string;
  phones: string[];
  whatsapp?: string;
  mapUrl?: string;
  titleGuess?: string;
}

const URL_RE = /(https?:\/\/[^\s<>"']+)/i;
const PHONE_RE = /(\+?\d[\d\s\-().]{7,}\d)/g;
const MAPS_RE = /(https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps[^\s<>"']*|maps\.google\.[a-z.]+[^\s<>"']*|maps\.app\.goo\.gl\/[^\s<>"']*|goo\.gl\/maps\/[^\s<>"']*))/i;
const WA_RE = /(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)(\+?\d{6,20})/i;

function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, '');
}

export function extract(text: string): ExtractResult {
  const res: ExtractResult = { phones: [] };
  if (!text) return res;

  const mapMatch = text.match(MAPS_RE);
  if (mapMatch) res.mapUrl = mapMatch[1];

  const urlMatch = text.match(URL_RE);
  if (urlMatch) res.url = urlMatch[1];

  const waMatch = text.match(WA_RE);
  if (waMatch) {
    res.whatsapp = normalizePhone(waMatch[1]);
    if (!res.phones.includes(res.whatsapp)) res.phones.push(res.whatsapp);
  }

  const phoneMatches = text.match(PHONE_RE) || [];
  for (const p of phoneMatches) {
    const norm = normalizePhone(p);
    const digits = norm.replace(/\D/g, '');
    if (digits.length >= 8 && digits.length <= 16 && !/^(19|20)\d{2}/.test(digits)) {
      if (!res.phones.includes(norm)) res.phones.push(norm);
    }
  }
  if (!res.whatsapp && res.phones.length > 0) {
    res.whatsapp = res.phones[0];
  }

  res.titleGuess = guessTitle(text, res.url);
  return res;
}

function guessTitle(text: string, url?: string): string | undefined {
  const cleaned = text
    .replace(URL_RE, '')
    .replace(MAPS_RE, '')
    .replace(PHONE_RE, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length >= 3) return cleaned.slice(0, 80);
  if (url) {
    try {
      const u = new URL(url);
      return u.hostname.replace('www.', '');
    } catch {
      return undefined;
    }
  }
  return undefined;
}

// Local keyword auto-categorization (Arabic + English).
const KEYWORD_MAP: { categoryId: string; words: string[] }[] = [
  {
    categoryId: 'cat-food',
    words: ['restaurant', 'cafe', 'coffee', 'menu', 'food', 'dining', 'eat', 'مطعم', 'مقهى', 'قهوة', 'مطاعم', 'كافيه', 'وجبات', 'طعام', 'مقبلات', 'مشويات'],
  },
  {
    categoryId: 'cat-materials',
    words: ['cement', 'tiles', 'paint', 'plumber', 'electric', 'contractor', 'building', 'materials', 'maintenance', 'repair', 'tools', 'خرسانة', 'أسمنت', 'بلاط', 'دهان', 'سباكة', 'كهرباء', 'مقاول', 'بناء', 'مواد', 'صيانة', 'إصلاح', 'أدوات'],
  },
  {
    categoryId: 'cat-services',
    words: ['clinic', 'doctor', 'dentist', 'hospital', 'pharmacy', 'medical', 'health', 'salon', 'spa', 'خدمات', 'عيادة', 'طبيب', 'أسنان', 'مستشفى', 'صيدلية', 'طبية', 'صحة', 'صالون', 'مخبر'],
  },
  {
    categoryId: 'cat-edu',
    words: ['course', 'school', 'university', 'research', 'learn', 'study', 'tutorial', 'book', 'lecture', 'paper', 'دورة', 'مدرسة', 'جامعة', 'بحث', 'تعلم', 'دراسة', 'شرح', 'كتاب', 'محاضرة', 'ورقة'],
  },
];

export function autoCategorize(text: string): string | null {
  const t = text.toLowerCase();
  let best: { id: string; score: number } | null = null;
  for (const { categoryId, words } of KEYWORD_MAP) {
    let score = 0;
    for (const w of words) {
      if (t.includes(w.toLowerCase())) score += w.length > 4 ? 2 : 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: categoryId, score };
  }
  return best?.id || null;
}

export function detectPlatform(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('tiktok.com')) return 'tiktok';
  if (t.includes('instagram.com')) return 'instagram';
  if (t.includes('facebook.com') || t.includes('fb.watch')) return 'facebook';
  if (t.includes('youtube.com') || t.includes('youtu.be')) return 'youtube';
  if (t.includes('snapchat.com')) return 'snapchat';
  if (t.includes('twitter.com') || t.includes('x.com')) return 'x';
  if (t.includes('wa.me') || t.includes('whatsapp.com')) return 'whatsapp';
  return 'web';
}

export function googleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function mapsUrl(mapUrl: string | undefined, fallbackQuery?: string): string {
  if (mapUrl) return mapUrl;
  if (fallbackQuery) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
  return 'https://www.google.com/maps';
}

export function mapsUrl(mapUrl: string | undefined, fallbackQuery?: string): string {
  if (mapUrl) {
    const clean = mapUrl.trim();
    const coords = clean.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || clean.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coords) {
      return `https://google.com{coords[1]},${coords[2]}`;
    }
    return clean;
  }
  if (fallbackQuery && fallbackQuery.trim()) {
    return `https://google.com{encodeURIComponent(fallbackQuery.trim())}`;
  }
  return 'https://google.com';
}
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}`;
}

// Simple bilingual matcher used by voice search + text search scoring.
export function matchesQuery(haystack: string, query: string): boolean {
  const h = haystack.toLowerCase();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((term) => h.includes(term));
}

export function platformIcon(platform: string): string {
  switch (platform) {
    case 'tiktok': return '🎵';
    case 'instagram': return '📸';
    case 'facebook': return '📘';
    case 'youtube': return '▶️';
    case 'snapchat': return '👻';
    case 'x': return '✖️';
    case 'whatsapp': return '💬';
    default: return '🔗';
  }
}

export function categoryDisplayName(cat: { nameEn: string; nameAr: string }, lang: Lang): string {
  return lang === 'ar' ? cat.nameAr : cat.nameEn;
}

// Free thumbnail extraction — no API keys, works offline via cached URL.
// YouTube/TikTok have deterministic public preview endpoints; other sites use
// Google's page-screenshot service as a generic fallback.
export function thumbnailForUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '');

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
      if (id && /^[\w-]{6,20}$/.test(id)) return `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
    }
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
      // TikTok oEmbed API returns a JSON thumbnail (no key required).
      return `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
    }
    if (host === 'img.youtube.com') return url;

    // Generic fallback: page screenshot via Google's free s2 service.
    return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
  } catch {
    return undefined;
  }
}
