import { useState } from 'react';
import type { Category } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

interface Props {
  categories: Category[];
  counts: Record<string, number>;
  lockedMap: Record<string, string>;
  onOpen: (catId: string) => void;
  onToggleLock: (cat: Category) => void;
  onSharePack: (cat: Category) => void;
  onDeleteCategory: (catId: string) => void;
  onAddCustom: () => void;
  onImportPack: () => void;
}

export default function CategoryGrid({
  categories,
  counts,
  lockedMap,
  onOpen,
  onToggleLock,
  onSharePack,
  onDeleteCategory,
  onAddCustom,
  onImportPack,
}: Props) {
  const { t, lang } = useI18n();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [pinnedCats, setPinnedCats] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kt-pinned-cats') || '[]') as string[];
    } catch {
      return [];
    }
  });

  const togglePinCat = (catId: string) => {
    setPinnedCats((prev) => {
      const next = prev.includes(catId) ? prev.filter((id) => id !== catId) : [catId, ...prev];
      localStorage.setItem('kt-pinned-cats', JSON.stringify(next));
      return next;
    });
  };

  const sortedCategories = [...categories].sort((a, b) => {
    const aPinned = pinnedCats.includes(a.id);
    const bPinned = pinnedCats.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return 0;
  });

  return (
    <div className="grid grid-cols-2 gap-3">
      {sortedCategories.map((cat) => {
        const isConfirming = confirmId === cat.id;
        const isPinned = pinnedCats.includes(cat.id);
        const isLocked = Boolean(lockedMap?.[cat.id] || cat.pinHash);
        return (
          <div
            key={cat.id}
            className={`card-3d relative flex flex-col justify-between rounded-2xl p-3 transition-all ${
              isPinned ? 'ring-2 ring-amber-400 shadow-md' : ''
            }`}
            style={{ background: `linear-gradient(150deg, #ffffff, ${cat.color}14)` }}
          >
            {/* أزرار القفل والنجمة في الزاوية العلوية */}
            <div className="absolute top-2.5 end-2.5 z-20 flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLock?.(cat);
                }}
                title={
                  isLocked
                    ? lang === 'ar'
                      ? 'القسم مقفل برقم سري (اضغط للإدارة)'
                      : 'Folder locked with PIN'
                    : lang === 'ar'
                      ? 'قفل القسم برقم سري'
                      : 'Lock folder with PIN'
                }
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all active:scale-90 ${
                  isLocked
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-soft2/90 text-muted hover:bg-rose-100'
                }`}
              >
                {isLocked ? '🔒' : '🔓'}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePinCat(cat.id);
                }}
                title={lang === 'ar' ? 'تثبيت القسم في الأعلى' : 'Pin folder to top'}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all active:scale-90 ${
                  isPinned
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-soft2/90 text-muted hover:bg-amber-100'
                }`}
              >
                ⭐
              </button>
            </div>

            <button type="button" onClick={() => onOpen(cat.id)} className="w-full text-start">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-2xl"
                style={{ background: `${cat.color}26`, boxShadow: `0 3px 8px ${cat.color}30` }}
              >
                {cat.icon}
              </div>
              <p className="mt-2 text-sm font-bold text-main leading-snug min-h-[2.2rem] line-clamp-2">
                {lang === 'ar' ? cat.nameAr : cat.nameEn}
              </p>
              <p className="mt-0.5 text-xs text-faint">
                {isLocked
                  ? lang === 'ar'
                    ? '🔒 محمي برقم سري'
                    : '🔒 PIN Protected'
                  : `${counts[cat.id] || 0} ${t('items')}`}
              </p>
            </button>

            <div className="mt-2.5 pt-2 border-t border-line/60 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSharePack(cat)}
                className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-blue-50 border border-blue-200 py-1.5 px-1.5 text-[11px] font-bold text-blue-700 active:scale-95 transition-transform"
              >
                <span>📤</span>
                <span>{lang === 'ar' ? 'إرسال' : 'Send'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isConfirming) {
                    onDeleteCategory(cat.id);
                    setConfirmId(null);
                  } else {
                    setConfirmId(cat.id);
                  }
                }}
                onBlur={() => setConfirmId(null)}
                className={`flex-1 flex items-center justify-center gap-1 rounded-xl border py-1.5 px-1.5 text-[11px] font-bold active:scale-95 transition-colors ${
                  isConfirming
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-red-50/70 border-red-200 text-red-600'
                }`}
              >
                <span>{isConfirming ? '✓' : '🗑'}</span>
                <span>{isConfirming ? (lang === 'ar' ? 'تأكيد' : 'Sure?') : (lang === 'ar' ? 'حذف' : 'Delete')}</span>
              </button>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={onAddCustom}
        className="card-3d flex flex-col justify-between rounded-2xl p-3 text-start border-2 border-dashed border-line bg-soft"
      >
        <div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-xl text-main shadow-sm">＋</div>
          <p className="mt-2 text-sm font-bold text-main leading-snug">
            {lang === 'ar' ? 'قسم جديد' : 'New Folder'}
          </p>
        </div>
        <p className="mt-2 text-[11px] text-faint">
          {lang === 'ar' ? 'أنشئ تصنيفك الخاص' : 'Create custom folder'}
        </p>
      </button>

      <button
        type="button"
        onClick={onImportPack}
        className="card-3d flex flex-col justify-between rounded-2xl p-3 text-start border-2 border-dashed border-emerald-400/70 bg-emerald-50/40"
      >
        <div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-sm">📥</div>
          <p className="mt-2 text-sm font-bold text-emerald-800 leading-snug">
            {lang === 'ar' ? 'استلام قسم' : 'Receive Folder'}
          </p>
        </div>
        <p className="mt-2 text-[11px] text-emerald-700/80">
          {lang === 'ar' ? 'ملف مُرسل من صديق' : 'From friend / WhatsApp'}
        </p>
      </button>
    </div>
  );
}

