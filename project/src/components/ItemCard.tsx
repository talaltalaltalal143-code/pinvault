import { useEffect, useState } from 'react';
import type { Category, SavedItem } from '@/lib/types';
import {
  categoryDisplayName,
  googleSearchUrl,
  mapsUrl,
  platformIcon,
  detectPlatform,
  thumbnailForUrl,
  whatsappUrl,
} from '@/lib/extract';
import { useI18n } from '@/lib/i18n';

interface Props {
  item: SavedItem;
  category?: Category;
  onDelete: (id: string) => void;
  onTogglePin?: (item: SavedItem) => void;
}

function formatByteSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatSavedDate(ts: number, lang: 'en' | 'ar'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-OM' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function getFileBadge(item: SavedItem, lang: 'en' | 'ar'): { icon: string; label: string; sizeText: string } {
  const name = (item.fileName || '').toLowerCase();
  const type = (item.fileType || '').toLowerCase();
  const sizeText = formatByteSize(item.fileBlob?.size || item.audioBlob?.size);

  if (item.audioBlob || type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|webm)$/.test(name)) {
    return { icon: '🎙️', label: lang === 'ar' ? 'ملف صوتي' : 'Audio', sizeText };
  }
  if (type.startsWith('video/') || /\.(mp4|mov|avi|mkv)$/.test(name)) {
    return { icon: '🎬', label: lang === 'ar' ? 'فيديو' : 'Video', sizeText };
  }
  if (type.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|svg)$/.test(name)) {
    return { icon: '🖼️', label: lang === 'ar' ? 'صورة' : 'Image', sizeText };
  }
  if (type.includes('pdf') || name.endsWith('.pdf')) {
    return { icon: '📕', label: 'PDF', sizeText };
  }
  if (/\.(doc|docx)$/.test(name) || type.includes('word')) {
    return { icon: '📘', label: 'Word', sizeText };
  }
  if (/\.(xls|xlsx|csv)$/.test(name) || type.includes('excel') || type.includes('spreadsheet')) {
    return { icon: '📗', label: 'Excel', sizeText };
  }
  if (/\.(ppt|pptx)$/.test(name) || type.includes('powerpoint') || type.includes('presentation')) {
    return { icon: '📙', label: 'PowerPoint', sizeText };
  }
  if (/\.(zip|rar|7z)$/.test(name)) {
    return { icon: '🗜️', label: lang === 'ar' ? 'ملف مضغوط' : 'Archive', sizeText };
  }
  if (item.fileBlob) {
    const ext = name.split('.').pop()?.toUpperCase();
    return { icon: '📄', label: ext || (lang === 'ar' ? 'مستند' : 'File'), sizeText };
  }
  if (item.mapUrl) {
    return { icon: '🗺️', label: lang === 'ar' ? 'موقع خريطة' : 'Location', sizeText: '' };
  }
  if (item.url) {
    return { icon: '🔗', label: lang === 'ar' ? 'رابط' : 'Link', sizeText: '' };
  }
  return { icon: '📝', label: lang === 'ar' ? 'ملاحظة' : 'Note', sizeText: '' };
}

