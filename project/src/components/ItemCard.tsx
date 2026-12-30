import { memo, useEffect, useMemo, useState } from 'react';
import type { Category, SavedItem } from '@/lib/types';
import {
  cleanSubjectName,
  extractPublisher,
  googleSearchUrl,
  mapsUrl,
  platformIcon,
  detectPlatform,
  thumbnailForUrl,
  whatsappUrl,
} from '@/lib/extract';
import { getCategories, putItem } from '@/lib/db';
import { useI18n } from '@/lib/i18n';
import FileViewerModal from '@/components/FileViewerModal';

interface Props {
  item: SavedItem;
  category?: Category;
  categories?: Category[];
  onDelete: (id: string) => void;
  onTogglePin?: (item: SavedItem) => void;
  onMoveItem?: (item: SavedItem, targetCategoryId: string) => void;
  onSetReminder?: (item: SavedItem, reminderAt?: number) => void;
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
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function formatReminderTime(ts: number, lang: 'en' | 'ar'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-OM' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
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
    return { icon: '🎙️', label: lang === 'ar' ? 'صوتي' : 'Audio', sizeText };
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
    return { icon: '📙', label: 'PPT', sizeText };
  }
  if (/\.(zip|rar|7z)$/.test(name)) {
    return { icon: '🗜️', label: 'ZIP', sizeText };
  }
  if (item.fileBlob) {
    const ext = name.split('.').pop()?.toUpperCase();
    return { icon: '📄', label: ext || (lang === 'ar' ? 'ملف' : 'File'), sizeText };
  }
  if (item.mapUrl) {
    return { icon: '🗺️', label: lang === 'ar' ? 'خريطة' : 'Map', sizeText: '' };
  }
  if (item.url) {
    return { icon: '🔗', label: lang === 'ar' ? 'رابط' : 'Link', sizeText: '' };
  }
  return { icon: '📝', label: lang === 'ar' ? 'ملاحظة' : 'Note', sizeText: '' };
}

