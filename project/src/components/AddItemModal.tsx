import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, ItemType } from '@/lib/types';
import { MAX_FILE_BYTES } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { autoCategorize, categoryDisplayName, extract } from '@/lib/extract';
import { compressImage, startVoiceRecorder, type VoiceRecorderHandle } from '@/lib/media';

interface Props {
  categories: Category[];
  defaultCategoryId?: string;
  initialText?: string;
  isPro?: boolean;
  onClose: () => void;
  onSave: (draft: ItemDraft) => void;
}

export interface ItemDraft {
  type: ItemType;
  title: string;
  text: string;
  categoryId: string;
  file?: File;
  audioBlob?: Blob;
}

export default function AddItemModal({
  categories,
  defaultCategoryId,
  initialText,
  isPro = true,
  onClose,
  onSave,
}: Props) {
  const { t, lang } = useI18n();
  const isAr = lang === 'ar';
  const [text, setText] = useState(initialText || '');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId || '');
  const [file, setFile] = useState<File | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recording, setRecording] = useState(false);
  const [tooLarge, setTooLarge] = useState(false);
  const [error, setError] = useState('');
  const recorderRef = useRef<VoiceRecorderHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const suggestedId = useMemo(() => {
    if (defaultCategoryId) return defaultCategoryId;
    if (!text.trim()) return null;
    return autoCategorize(text);
  }, [text, defaultCategoryId]);

  useEffect(() => {
    if (suggestedId) setCategoryId(suggestedId);
  }, [suggestedId]);

  const parsed = extract(text);
  const detectedType: ItemType = audioBlob
    ? 'voice'
    : file
      ? 'file'
      : parsed.url || parsed.mapUrl || parsed.phones.length
        ? 'link'
        : 'note';

  const onPickFile = async (f: File | null) => {
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) {
      setTooLarge(true);
      setFile(null);
      return;
    }
    setTooLarge(false);
    if (f.type.startsWith('image/')) {
      const compressed = await compressImage(f);
      const asFile = new File([compressed], f.name, { type: compressed.type || f.type });
      setFile(asFile);
    } else {
      setFile(f);
    }
    if (!title && f.name) setTitle(f.name.replace(/\.[^.]+$/, ''));
  };

  const toggleRecording = async () => {
    if (recording) {
      setRecording(false);
      const blob = await recorderRef.current?.stop();
      if (blob) setAudioBlob(blob);
      return;
    }
    try {
      const maxDurationMs = isPro ? 120 * 60 * 1000 : 60 * 1000;
      recorderRef.current = await startVoiceRecorder(maxDurationMs);
      setAudioBlob(null);
      setRecording(true);
      if (!isPro) {
        setTimeout(async () => {
          if (recorderRef.current) {
            setRecording(false);
            const blob = await recorderRef.current.stop();
            if (blob) setAudioBlob(blob);
          }
        }, 60 * 1000);
      }
    } catch {
      setError(t('micDenied'));
    }
  };

  const save = () => {
    const finalTitle = title.trim() || parsed.titleGuess || '';
    if (!finalTitle && !text.trim() && !file && !audioBlob) return;
    onSave({
      type: detectedType,
      title: finalTitle,
      text: text.trim(),
      categoryId: categoryId || categories[0]?.id || '',
      file: file || undefined,
      audioBlob: audioBlob || undefined,
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <div className="min-h-dvh bg-app">
      <header className="sticky top-0 z-10 bg-app border-b border-line px-3.5 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
        <div className="mx-auto max-w-md flex items-center justify-between">
          <h2 className="text-base font-bold text-main">➕ {t('addTitle')}</h2>
          <button
            onClick={onClose}
            className="rounded-full bg-soft2 border border-line px-3.5 py-2 text-xs font-bold text-body"
          >
            ✕ {t('cancel')}
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-md p-4 pb-10">
        <button
          onClick={() => {
            navigator.clipboard
              ?.readText?.()
              .then((clip) => {
                if (clip && clip.trim()) setText((prev) => (prev ? prev + '\n' + clip.trim() : clip.trim()));
              })
              .catch(() => {});
          }}
          className="btn-primary w-full rounded-2xl py-3 text-sm font-bold flex items-center justify-center gap-2"
        >
          📋 {t('pasteLink')}
        </button>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          dir="auto"
          placeholder={t('linkPlaceholder')}
          className="mt-3 w-full rounded-2xl bg-soft border-2 border-line px-4 py-3 text-sm text-main placeholder:text-faint outline-none focus:border-sky-500 resize-none"
        />

        {(parsed.url || parsed.mapUrl || parsed.phones.length > 0) && (
          <div className="mt-2 rounded-2xl bg-sky-50 border border-sky-500/25 p-2.5">
            <p className="text-[11px] font-bold text-sky-700">✨ {t('detected')}</p>
            {parsed.url && (
              <p className="mt-0.5 truncate text-[11px] text-body" dir="ltr">
                🔗 {parsed.url}
              </p>
            )}
            {parsed.mapUrl && <p className="mt-0.5 text-[11px] text-body">🗺️ {t('mapDetected')}</p>}
            {parsed.phones.length > 0 && (
              <p className="mt-0.5 text-[11px] text-body" dir="ltr">
                📞 {t('phoneDetected')}: {parsed.phones.join(', ')}
              </p>
            )}
          </div>
        )}

        <label className="mt-3 block text-xs font-semibold text-muted">{t('titleField')}</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={isAr ? 'اكتب اسم المطعم أو العيادة المحددة هنا…' : 'Enter the specific restaurant or clinic name here…'}
          dir="auto"
          className="mt-1 w-full rounded-2xl bg-soft border-2 border-line px-4 py-3 text-sm text-main placeholder:text-faint outline-none focus:border-sky-500"
        />
        <p className="mt-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] text-amber-900 leading-relaxed">
          {isAr
            ? '💡 نصيحة: عند حفظ رابط مطعم أو عيادة، اكتب اسم المطعم أو العيادة المحددة بوضوح هنا ليضع تطبيق الخرائط الدبوس على موقعه بدقة 100%.'
            : '💡 Tip: When saving a restaurant or clinic link, enter the specific restaurant or clinic name clearly here so the maps app drops a pin on its location accurately.'}
        </p>

        <label className="mt-3 block text-xs font-semibold text-muted">{t('category')}</label>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {categories.map((c) => {
            const selected = categoryId === c.id;
            const isSuggested = suggestedId === c.id && !selected;
            return (
              <button
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 px-1.5 py-2 text-center transition-all ${
                  selected
                    ? 'border-sky-500 bg-sky-50 scale-[1.02] shadow-md shadow-sky-100'
                    : isSuggested
                      ? 'border-dashed border-sky-400 bg-sky-50/60'
                      : 'border-line bg-soft'
                }`}
              >
                <span className="text-lg leading-none">{c.icon}</span>
                <span
                  className={`text-[10px] font-semibold leading-tight line-clamp-2 ${selected ? 'text-sky-700' : 'text-body'}`}
                >
                  {categoryDisplayName(c, lang)}
                </span>
                {isSuggested && (
                  <span className="absolute -top-1.5 end-1 rounded-full bg-sky-500 px-1.5 py-px text-[8px] font-bold text-white">
                    ✨
                  </span>
                )}
                {selected && (
                  <span className="absolute -top-1.5 end-1 rounded-full bg-sky-500 px-1.5 py-px text-[8px] font-bold text-white">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
          className="hidden"
          onChange={(e) => onPickFile(e.target.files?.[0] || null)}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`mt-3 w-full rounded-2xl border-2 border-dashed py-3 text-xs font-semibold transition-colors ${
            file ? 'border-green-500/50 text-green-600' : 'border-line text-muted'
          }`}
        >
          {file ? `✓ ${file.name} (${formatSize(file.size)})` : `📎 ${t('attachFile')}`}
        </button>
        {tooLarge && (
          <p className="mt-2 rounded-2xl bg-amber-50 border border-amber-500/40 p-2.5 text-xs text-amber-700 leading-relaxed">
            ⚠️ {t('fileTooLarge')}
          </p>
        )}

        <button
          onClick={toggleRecording}
          className={`mt-2 w-full rounded-2xl border-2 border-dashed py-3 text-xs font-semibold transition-colors ${
            recording
              ? 'border-red-500/50 text-red-600 animate-pulse'
              : audioBlob
                ? 'border-green-500/50 text-green-600'
                : 'border-line text-muted'
          }`}
        >
          {recording
            ? `⏹️ ${t('stopRecording')}`
            : audioBlob
              ? `✓ ${t('voiceRecorded')}`
              : isPro
                ? `🎙️ ${t('recordVoice')}`
                : isAr
                  ? '🎙️ تسجيل صوتي تجريبي (دقيقة واحدة مجاناً)'
                  : '🎙️ Trial Voice Recording (1 min free)'}
        </button>

        {error && <p className="mt-2 text-xs text-red-600 text-center">{error}</p>}

        <div className="mt-4 flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl bg-soft2 border border-line py-3 text-sm font-semibold text-body"
          >
            {t('cancel')}
          </button>
          <button onClick={save} className="btn-gold flex-1 rounded-2xl py-3 text-sm font-bold">
            💾 {t('save')}
          </button>
        </div>
      </div>
    </div>
  );
}