export default function ItemCard({ item, category, onDelete, onTogglePin }: Props) {
  const { t, lang } = useI18n();
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const platform = item.url ? detectPlatform(item.url) : 'web';
  const title = item.title || (lang === 'ar' ? 'بدون اسم' : 'Untitled');
  const badge = getFileBadge(item, lang);
  const dateText = formatSavedDate(item.createdAt, lang);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = [title, item.caption].filter(Boolean).join('. ');
    if (!textToRead) return;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    const hasArabic = /[\u0600-\u06FF]/.test(textToRead);
    utterance.lang = hasArabic ? 'ar-SA' : 'en-US';
    utterance.rate = 0.95;

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const shareSingleItem = async () => {
    try {
      const blobToSend = item.fileBlob || item.audioBlob;
      if (blobToSend) {
        const defaultName = item.audioBlob
          ? `${title.replace(/\s+/g, '_')}.webm`
          : item.fileName || `${title.replace(/\s+/g, '_')}`;
        const fileToShare = new File([blobToSend], defaultName, {
          type: blobToSend.type || item.fileType || 'application/octet-stream',
        });

        if (navigator.canShare?.({ files: [fileToShare] })) {
          await navigator.share({
            files: [fileToShare],
            title: title,
            text: item.caption || title,
          });
          return;
        }

        const url = URL.createObjectURL(blobToSend);
        const a = document.createElement('a');
        a.href = url;
        a.download = defaultName;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      const shareText = [title, item.caption, item.url, item.mapUrl].filter(Boolean).join('\n');
      if (navigator.share) {
        await navigator.share({ title, text: shareText, url: item.url || item.mapUrl });
      } else {
        await navigator.clipboard?.writeText(shareText);
      }
    } catch {
    }
  };

  const remoteThumb = thumbnailForUrl(item.url);
  const [tikTokThumb, setTikTokThumb] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (remoteThumb && remoteThumb.includes('tiktok.com')) {
      fetch(remoteThumb)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { thumbnail_url?: string } | null) => {
          if (!cancelled && data?.thumbnail_url) setTikTokThumb(data.thumbnail_url);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [remoteThumb]);

  const openGoogleSearch = () => {
    window.open(googleSearchUrl(item.title || ''), '_blank', 'noopener,noreferrer');
  };

  const openAudio = () => {
    if (!item.audioBlob) return;
    if (audioUrl && playing) {
      const a = new Audio(audioUrl);
      a.pause();
      setPlaying(false);
      return;
    }
    const url = URL.createObjectURL(item.audioBlob);
    setAudioUrl(url);
    const a = new Audio(url);
    a.onended = () => setPlaying(false);
    setPlaying(true);
    a.play().catch(() => setPlaying(false));
  };

  const actions: { icon: string; label: string; href?: string; onClick?: () => void }[] = [];
  if (item.mapUrl || item.categoryId === 'cat-food' || item.categoryId === 'cat-services') {
    actions.push({ icon: '🚗', label: t('takeMeThere'), href: mapsUrl(item.mapUrl, item.title) });
  }
  if (item.whatsapp) actions.push({ icon: '💬', label: t('whatsapp'), href: whatsappUrl(item.whatsapp) });
  if (item.url) actions.push({ icon: platformIcon(platform), label: t('openLink'), href: item.url });
  if (item.fileBlob) {
    actions.push({
      icon: badge.icon,
      label: `${t('viewFile')} (${badge.label})`,
      href: URL.createObjectURL(item.fileBlob),
    });
  }
  if (item.audioBlob) actions.push({ icon: playing ? '⏸️' : '▶️', label: playing ? '…' : t('playVoice'), onClick: openAudio });

  const showThumb = item.thumbBlob || (item.thumbUrl ?? (tikTokThumb || (remoteThumb && !remoteThumb.includes('oembed') ? remoteThumb : undefined)));

  return (
    <div className={`card-3d rounded-2xl overflow-hidden animate-fade-in ${item.pinned ? 'ring-2 ring-amber-400' : ''}`}>
      {showThumb && (
        <div className="relative h-28 bg-soft">
          {item.thumbBlob ? (
            thumbUrl ? (
              <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <ThumbSetter blob={item.thumbBlob} onReady={setThumbUrl} />
            )
          ) : (
            <img
              src={item.thumbUrl || tikTokThumb || remoteThumb}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          )}
          <span className="absolute bottom-2 start-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white">
            {platformIcon(platform)} {category ? categoryDisplayName(category, lang) : ''}
          </span>
        </div>
      )}
      <div className="p-3">
        {/* شارة تحديد نوع الملف + حجمه + تاريخ الحفظ */}
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-800">
              <span>{badge.icon}</span>
              <span>{badge.label}</span>
            </span>
            {badge.sizeText && (
              <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800" dir="ltr">
                {badge.sizeText}
              </span>
            )}
          </div>
          {dateText && (
            <span className="text-[10px] font-medium text-faint">
              📅 {dateText}
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-main leading-snug line-clamp-2 flex-1">{title}</h3>
          <div className="flex items-center gap-1.5 shrink-0">
            {onTogglePin && (
              <button
                onClick={() => onTogglePin(item)}
                title={lang === 'ar' ? 'تثبيت في المفضلة' : 'Pin to top'}
                className={`rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
                  item.pinned ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-soft2 text-muted'
                }`}
              >
                ⭐
              </button>
            )}
            <button
              onClick={toggleSpeak}
              title={lang === 'ar' ? 'استمع للمحتوى' : 'Listen'}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                speaking ? 'bg-blue-600 text-white animate-pulse' : 'bg-soft2 text-main hover:bg-blue-100'
              }`}
            >
              {speaking ? (lang === 'ar' ? '⏹ إيقاف' : '⏹ Stop') : (lang === 'ar' ? '🔊 استمع' : '🔊 Listen')}
            </button>
            <button
              onClick={() => (confirming ? onDelete(item.id) : setConfirming(true))}
              onBlur={() => setConfirming(false)}
              className={`rounded-full px-2 py-0.5 text-xs font-semibold transition-colors ${
                confirming ? 'bg-red-600 text-white' : 'bg-soft2 text-muted'
              }`}
            >
              {confirming ? '✓' : '🗑'}
            </button>
          </div>
        </div>

        {item.caption && <p className="mt-0.5 text-xs text-muted line-clamp-2">{item.caption}</p>}

        {item.phones.length > 0 && (
          <p className="mt-1 text-[11px] text-sky-600 font-medium" dir="ltr">
            📞 {item.phones.join(' · ')}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {actions.map((a, i) =>
            a.href ? (
              <a
                key={i}
                href={a.href}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-primary flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <span>{a.icon}</span> {a.label}
              </a>
            ) : (
              <button
                key={i}
                onClick={a.onClick}
                className="btn-primary flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <span>{a.icon}</span> {a.label}
              </button>
            )
          )}

          <button
            onClick={shareSingleItem}
            className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 active:scale-95 transition-transform"
          >
            <span>📤</span> {lang === 'ar' ? 'إرسال الملف' : 'Send Item'}
          </button>

          {item.title && (
            <button
              onClick={openGoogleSearch}
              className="flex items-center gap-1 rounded-full bg-soft border border-line px-2.5 py-1.5 text-[11px] font-semibold text-body"
            >
              <span>🔍</span> {t('searchGoogle')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ThumbSetter({ blob, onReady }: { blob: Blob; onReady: (url: string) => void }) {
  return (
    <img
      alt=""
      className="h-full w-full object-cover"
      ref={(el) => {
        if (el && el.src === '') {
          const url = URL.createObjectURL(blob);
          el.src = url;
          onReady(url);
        }
      }}
    />
  );
}