function ItemCard({ item, categories, onDelete, onTogglePin, onMoveItem, onSetReminder }: Props) {
  const { t, lang } = useI18n();
  const isAr = lang === 'ar';
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [showReminderMenu, setShowReminderMenu] = useState(false);
  const [showMapInput, setShowMapInput] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [placeInput, setPlaceInput] = useState('');
  const [customDateTime, setCustomDateTime] = useState('');
  const [allCats, setAllCats] = useState<Category[]>(categories || []);
  const [localReminder, setLocalReminder] = useState<number | undefined>(item.reminderAt);
  const [localTitle, setLocalTitle] = useState<string>(item.title || '');
  const [localCaption, setLocalCaption] = useState<string>(item.caption || '');
  const [movedOut, setMovedOut] = useState(false);

  useEffect(() => {
    setLocalReminder(item.reminderAt);
  }, [item.reminderAt]);

  useEffect(() => {
    setLocalTitle(item.title || '');
  }, [item.title]);

  useEffect(() => {
    setLocalCaption(item.caption || '');
  }, [item.caption]);

  useEffect(() => {
    if (categories && categories.length > 0) {
      setAllCats(categories);
    } else {
      getCategories().then(setAllCats).catch(() => {});
    }
  }, [categories]);

  const platform = useMemo(() => (item.url ? detectPlatform(item.url) : 'web'), [item.url]);
  const publisher = useMemo(() => extractPublisher(item.url), [item.url]);
  const title = useMemo(() => {
    const raw = localTitle.trim();
    if (!raw || /^(instagram\.com|tiktok\.com|youtube\.com|snapchat\.com|facebook\.com)$/i.test(raw)) {
      return publisher || raw || (isAr ? 'بدون اسم' : 'Untitled');
    }
    return raw;
  }, [localTitle, publisher, isAr]);

  const badge = useMemo(() => getFileBadge(item, lang), [item, lang]);
  const dateText = useMemo(() => formatSavedDate(item.createdAt, lang), [item.createdAt, lang]);

  useEffect(() => {
    if (!item.thumbBlob) {
      setThumbUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.thumbBlob);
    setThumbUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.thumbBlob]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const flashNote = (msg: string, ms = 3500) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(''), ms);
  };

  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const textToRead = [title, localCaption].filter(Boolean).join('. ');
    if (!textToRead) return;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = /[\u0600-\u06FF]/.test(textToRead) ? 'ar-SA' : 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleUpdateNote = async (target: SavedItem, newNote: string) => {
    setLocalCaption(newNote);
    await putItem({ ...target, title, caption: newNote || undefined });
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    flashNote(isAr ? '✅ تم تنزيل الملف! أرفقه الآن في تطبيقات المراسلة أو البريد' : '✅ File downloaded! Attach it in messaging or email', 4500);
  };

  const shareSingleItem = async () => {
    const blobToSend = item.fileBlob || item.audioBlob;
    if (blobToSend) {
      const defaultName = item.audioBlob
        ? `${title.replace(/\s+/g, '_')}.webm`
        : item.fileName || `${title.replace(/\s+/g, '_')}`;
      if (/\.(doc|docx|xls|xlsx|ppt|pptx|zip|rar)$/i.test(defaultName)) {
        triggerDownload(blobToSend, defaultName);
        return;
      }
      const fileToShare = new File([blobToSend], defaultName, {
        type: blobToSend.type || item.fileType || 'application/octet-stream',
      });
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [fileToShare] })) {
        try {
          await navigator.share({ files: [fileToShare], title, text: localCaption || title });
          return;
        } catch (err: unknown) {
          if ((err as { name?: string })?.name === 'AbortError') return;
        }
      }
      triggerDownload(blobToSend, defaultName);
      return;
    }

    const shareText = [title, localCaption, item.url, item.mapUrl].filter(Boolean).join('\n');
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url: item.url || item.mapUrl });
        return;
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard?.writeText(shareText);
      flashNote(isAr ? '✅ تم نسخ الرابط والمعلومات للمشاركة' : '✅ Link copied to share', 3000);
    } catch {}
  };

  const handleMove = async (targetCat: Category) => {
    setShowMoveMenu(false);
    if (onMoveItem) {
      onMoveItem(item, targetCat.id);
      return;
    }
    await putItem({ ...item, categoryId: targetCat.id });
    setMovedOut(true);
  };

  const applyReminder = async (ts?: number) => {
    if (ts && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }
    setLocalReminder(ts);
    setShowReminderMenu(false);
    if (onSetReminder) {
      onSetReminder(item, ts);
    } else {
      await putItem({ ...item, reminderAt: ts });
    }
    flashNote(
      ts ? (isAr ? '⏰ تم ضبط التذكير بنجاح' : '⏰ Reminder set') : isAr ? 'تم إلغاء التذكير' : 'Reminder cleared',
      3000
    );
  };

  const searchSubject = [title, localCaption].filter(Boolean).join(' ');

  const handleOpenMapPin = () => {
    if (item.mapUrl) {
      window.open(mapsUrl(item.mapUrl, searchSubject), '_blank', 'noopener,noreferrer');
      return;
    }
    const clean = cleanSubjectName(searchSubject);
    if (clean && clean.length >= 2) {
      window.open(mapsUrl(undefined, clean), '_blank', 'noopener,noreferrer');
      return;
    }
    setShowMapInput((v) => !v);
    setShowMoveMenu(false);
    setShowReminderMenu(false);
  };

  const savePlaceAndOpenMap = async () => {
    const name = placeInput.trim();
    if (name.length < 2) return;
    setLocalTitle(name);
    setShowMapInput(false);
    await putItem({ ...item, title: name });
    window.open(mapsUrl(undefined, name), '_blank', 'noopener,noreferrer');
  };

  const remoteThumb = useMemo(() => thumbnailForUrl(item.url), [item.url]);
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
    window.open(googleSearchUrl(searchSubject), '_blank', 'noopener,noreferrer');
  };

  if (movedOut) return null;

  const validThumb =
    thumbUrl || (tikTokThumb || (remoteThumb && !remoteThumb.includes('oembed') ? remoteThumb : undefined));

  return (
    <>
      <div className={`card-3d rounded-xl overflow-hidden ${item.pinned ? 'ring-2 ring-amber-400' : ''}`}>
        <div className="p-2.5">
          <div className="flex items-start gap-2.5">
            {validThumb && (
              <img
                src={validThumb}
                alt=""
                onClick={() => (item.fileBlob || item.audioBlob) && setShowViewer(true)}
                className="h-14 w-14 shrink-0 rounded-xl object-cover bg-soft border border-line cursor-pointer"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1 mb-1">
                <span className="inline-flex items-center gap-0.5 rounded-md bg-sky-50 border border-sky-200 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                  <span>{badge.icon}</span>
                  <span>{badge.label}</span>
                </span>
                {badge.sizeText && (
                  <span className="rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800" dir="ltr">
                    {badge.sizeText}
                  </span>
                )}
                {publisher && (
                  <span className="rounded-md bg-pink-50 border border-pink-200 px-1.5 py-0.5 text-[10px] font-bold text-pink-800" dir="ltr">
                    {platformIcon(platform)} {publisher}
                  </span>
                )}
                {localReminder && (
                  <span className="rounded-md bg-purple-50 border border-purple-200 px-1.5 py-0.5 text-[10px] font-bold text-purple-800">
                    ⏰ {formatReminderTime(localReminder, lang)}
                  </span>
                )}
                {dateText && <span className="ms-auto text-[10px] text-faint">{dateText}</span>}
              </div>

              <div className="flex items-start justify-between gap-1.5">
                <h3 className="text-[13px] font-bold text-main leading-snug line-clamp-1 flex-1">{title}</h3>
                <div className="flex items-center gap-1 shrink-0">
                  {onTogglePin && (
                    <button
                      type="button"
                      onClick={() => onTogglePin(item)}
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                        item.pinned ? 'bg-amber-400 text-slate-950' : 'bg-soft2 text-muted'
                      }`}
                    >
                      ⭐
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleSpeak}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      speaking ? 'bg-blue-600 text-white animate-pulse' : 'bg-soft2 text-main'
                    }`}
                  >
                    {speaking ? '⏹' : '🔊'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (confirming ? onDelete(item.id) : setConfirming(true))}
                    onBlur={() => setConfirming(false)}
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      confirming ? 'bg-red-600 text-white' : 'bg-soft2 text-muted'
                    }`}
                  >
                    {confirming ? '✓' : '🗑'}
                  </button>
                </div>
              </div>

              {localCaption && <p className="mt-0.5 text-[11px] text-muted line-clamp-1">{localCaption}</p>}
              {item.phones.length > 0 && (
                <p className="mt-0.5 text-[10px] text-sky-600 font-medium" dir="ltr">
                  📞 {item.phones.join(' · ')}
                </p>
              )}
            </div>
          </div>

          <div className="mt-2 pt-1.5 border-t border-line/60 flex flex-wrap gap-1">
            {(item.mapUrl || item.categoryId === 'cat-food' || item.categoryId === 'cat-services') && (
              <button
                type="button"
                onClick={handleOpenMapPin}
                className="btn-primary flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold"
              >
                <span>📍</span> {t('takeMeThere')}
              </button>
            )}

            {item.whatsapp && (
              <a
                href={whatsappUrl(item.whatsapp)}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-primary flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold"
              >
                <span>💬</span> {t('whatsapp')}
              </a>
            )}

            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-primary flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold"
              >
                <span>{platformIcon(platform)}</span> {t('openLink')}
              </a>
            )}

            {(item.fileBlob || item.audioBlob) && (
              <button
                type="button"
                onClick={() => setShowViewer(true)}
                className="btn-primary flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold"
              >
                <span>{badge.icon}</span> {item.audioBlob ? t('playVoice') : t('viewFile')}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowViewer(true)}
              className="flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2 py-1 text-[10px] font-bold text-sky-800"
            >
              <span>📝</span> {isAr ? 'ملاحظة' : 'Note'}
            </button>

            <button
              type="button"
              onClick={shareSingleItem}
              className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10px] font-bold text-emerald-700"
            >
              <span>📤</span> {isAr ? 'إرسال' : 'Send'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMoveMenu((v) => !v);
                setShowReminderMenu(false);
                setShowMapInput(false);
              }}
              className="flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-1 text-[10px] font-bold text-amber-800"
            >
              <span>📁</span> {isAr ? 'نقل' : 'Move'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowReminderMenu((v) => !v);
                setShowMoveMenu(false);
                setShowMapInput(false);
              }}
              className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold ${
                localReminder ? 'bg-purple-600 border-purple-600 text-white' : 'bg-purple-50 border-purple-200 text-purple-800'
              }`}
            >
              <span>⏰</span> {isAr ? 'تذكير' : 'Remind'}
            </button>

            {cleanSubjectName(searchSubject) && (
              <button
                type="button"
                onClick={openGoogleSearch}
                className="flex items-center gap-1 rounded-full bg-soft border border-line px-2 py-1 text-[10px] font-semibold text-body"
              >
                <span>🔍</span> {t('searchGoogle')}
              </button>
            )}
          </div>

          {showMapInput && (
            <div className="mt-2 rounded-xl bg-soft border border-sky-300 p-2 space-y-1.5">
              <p className="text-[10px] font-bold text-main">
                {isAr ? '📍 اكتب اسم المطعم أو العيادة المحددة لوضع الدبوس على الخريطة:' : '📍 Enter the specific restaurant or clinic name to drop a map pin:'}
              </p>
              <div className="flex items-center gap-1.5">
                <input
                  value={placeInput}
                  onChange={(e) => setPlaceInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && savePlaceAndOpenMap()}
                  placeholder={isAr ? 'اكتب اسم المطعم أو العيادة المحددة…' : 'Enter specific restaurant or clinic name…'}
                  autoFocus
                  className="flex-1 rounded-lg bg-card border border-line px-2.5 py-1.5 text-[11px] text-main"
                />
                <button type="button" onClick={savePlaceAndOpenMap} className="btn-gold rounded-lg px-3 py-1.5 text-[10px] font-bold">
                  {isAr ? 'افتح الخريطة' : 'Open Map'}
                </button>
              </div>
            </div>
          )}

          {showMoveMenu && (
            <div className="mt-2 rounded-xl bg-soft border border-amber-300 p-2 space-y-1.5">
              <p className="text-[10px] font-bold text-main">
                {isAr ? '📁 اختر القسم الجديد لنقل العنصر إليه:' : '📁 Move item to folder:'}
              </p>
              <div className="flex flex-wrap gap-1">
                {allCats
                  .filter((c) => c.id !== item.categoryId)
                  .map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleMove(c)}
                      className="rounded-lg bg-card border border-line px-2 py-1 text-[10px] font-semibold text-main hover:border-amber-400"
                    >
                      {c.icon} {isAr ? c.nameAr : c.nameEn}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {showReminderMenu && (
            <div className="mt-2 rounded-xl bg-soft border border-purple-300 p-2 space-y-1.5">
              <p className="text-[10px] font-bold text-main">
                {isAr ? '⏰ متى تريد أن يذكّرك التطبيق؟' : '⏰ When should KeepTavo remind you?'}
              </p>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => applyReminder(Date.now() + 60 * 60 * 1000)}
                  className="rounded-lg bg-card border border-line px-2 py-1 text-[10px] font-semibold text-main"
                >
                  {isAr ? 'بعد ساعة' : 'In 1h'}
                </button>
                <button
                  type="button"
                  onClick={() => applyReminder(Date.now() + 3 * 60 * 60 * 1000)}
                  className="rounded-lg bg-card border border-line px-2 py-1 text-[10px] font-semibold text-main"
                >
                  {isAr ? 'بعد 3 ساعات' : 'In 3h'}
                </button>
                <button
                  type="button"
                  onClick={() => applyReminder(Date.now() + 24 * 60 * 60 * 1000)}
                  className="rounded-lg bg-card border border-line px-2 py-1 text-[10px] font-semibold text-main"
                >
                  {isAr ? 'غداً' : 'Tomorrow'}
                </button>
                {localReminder && (
                  <button
                    type="button"
                    onClick={() => applyReminder(undefined)}
                    className="rounded-lg bg-red-50 border border-red-200 px-2 py-1 text-[10px] font-bold text-red-600"
                  >
                    {isAr ? 'إلغاء' : 'Clear'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 pt-0.5">
                <input
                  type="datetime-local"
                  value={customDateTime}
                  onChange={(e) => setCustomDateTime(e.target.value)}
                  className="flex-1 rounded-lg bg-card border border-line px-2 py-1 text-[10px] text-main"
                  dir="ltr"
                />
                <button
                  type="button"
                  disabled={!customDateTime}
                  onClick={() => {
                    const ts = new Date(customDateTime).getTime();
                    if (!isNaN(ts) && ts > Date.now()) applyReminder(ts);
                  }}
                  className="btn-gold rounded-lg px-2.5 py-1 text-[10px] font-bold disabled:opacity-40"
                >
                  {isAr ? 'ضبط' : 'Set'}
                </button>
              </div>
            </div>
          )}

          {statusNote && (
            <p className="mt-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              {statusNote}
            </p>
          )}
        </div>
      </div>

      {showViewer && (
        <FileViewerModal
          item={{ ...item, title, caption: localCaption }}
          onClose={() => setShowViewer(false)}
          onUpdateNote={handleUpdateNote}
        />
      )}
    </>
  );
}

export default memo(ItemCard);
