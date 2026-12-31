import { useEffect, useState } from 'react';
import type { SavedItem } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

interface Props {
  item: SavedItem;
  onClose: () => void;
  onUpdateNote: (item: SavedItem, newNote: string) => void;
}

export default function FileViewerModal({ item, onClose, onUpdateNote }: Props) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [note, setNote] = useState(item.caption || '');
  const [savedNote, setSavedNote] = useState(false);

  const activeBlob = item.fileBlob || item.audioBlob;
  const mime = (item.fileType || activeBlob?.type || '').toLowerCase();
  const name = (item.fileName || '').toLowerCase();

  const isImage = mime.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|svg)$/.test(name);
  const isVideo = mime.startsWith('video/') || /\.(mp4|mov|webm|mkv)$/.test(name);
  const isAudio = Boolean(item.audioBlob) || mime.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|webm)$/.test(name);
  const isPdf = mime.includes('pdf') || name.endsWith('.pdf');

  useEffect(() => {
    if (!activeBlob) return;
    const url = URL.createObjectURL(activeBlob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [activeBlob]);

  const handleSaveNote = () => {
    onUpdateNote(item, note.trim());
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-app">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-card px-4 py-3 pt-[calc(env(safe-area-inset-top)+10px)]">
        <h2 className="text-sm font-bold text-main truncate flex-1">{item.title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-soft2 border border-line px-3.5 py-1.5 text-xs font-bold text-main"
        >
          ✕ {isAr ? 'إغلاق' : 'Close'}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 mx-auto w-full max-w-lg">
        {blobUrl && isImage && (
          <div className="rounded-2xl overflow-hidden border border-line bg-black/5 flex items-center justify-center">
            <img src={blobUrl} alt={item.title} className="max-h-[60dvh] w-auto object-contain" />
          </div>
        )}

        {blobUrl && isVideo && (
          <div className="rounded-2xl overflow-hidden border border-line bg-black">
            <video src={blobUrl} controls playsInline className="w-full max-h-[60dvh]" />
          </div>
        )}

        {blobUrl && isAudio && (
          <div className="rounded-2xl border border-line bg-card p-5 text-center space-y-3">
            <div className="text-4xl">🎙️</div>
            <p className="text-xs font-bold text-main">{item.title}</p>
            <audio src={blobUrl} controls className="w-full" />
          </div>
        )}

        {blobUrl && isPdf && (
          <div className="space-y-2">
            <iframe
              src={blobUrl}
              title={item.title}
              className="w-full h-[58dvh] rounded-2xl border border-line bg-white"
            />
            <a
              href={blobUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-primary block w-full rounded-xl py-2.5 text-center text-xs font-bold"
            >
              ↗️ {isAr ? 'فتح في عارض ملء الشاشة' : 'Open Fullscreen'}
            </a>
          </div>
        )}

        {blobUrl && !isImage && !isVideo && !isAudio && !isPdf && (
          <div className="rounded-2xl border border-line bg-card p-5 text-center space-y-3">
            <div className="text-4xl">📄</div>
            <p className="text-xs font-bold text-main">{item.fileName || item.title}</p>
            <a
              href={blobUrl}
              download={item.fileName || item.title}
              className="btn-gold inline-block rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              ⬇️ {isAr ? 'فتح / تنزيل المستند' : 'Open / Download Document'}
            </a>
          </div>
        )}

        <div className="card-3d rounded-2xl p-3.5 space-y-2">
          <label className="block text-xs font-bold text-main">
            📝 {isAr ? 'ملاحظاتك الخاصة على هذا العنصر:' : 'Your Personal Notes on this Item:'}
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            dir="auto"
            placeholder={isAr ? 'اكتب ملخصاً أو ملاحظة تذكيرية هنا…' : 'Write a summary or reminder note here…'}
            className="w-full rounded-xl bg-soft border border-line p-3 text-xs text-main outline-none focus:border-sky-500 resize-none"
          />
          <button
            type="button"
            onClick={handleSaveNote}
            className="btn-gold w-full rounded-xl py-2.5 text-xs font-bold"
          >
            {savedNote ? (isAr ? '✓ تم حفظ الملاحظة' : '✓ Note Saved') : isAr ? '💾 حفظ الملاحظة' : '💾 Save Note'}
          </button>
        </div>
      </div>
    </div>
  );
}