export function NewCategoryModal({ onCreate, onClose }: { onCreate: (cat: Category) => void; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('⭐');
  const icons = ['⭐', '🏠', '🛒', '✈️', '⚽', '💼', '🎨', '🔧', '🎁', '🌿', '📱', '👕'];
  const palette = ['#f97316', '#eab308', '#22c55e', '#0ea5e9', '#ec4899', '#8b5cf6'];
  const color = palette[name.length % palette.length];

  return (
    <div className="min-h-dvh bg-app">
      <header className="sticky top-0 z-10 bg-app border-b border-line px-3.5 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
        <div className="mx-auto max-w-md flex items-center justify-between">
          <h2 className="text-base font-bold text-main">⭐ {lang === 'ar' ? 'قسم جديد' : 'New Folder'}</h2>
          <button onClick={onClose} className="rounded-full bg-soft2 border border-line px-3.5 py-2 text-xs font-bold text-body">
            ✕ {t('cancel')}
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-md p-4 pb-10">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('newCategoryName')}
          className="w-full rounded-2xl bg-soft border-2 border-line px-4 py-3 text-sm text-main placeholder:text-faint outline-none focus:border-sky-500"
        />
        <p className="mt-3 text-xs font-semibold text-muted">{t('categoryIcon')}</p>
        <div className="mt-2 grid grid-cols-6 gap-1.5">
          {icons.map((ic) => (
            <button
              key={ic}
              onClick={() => setIcon(ic)}
              className={`flex h-10 items-center justify-center rounded-xl text-lg transition-all ${
                icon === ic ? 'bg-sky-600 scale-105' : 'bg-soft'
              }`}
            >
              {ic}
            </button>
          ))}
        </div>
        <div className="mt-5 flex gap-2.5">
          <button onClick={onClose} className="flex-1 rounded-2xl bg-soft2 border border-line py-3 text-sm font-semibold text-body">
            {t('cancel')}
          </button>
          <button
            onClick={() => {
              if (name.trim().length < 2) return;
              onCreate({
                id: `cat-custom-${Date.now()}`,
                nameEn: name.trim(),
                nameAr: name.trim(),
                icon,
                color,
                custom: true,
                order: 100 + (Date.now() % 1000),
              });
            }}
            disabled={name.trim().length < 2}
            className="btn-gold flex-1 rounded-2xl py-3 text-sm font-bold disabled:opacity-40"
          >
            {t('create')}
          </button>
        </div>
      </div>
    </div>
  );
}
