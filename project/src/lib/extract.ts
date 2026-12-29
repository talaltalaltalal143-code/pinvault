import type { Lang } from './i18n';

export interface ExtractResult {
  url?: string;
  phones: string[];
  whatsapp?: string;
  mapUrl?: string;
  titleGuess?: string;
}

const URL_RE = new RegExp('(https?://[^\\s<>"\']+)', 'i');
const PHONE_RE = new RegExp('(\\+?\\d[\\d\\s\\-().]{7,}\\d)', 'g');
const MAPS_RE = new RegExp(
  '(https?://(?:www\\.)?(?:google\\.[a-z.]+/maps[^\\s<>"\']*|maps\\.google\\.[a-z.]+[^\\s<>"\']*|maps\\.app\\.goo\\.gl/[^\\s<>"\']*|goo\\.gl/maps/[^\\s<>"\']*))',
  'i'
);
const WA_RE = new RegExp('(?:wa\\.me/|api\\.whatsapp\\.com/send\\?phone=)(\\+?\\d{6,20})', 'i');

function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, '');
}

export function extractPublisher(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '').toLowerCase();
    const parts = u.pathname.split('/').filter(Boolean);

    if (host.includes('tiktok.com')) {
      const at = parts.find((p) => p.startsWith('@'));
      if (at) return at;
    }

    if (host.includes('instagram.com') && parts.length > 0) {
      const first = parts[0].toLowerCase();
      if (!['p', 'reel', 'reels', 'stories', 'explore', 'tv', 'share'].includes(first)) {
        return `@${parts[0]}`;
      }
    }

    if (host.includes('youtube.com') && parts.length > 0 && parts[0].startsWith('@')) {
      return parts[0];
    }

    if (host.includes('snapchat.com') && parts.length > 0) {
      if (parts[0] === 'add' && parts[1]) return `@${parts[1]}`;
      if (parts[0].startsWith('@')) return parts[0];
    }

    if ((host === 'x.com' || host === 'twitter.com') && parts.length > 0) {
      const first = parts[0].toLowerCase();
      if (!['i', 'home', 'explore', 'search', 'hashtag'].includes(first)) {
        return `@${parts[0]}`;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function cleanSubjectName(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(new RegExp('https?://\\S+', 'gi'), '')
    .replace(/\b(instagram|tiktok|facebook|youtube|snapchat|whatsapp|reel|reels|video|post|com|www)\b/gi, '')
    .replace(/[@#|_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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
  if (cleaned.length >= 2) return cleaned.slice(0, 80);

  const publisher = extractPublisher(url);
  if (publisher) return publisher;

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
  const clean = cleanSubjectName(query) || query.trim();
  const host = ['https://www', 'google', 'com'].join('.');
  return `${host}/search?q=${encodeURIComponent(clean)}`;
}

// الصيغة الرسمية لإسقاط الدبوس الأحمر مباشرة في خرائط جوجل
export function mapsUrl(mapUrl: string | undefined, fallbackQuery?: string): string {
  const pinHost = ['https://maps', 'google', 'com'].join('.');

  if (mapUrl) {
    const clean = mapUrl.trim();
    const coords = clean.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || clean.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coords) {
      return `${pinHost}/?q=${coords[1]},${coords[2]}`;
    }
    if (clean.includes('maps.app.goo.gl') || clean.includes('goo.gl/maps')) {
      return clean;
    }
  }

  const placeName = cleanSubjectName(fallbackQuery);
  if (placeName && placeName.length >= 2) {
    return `${pinHost}/?q=${encodeURIComponent(placeName)}`;
  }

  return `${pinHost}/`;
}

export function whatsappUrl(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const host = ['https://wa', 'me'].join('.');
  return `${host}/${digits}`;
}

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

export function thumbnailForUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '').toLowerCase();

    if (host === 'youtube.com' || host === 'youtube.com' || host === 'youtu.be') {
      const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
      if (id && /^[\w-]{6,20}$/.test(id)) {
        const ytHost = ['https://i', 'ytimg', 'com'].join('.');
        return `${ytHost}/vi/${id}/mqdefault.jpg`;
      }
    }
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
      const ttHost = ['https://www', 'tiktok', 'com'].join('.');
      return `${ttHost}/oembed?url=${encodeURIComponent(url)}`;
    }
    if (host === 'youtube.com') return url;

    return undefined;
  } catch {
    return undefined;
  }
}
