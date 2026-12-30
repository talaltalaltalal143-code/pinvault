import { useState } from 'react';
import type { Category } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

interface Props {
  categories: Category[];
  counts: Record<string, number>;
  lockedMap?: Record<string, string>;
  onOpen: (catId: string) => void;
  onToggleLock?: (cat: Category) => void;
  onSharePack: (cat: Category) => void;
  onDeleteCategory: (catId: string) => void;
  onAddCustom: () => void;
  onImportPack: () => void;
}

async function hashPin(pin: string, catId: string): Promise<string> {
  const salt = `KT-VAULT-2026::${catId}::`;
  const data = new TextEncoder().encode(salt + pin);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function CategoryGrid({
  categories,
  counts,
  onOpen,
  onSharePack,
  onDeleteCategory,
  onAddCustom,
  onImportPack,
}: Props) {
  const { t, lang } = useI18n();
  const isAr = lang === 'ar';
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const [pinnedCats, setPinnedCats] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kt-pinned-cats') || '[]') as string[];
    } catch {
      return [];
    }
  });

  const [pins, setPins] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('kt-cat-pins') || '{}') as Record<string, string>;
    } catch {
      return {};
    }
  });

  const [pinDialog, setPinDialog] = useState<{
    cat: Category;
    mode: 'set' | 'unlock' | 'remove';
  } | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  const savePins = (next: Record<string, string>) => {
    setPins(next);
    localStorage.setItem('kt-cat-pins', JSON.stringify(next));
  };

  const togglePinCat = (catId: string) => {
    setPinnedCats((prev) => {
      const next = prev.includes(catId) ? prev.filter((id) => id !== catId) : [catId, ...prev];
      localStorage.setItem('kt-pinned-cats', JSON.stringify(next));
      return next;
    });
  };

  const openPinDialog = (cat: Category, mode: 'set' | 'unlock' | 'remove') => {
    setPinInput('');
    setPinError('');
    setPinDialog({ cat, mode });
  };

  const handlePinConfirm = async () => {
    if (!pinDialog) return;
    if (Date.now() < lockoutUntil) {
      setPinError(isAr ? '⏳ تم الإيقاف مؤقتاً لحماية المجلد، انتظر 30 ثانية' : '⏳ Temporarily locked for security, wait 30s');
      return;
    }

    const clean = pinInput.trim();
    if (clean.length < 4) {
      setPinError(isAr ? 'أدخل 4 أرقام على الأقل' : 'Enter at least 4 digits');
      return;
    }

    const { cat, mode } = pinDialog;
    const hashed = await hashPin(clean, cat.id);

    if (mode === 'set') {
      savePins({ ...pins, [cat.id]: `sha256:${hashed}` });
      setPinDialog(null);
      return;
    }

    const stored = pins[cat.id] || '';
    const isMatch = stored.startsWith('sha256:') ? stored === `sha256:${hashed}` : stored === clean;

    if (!isMatch) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setLockoutUntil(Date.now() + 30000);
        setFailedAttempts(0);
        setPinError(isAr ? '🛡️ محاولات متعددة خاطئة — تم تأمين القفل لـ 30 ثانية' : '🛡️ Too many attempts — locked for 30s');
      } else {
        setPinError(isAr ? '❌ الرقم السري غير صحيح' : '❌ Incorrect PIN');
      }
      setPinInput('');
      return;
    }

    // ترقية التشفير تلقائياً إلى SHA-256 إذا كان محفوظاً بالصيغة القديمة
    if (!stored.startsWith('sha256:')) {
      savePins({ ...pins, [cat.id]: `sha256:${hashed}` });
    }

    setFailedAttempts(0);
    if (mode === 'unlock') {
      setPinDialog(null);
      onOpen(cat.id);
    } else if (mode === 'remove') {
      const copy = { ...pins };
      delete copy[cat.id];
      savePins(copy);
      setPinDialog(null);
    }
  };

  const sortedCategories = [...categories].sort((a, b) => {
    const aPinned = pinnedCats.includes(a.id);
    const bPinned = pinnedCats.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return 0;
  });

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {sortedCategories.map((cat) => {
          const isConfirming = confirmId === cat.id;
          const isPinned = pinnedCats.includes(cat.id);
          const isLocked = Boolean(pins[cat.id]);
          return (
            <div
              key={cat.id}
              className={`card-3d relative flex flex-col justify-between rounded-2xl p-3 transition-all ${
                isPinned ? 'ring-2 ring-amber-400 shadow-md' : ''
              }`}
              style={{ background: `linear-gradient(150deg, #ffffff, ${cat.color}14)` }}
            >
              <button
                type="button"
                onClick={() => togglePinCat(cat.id)}
                title={isAr ? 'تثبيت القسم في الأعلى' : 'Pin folder to top'}
                className={`absolute top-2.5 end-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all active:scale-90 ${
                  isPinned ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-soft2/90 text-muted hover:bg-amber-100'
                }`}
              >
                ⭐
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isLocked) {
                    openPinDialog(cat, 'unlock');
                  } else {
                    onOpen(cat.id);
                  }
                }}
                className="w-full text-start"
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-2xl"
                  style={{ background: `${cat.color}26`, boxShadow: `0 3px 8px ${cat.color}30` }}
                >
                  {cat.icon}
                </div>
                <p className="mt-2 text-sm font-bold text-main leading-snug min-h-[2.2rem] line-clamp-2">
                  {isAr ? cat.nameAr : cat.nameEn}
                </p>
                <p className="mt-0.5 text-xs text-faint">
                  {isLocked ? (isAr ? '🔒 محمي بتشفير PIN' : '🔒 Encrypted PIN') : `${counts[cat.id] || 0} ${t('items')}`}
                </p>
              </button>

              <div className="mt-2.5 pt-2 border-t border-line/60 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openPinDialog(cat, isLocked ? 'remove' : 'set')}
                  className={`flex items-center justify-center rounded-xl border py-1.5 px-2 text-[11px] font-bold active:scale-95 transition-transform ${
                    isLocked ? 'bg-rose-600 border-rose-600 text-white' : 'bg-soft2 border-line text-main'
                  }`}
                  title={isAr ? 'قفل برقم سري مشفر' : 'Encrypted PIN Lock'}
                >
                  {isLocked ? '🔒' : '🔓'}
                </button>

                <button
                  type="button"
                  onClick={() => onSharePack(cat)}
                  className="flex-1 flex items-center justify-center gap-0.5 rounded-xl bg-blue-50 border border-blue-200 py-1.5 px-1 text-[10px] font-bold text-blue-700 active:scale-95 transition-transform"
                >
                  <span>📤</span>
                  <span>{isAr ? 'إرسال' : 'Send'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isConfirming) {
                      const copy = { ...pins };
                      delete copy[cat.id];
                      savePins(copy);
                      onDeleteCategory(cat.id);
                      setConfirmId(null);
                    } else {
                      setConfirmId(cat.id);
                    }
                  }}
                  onBlur={() => setConfirmId(null)}
                  className={`flex-1 flex items-center justify-center gap-0.5 rounded-xl border py-1.5 px-1 text-[10px] font-bold active:scale-95 transition-colors ${
                    isConfirming ? 'bg-red-600 border-red-600 text-white' : 'bg-red-50/70 border-red-200 text-red-600'
                  }`}
                >
                  <span>{isConfirming ? '✓' : '🗑'}</span>
                  <span>{isConfirming ? (isAr ? 'تأكيد' : 'Sure?') : isAr ? 'حذف' : 'Del'}</span>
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
            <p className="mt-2 text-sm font-bold text-main leading-snug">{isAr ? 'قسم جديد' : 'New Folder'}</p>
          </div>
          <p className="mt-2 text-[11px] text-faint">{isAr ? 'أنشئ تصنيفك الخاص' : 'Create custom folder'}</p>
        </button>

        <button
          type="button"
          onClick={onImportPack}
          className="card-3d flex flex-col justify-between rounded-2xl p-3 text-start border-2 border-dashed border-emerald-400/70 bg-emerald-50/40"
        >
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-sm">📥</div>
            <p className="mt-2 text-sm font-bold text-emerald-800 leading-snug">
              {isAr ? 'استلام قسم أو مجلد' : 'Receive Folder'}
            </p>
          </div>
          <p className="mt-2 text-[11px] text-emerald-700/80">
            {isAr ? 'من كمبيوتر أو جهاز آخر' : 'From PC or another device'}
          </p>
        </button>
      </div>

      {pinDialog && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-5">
          <div className="w-full max-w-xs rounded-3xl bg-card border border-line p-6 text-center shadow-2xl animate-slide-up">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-2xl">
              {pinDialog.mode === 'set' ? '🔐' : '🔒'}
            </div>
            <h3 className="mt-3 text-base font-bold text-main">
              {pinDialog.mode === 'set'
                ? isAr
                  ? `قفل قسم "${pinDialog.cat.nameAr}"`
                  : `Lock "${pinDialog.cat.nameEn}"`
                : pinDialog.mode === 'remove'
                  ? isAr
                    ? `إلغاء قفل "${pinDialog.cat.nameAr}"`
                    : `Unlock "${pinDialog.cat.nameEn}"`
                  : isAr
                    ? `أدخل الرقم السري لـ "${pinDialog.cat.nameAr}"`
                    : `Enter PIN for "${pinDialog.cat.nameEn}"`}
            </h3>
            <p className="mt-1 text-xs text-muted">
              {pinDialog.mode === 'set'
                ? isAr
                  ? 'اختر رقماً سرياً (4 أرقام على الأقل) لحماية هذا المجلد'
                  : 'Choose a 4+ digit PIN to protect this folder'
                : isAr
                  ? 'أدخل الرقم السري للمتابعة'
                  : 'Enter folder PIN to continue'}
            </p>

            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, ''));
                setPinError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handlePinConfirm()}
              placeholder="••••"
              autoFocus
              className="mt-4 w-full rounded-2xl bg-soft border-2 border-line py-3 text-center text-xl font-bold tracking-[0.4em] text-main outline-none focus:border-rose-500"
              dir="ltr"
            />

            {pinError && <p className="mt-2 text-xs font-bold text-red-600">{pinError}</p>}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setPinDialog(null)}
                className="flex-1 rounded-2xl bg-soft2 border border-line py-2.5 text-xs font-bold text-body"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="button" onClick={handlePinConfirm} className="btn-gold flex-1 rounded-2xl py-2.5 text-xs font-bold shadow-sm">
                {pinDialog.mode === 'set'
                  ? isAr
                    ? 'تأكيد القفل'
                    : 'Set PIN'
                  : pinDialog.mode === 'remove'
                    ? isAr
                      ? 'إلغاء القفل'
                      : 'Remove Lock'
                    : isAr
                      ? 'فتح المجلد'
                      : 'Open'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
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
