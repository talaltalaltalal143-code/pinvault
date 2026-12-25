import { useState } from 'react';
import type { Category } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

interface Props {
  categories: Category[];
  counts: Record<string, number>;
  onOpen: (catId: string) => void;
  onSharePack: (cat: Category) => void;
  onDeleteCategory: (catId: string) => void;
  onAddCustom: () => void;
}

export default function CategoryGrid({
  categories,
  counts,
  onOpen,
  onSharePack,
  onDeleteCategory,
  onAddCustom,
}: Props) {
  const { t, lang } = useI18n();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-2 gap-3">
      {categories.map((cat) => {
        const isConfirming = confirmId === cat.id;
        return (
          <div key={cat.id} className="relative">
            <button
              onClick={() => onOpen(cat.id)}
              className="card-3d w-full rounded-2xl p-3.5 text-start"
              style={{ background: `linear-gradient(150deg, #ffffff, ${cat.color}14)` }}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-2xl"
                style={{ background: `${cat.color}26`, boxShadow: `0 3px 8px ${cat.color}30` }}
              >
                {cat.icon}
              </div>
              <p className="mt-2.5 text-sm font-bold text-main leading-snug min-h-[2.3rem] line-clamp-2">
                {lang === 'ar' ? cat.nameAr : cat.nameEn}
              </p>
              <p className="mt-1 text-xs text-faint">
                {counts[cat.id] || 0} {t('items')}
              </p>
            </button>

            <div className="absolute top-2.5 end-2.5 flex items-center gap-1.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSharePack(cat);
                }}
                title={t('sharePack')}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-card border border-line text-xs shadow-sm active:scale-90 transition-transform"
              >
                📤
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isConfirming) {
                    onDeleteCategory(cat.id);
                    setConfirmId(null);
                  } else {
                    setConfirmId(cat.id);
                  }
                }}
                onBlur={() => setConfirmId(null)}
                title={t('delete')}
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold shadow-sm active:scale-90 transition-colors ${
                  isConfirming
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-card border-line text-muted hover:text-red-600'
                }`}
              >
                {isConfirming ? '✓' : '🗑'}
              </button>
            </div>
          </div>
        );
      })}

      <button onClick={onAddCustom} className="card-3d rounded-2xl p-3.5 text-start border-2 border-dashed border-line bg-soft">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-xl text-faint shadow-sm">＋</div>
        <p className="mt-2.5 text-sm font-bold text-muted leading-snug min-h-[2.3rem]">{t('addCustom')}</p>
        <p className="mt-1 text-xs text-faint">—</p>
      </button>
    </div>
  );
}

export function NewCategoryModal({ onCreate, onClose }: { onCreate: (cat: Category) => void; onClose: () => void }) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('⭐');
  const icons = ['⭐', '🏠', '🛒', '✈️', '⚽', '💼', '🎨', '🔧', '🎁', '🌿', '📱', '👕'];
  const palette = ['#f97316', '#eab308', '#22c55e', '#0ea5e9', '#ec4899', '#8b5cf6'];
  const color = palette[name.length % palette.length];

  return (
    <div className="min-h-dvh bg-app">
      <header className="sticky top-0 z-10 bg-app border-b border-line px-3.5 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
        <div className="mx-auto max-w-md flex items-center justify-between">
          <h2 className="text-base font-bold text-main">⭐ {t('addCustom')}</h2>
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
