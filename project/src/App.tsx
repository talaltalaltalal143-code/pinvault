import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Category, LicenseRecord, SavedItem } from '@/lib/types';
import { MAX_FILE_BYTES } from '@/lib/types';
import { I18nContext, tr, type Lang } from '@/lib/i18n';
import {
  DEFAULT_CATEGORIES,
  addCustomCategory,
  deleteCategory,
  deleteItem,
  getCategories,
  getSettings,
  listItems,
  putItem,
  saveSettings,
} from '@/lib/db';
import { activateWithKey, checkLicense, isTransferToken, isValidKey } from '@/lib/license';
import { categoryDisplayName, extract, thumbnailForUrl } from '@/lib/extract';
import {
  clearShareTargetParams,
  listenForInstallPrompt,
  readLicenseParam,
  readShareTargetParams,
} from '@/lib/media';
import ActivationScreen from '@/components/ActivationScreen';
import EulaModal from '@/components/EulaModal';
import CategoryGrid, { NewCategoryModal } from '@/components/CategoryGrid';
import ItemCard from '@/components/ItemCard';
import AddItemModal, { type ItemDraft } from '@/components/AddItemModal';
import SettingsScreen from '@/components/SettingsScreen';
import AppOverlays from '@/components/AppOverlays';
import TemplatesModal from '@/components/TemplatesModal';
import AppFooter from '@/components/AppFooter';
import { InstallBanner, SpeakerGuideButton, VoiceSearchMic } from '@/components/HomeWidgets';

type Screen = 'home' | 'category' | 'settings';
type Boot = 'loading' | 'activation' | 'eula' | 'ready';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function base64ToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export default function App() {
  const [boot, setBoot] = useState<Boot>('loading');
  const [lang, setLang] = useState<Lang>('en');
  const [license, setLicense] = useState<LicenseRecord | null>(null);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(() => sessionStorage.getItem('kt-open-cat'));
  const [screen, setScreen] = useState<Screen>(() => (sessionStorage.getItem('kt-open-cat') ? 'category' : 'home'));
  const [items, setItems] = useState<SavedItem[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [addPrefill, setAddPrefill] = useState<string>('');
  const [showNewCat, setShowNewCat] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [toast, setToast] = useState('');
  const [quotaError, setQuotaError] = useState(false);
  const [exited, setExited] = useState(false);
  const [packing, setPacking] = useState(false);
  const [readyPack, setReadyPack] = useState<{
    catName: string;
    fileName: string;
    count: number;
    shareFile: File;
    downloadUrl: string;
  } | null>(null);

  const importPackRef = useRef<HTMLInputElement>(null);
  const [largeText, setLargeText] = useState(() => localStorage.getItem('kt-large-text') === '1');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    localStorage.getItem('pv-theme') === 'dark' ? 'dark' : 'light'
  );

  const isPro = Boolean(license);
  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = useCallback((key: string) => tr(lang, key), [lang]);
  const i18n = useMemo(() => ({ lang, dir, t }), [lang, dir, t]);

  const canUseTrial = useCallback(
    (action: 'save' | 'cat' | 'send' | 'receive', consume = true): boolean => {
      if (isPro) return true;
      const key = `kt-trial-${action}`;
      if (localStorage.getItem(key) === '1') {
        setShowUpgradeModal(true);
        return false;
      }
      if (consume) {
        localStorage.setItem(key, '1');
      }
      return true;
    },
    [isPro]
  );

  useEffect(() => {
    document.documentElement.style.fontSize = largeText ? '118%' : '100%';
    localStorage.setItem('kt-large-text', largeText ? '1' : '0');
  }, [largeText]);

  const reloadItems = useCallback(async () => {
    const [rows, cats] = await Promise.all([listItems(), getCategories()]);
    setItems(rows);
    setCategories(cats);
  }, []);

  useEffect(() => {
    listenForInstallPrompt();
    (async () => {
      const settings = await getSettings();
      setLang(settings.lang);

      const urlKey = readLicenseParam();
      if (urlKey && (isValidKey(urlKey) || isTransferToken(urlKey))) {
        const rec = await activateWithKey(urlKey);
        setLicense(rec);
        clearShareTargetParams();
      } else {
        const rec = await checkLicense();
        setLicense(rec);
      }

      const fresh = await getSettings();
      if (!fresh.eulaAccepted) {
        setBoot('eula');
        return;
      }
      await reloadItems();
      setBoot('ready');
    })().catch(() => setBoot('eula'));
  }, [reloadItems]);

  useEffect(() => {
    if (boot !== 'ready') return;
    const shareTarget = readShareTargetParams();
    if (shareTarget) {
      const combined = [shareTarget.title, shareTarget.text, shareTarget.url].filter(Boolean).join(' ');
      setAddPrefill(combined);
      setShowAdd(true);
      clearShareTargetParams();
    }
  }, [boot]);

  const showNotice = useCallback((msg: string, duration = 2500) => {
    setToast(msg);
    setTimeout(() => setToast(''), duration);
  }, []);

  useEffect(() => {
    if (boot !== 'ready') return;
    const timer = setInterval(() => {
      const now = Date.now();
      setItems((prev) => {
        let changed = false;
        const next = prev.map((it) => {
          if (it.reminderAt && it.reminderAt <= now) {
            changed = true;
            const label = it.title || 'KeepTavo';
            showNotice(`⏰ ${lang === 'ar' ? 'تذكير:' : 'Reminder:'} ${label}`, 6000);
            if ('Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification('KeepTavo ⏰', { body: label, icon: '/icon.png.jpeg' });
              } catch {}
            }
            const cleared = { ...it };
            delete cleared.reminderAt;
            putItem(cleared).catch(() => {});
            return cleared;
          }
          return it;
        });
        return changed ? next : prev;
      });
    }, 20000);
    return () => clearInterval(timer);
  }, [boot, lang, showNotice]);

  const acceptEula = async () => {
    const s = await getSettings();
    await saveSettings({ ...s, eulaAccepted: true });
    await reloadItems();
    setBoot('ready');
  };

  const toggleLang = async () => {
    const next: Lang = lang === 'en' ? 'ar' : 'en';
    setLang(next);
    const s = await getSettings();
    await saveSettings({ ...s, lang: next });
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const handleSave = (draft: ItemDraft) => {
    if (!canUseTrial('save', true)) return;
    const parsed = extract(draft.text);
    const urlRegex = new RegExp('https?://\\S+', 'g');
    const cleanCaption = draft.text.replace(urlRegex, '').trim() || undefined;
    const item: SavedItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      categoryId: draft.categoryId,
      type: draft.type,
      title: draft.title || parsed.titleGuess || draft.text.slice(0, 60),
      url: parsed.url,
      caption: cleanCaption,
      phones: parsed.phones,
      whatsapp: parsed.whatsapp,
      mapUrl: parsed.mapUrl,
      pinned: false,
      createdAt: Date.now(),
    };
    if (draft.file) {
      if (draft.file.size > MAX_FILE_BYTES) {
        showNotice(tr(lang, 'fileTooLarge'), 5000);
        return;
      }
      item.fileBlob = draft.file;
      item.fileName = draft.file.name;
      item.fileType = draft.file.type;
      if (draft.file.type.startsWith('image/')) item.thumbBlob = draft.file;
    }
    if (draft.audioBlob) item.audioBlob = draft.audioBlob;
    if (item.url && !item.thumbBlob) item.thumbUrl = thumbnailForUrl(item.url);

    setItems((prev) => [item, ...prev]);
    setShowAdd(false);
    setAddPrefill('');
    showNotice(tr(lang, 'saved'), 2000);

    putItem(item).catch((e: unknown) => {
      const err = e as { name?: string };
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      if (err?.name === 'QuotaExceededError') setQuotaError(true);
      else showNotice('⚠️ ' + tr(lang, 'saveFailed'), 3000);
    });
  };
  const handleTogglePin = useCallback(async (target: SavedItem) => {
    const updated: SavedItem = { ...target, pinned: !target.pinned };
    setItems((prev) => prev.map((i) => (i.id === target.id ? updated : i)));
    await putItem(updated);
  }, []);

  const handleMoveItem = useCallback(
    async (target: SavedItem, targetCategoryId: string) => {
      const updated: SavedItem = { ...target, categoryId: targetCategoryId };
      setItems((prev) => prev.map((i) => (i.id === target.id ? updated : i)));
      await putItem(updated);
      const dest = categories.find((c) => c.id === targetCategoryId);
      const destName = dest ? (lang === 'ar' ? dest.nameAr : dest.nameEn) : '';
      showNotice(lang === 'ar' ? `✅ تم النقل إلى قسم "${destName}"` : `✅ Moved to "${destName}"`, 2500);
    },
    [categories, lang, showNotice]
  );

  const handleSetReminder = useCallback(
    async (target: SavedItem, reminderAt?: number) => {
      const updated: SavedItem = { ...target, reminderAt };
      setItems((prev) => prev.map((i) => (i.id === target.id ? updated : i)));
      await putItem(updated);
      showNotice(
        reminderAt
          ? lang === 'ar'
            ? '⏰ تم ضبط التذكير بنجاح'
            : '⏰ Reminder set'
          : lang === 'ar'
            ? 'تم إلغاء التذكير'
            : 'Reminder cleared',
        2500
      );
    },
    [lang, showNotice]
  );

  const handleDelete = useCallback(
    (id: string) => {
      const snapshot = items;
      setItems((prev) => prev.filter((i) => i.id !== id));
      deleteItem(id).catch(() => setItems(snapshot));
    },
    [items]
  );

  const handleDeleteCategory = async (catId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    setItems((prev) => prev.filter((i) => i.categoryId !== catId));
    if (openCategoryId === catId) {
      sessionStorage.removeItem('kt-open-cat');
      setScreen('home');
      setOpenCategoryId(null);
    }
    await deleteCategory(catId);
    await reloadItems();
  };

  const sharePack = async (cat: Category) => {
    if (packing) return;
    if (!canUseTrial('send', true)) return;
    setPacking(true);
    showNotice(lang === 'ar' ? '⏳ جارٍ تجهيز القسم وملفاته...' : '⏳ Preparing folder & media...', 2000);
    try {
      const catItems = items.filter((i) => i.categoryId === cat.id);
      const packedItems = await Promise.all(
        catItems.map(async (i) => ({
          type: i.type,
          title: i.title,
          url: i.url,
          caption: i.caption,
          phones: i.phones,
          whatsapp: i.whatsapp,
          mapUrl: i.mapUrl,
          thumbUrl: i.thumbUrl,
          fileName: i.fileName,
          fileType: i.fileType,
          fileData: i.fileBlob ? await blobToBase64(i.fileBlob) : undefined,
          audioData: i.audioBlob ? await blobToBase64(i.audioBlob) : undefined,
          createdAt: i.createdAt,
        }))
      );
      const pack = {
        app: 'keeptavo-pack',
        version: 2,
        category: { nameEn: cat.nameEn, nameAr: cat.nameAr, icon: cat.icon, color: cat.color },
        items: packedItems,
      };
      const payload = JSON.stringify(pack);
      const displayName = lang === 'ar' ? cat.nameAr : cat.nameEn;
      const fileName = `${displayName.replace(/\s+/g, '-')}.keeptavo.txt`;
      const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
      const shareFile = new File([blob], fileName, { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);
      setToast('');
      setReadyPack({ catName: displayName, fileName, count: catItems.length, shareFile, downloadUrl });
    } catch {
      showNotice(lang === 'ar' ? '⚠️ تعذر تجهيز الملف' : '⚠️ Could not prepare file', 3000);
    } finally {
      setPacking(false);
    }
  };

  const closeReadyPack = () => {
    if (readyPack) {
      URL.revokeObjectURL(readyPack.downloadUrl);
      setReadyPack(null);
    }
  };

  const handleSystemShare = async () => {
    if (!readyPack) return;
    const shareTitle = `KeepTavo — ${readyPack.catName}`;
    const shareText =
      lang === 'ar'
        ? `📁 أرسلت لك مجلد "${readyPack.catName}" (${readyPack.count} عنصر) عبر تطبيق KeepTavo — منظم ملفاتك وروابطك الذكي بدون إنترنت. افتحه الآن: ${window.location.origin}`
        : `📁 Sent you folder "${readyPack.catName}" (${readyPack.count} items) via KeepTavo — Offline File & Link Organizer. Open it now: ${window.location.origin}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ files: [readyPack.shareFile], title: shareTitle, text: shareText });
        return;
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
      try {
        const a = document.createElement('a');
        a.href = readyPack.downloadUrl;
        a.download = readyPack.fileName;
        a.click();
        await navigator.share({
          title: shareTitle,
          text: `${shareText} (${readyPack.fileName})`,
          url: window.location.origin,
        });
        return;
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }

    const a = document.createElement('a');
    a.href = readyPack.downloadUrl;
    a.download = readyPack.fileName;
    a.click();
    showNotice(
      lang === 'ar'
        ? '✅ تم تنزيل ملف القسم! أرفقه الآن في تطبيقات المراسلة أو البريد'
        : '✅ Folder file downloaded! Attach it in messaging or email',
      4500
    );
  };

  const handleImportPackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!canUseTrial('receive', true)) return;
    try {
      showNotice(lang === 'ar' ? '⏳ جارٍ استلام القسم والملفات...' : '⏳ Receiving folder & media...', 4000);
      const pack = JSON.parse(await file.text());
      if ((pack.app !== 'keeptavo-pack' && pack.app !== 'pinvault-pack') || !pack.category || !Array.isArray(pack.items)) {
        showNotice(lang === 'ar' ? '⚠️ هذا الملف ليس قسماً صالحاً من KeepTavo' : '⚠️ Invalid KeepTavo folder file', 3500);
        return;
      }
      const newCatId = `cat-shared-${Date.now()}`;
      const newCat: Category = {
        id: newCatId,
        nameEn: pack.category.nameEn || 'Shared Folder',
        nameAr: pack.category.nameAr || pack.category.nameEn || 'قسم مستلم',
        icon: pack.category.icon || '📁',
        color: pack.category.color || '#0ea5e9',
        custom: true,
        order: 100 + (Date.now() % 1000),
      };
      await addCustomCategory(newCat);
      for (const raw of pack.items) {
        const fileBlob = raw.fileData ? await base64ToBlob(raw.fileData) : undefined;
        const audioBlob = raw.audioData ? await base64ToBlob(raw.audioData) : undefined;
        await putItem({
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          categoryId: newCatId,
          type: raw.type || (audioBlob ? 'voice' : fileBlob ? 'file' : 'link'),
          title: raw.title || (lang === 'ar' ? 'عنصر مستلم' : 'Received Item'),
          url: raw.url,
          caption: raw.caption,
          phones: Array.isArray(raw.phones) ? raw.phones : [],
          whatsapp: raw.whatsapp,
          mapUrl: raw.mapUrl,
          thumbUrl: raw.thumbUrl,
          fileBlob,
          fileName: raw.fileName,
          fileType: raw.fileType,
          thumbBlob: fileBlob && raw.fileType?.startsWith('image/') ? fileBlob : undefined,
          audioBlob,
          pinned: false,
          createdAt: raw.createdAt || Date.now(),
        });
      }
      await reloadItems();
      showNotice(
        lang === 'ar' ? `✅ تم استلام قسم "${newCat.nameAr}" بنجاح!` : `✅ Received "${newCat.nameEn}"!`,
        3500
      );
    } catch {
      showNotice(lang === 'ar' ? '⚠️ تعذر استلام الملف' : '⚠️ Could not import file', 3500);
    }
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of items) {
      map[it.categoryId] = (map[it.categoryId] || 0) + 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt - a.createdAt);
    if (!q) return sorted;
    return sorted.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        (i.caption && i.caption.toLowerCase().includes(q)) ||
        i.phones.some((p) => p.includes(q))
    );
  }, [items, query]);

  const openCat = useMemo(
    () => (openCategoryId ? categories.find((c) => c.id === openCategoryId) : undefined),
    [openCategoryId, categories]
  );

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('pv-theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  if (exited) {
    return (
      <div className="min-h-dvh bg-app flex flex-col items-center justify-center p-6 text-center">
        <div className="text-5xl">🔒</div>
        <h2 className="mt-4 text-lg font-bold text-main">
          {lang === 'ar' ? 'تم إغلاق الجلسة بأمان' : 'Session Closed Safely'}
        </h2>
        <button
          onClick={() => setExited(false)}
          className="btn-gold mt-5 rounded-2xl px-6 py-3 text-sm font-bold"
        >
          {lang === 'ar' ? 'فتح التطبيق مجدداً' : 'Reopen KeepTavo'}
        </button>
      </div>
    );
  }

  return (
    <I18nContext.Provider value={i18n}>
      <div dir={dir} className="min-h-dvh bg-app text-main">
        {boot === 'loading' && (
          <div className="min-h-dvh flex items-center justify-center">
            <div className="text-3xl animate-pulse">🗂️</div>
          </div>
        )}

        {boot === 'activation' && (
          <ActivationScreen
            onActivated={async (rec) => {
              setLicense(rec);
              const fresh = await getSettings();
              if (!fresh.eulaAccepted) setBoot('eula');
              else {
                await reloadItems();
                setBoot('ready');
              }
            }}
          />
        )}

        {boot === 'eula' && <EulaModal onAccept={acceptEula} />}

        {boot === 'ready' && screen === 'settings' && (
          <SettingsScreen
            license={
              license || {
                key: lang === 'ar' ? 'وضع التجربة المجانية' : 'Free Trial Mode',
                fingerprint: 'TRIAL-DEVICE-LOCAL',
                activatedAt: Date.now(),
                via: 'key',
              }
            }
            onBack={() => setScreen('home')}
            onLanguageChange={toggleLang}
            onDeactivated={() => {
              setLicense(null);
              setScreen('home');
            }}
            onRepair={reloadItems}
            onRestore={reloadItems}
          />
        )}

        {boot === 'ready' && screen !== 'settings' && (
          <>
            <header className="sticky top-0 z-20 bg-app/95 backdrop-blur border-b border-line px-3.5 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
              <div className="mx-auto max-w-md">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {screen === 'category' && openCat && (
                      <button
                        onClick={() => {
                          sessionStorage.removeItem('kt-open-cat');
                          setOpenCategoryId(null);
                          setScreen('home');
                        }}
                        className="rounded-xl bg-soft2 px-2.5 py-1.5 text-sm font-bold text-main"
                      >
                        ‹
                      </button>
                    )}
                    <div className="min-w-0">
                      <h1 className="text-base font-black text-main truncate">
                        {screen === 'category' && openCat
                          ? `${openCat.icon} ${categoryDisplayName(openCat, lang)}`
                          : t('appName')}
                      </h1>
                      {screen === 'home' && <p className="text-[10px] text-muted truncate">{t('tagline')}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={toggleLang}
                      className="rounded-xl bg-soft2 border border-line px-2 py-1.5 text-[11px] font-bold text-main"
                    >
                      {lang === 'ar' ? 'EN' : 'عربي'}
                    </button>
                    <button
                      onClick={() => setLargeText((v) => !v)}
                      className={`rounded-xl border px-2 py-1.5 text-[11px] font-bold ${
                        largeText ? 'bg-sky-600 border-sky-600 text-white' : 'bg-soft2 border-line text-main'
                      }`}
                    >
                      {lang === 'ar' ? 'أ+' : 'A+'}
                    </button>
                    <button
                      onClick={toggleTheme}
                      className="rounded-xl bg-soft2 border border-line px-2 py-1.5 text-xs"
                    >
                      {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                    <button
                      onClick={() => setScreen('settings')}
                      className="rounded-xl bg-soft2 border border-line px-2 py-1.5 text-xs"
                    >
                      ⚙️
                    </button>
                    <button
                      onClick={() => setExited(true)}
                      className="rounded-xl bg-red-50 border border-red-200 px-2 py-1.5 text-xs text-red-600"
                    >
                      🚪
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="h-11 flex-1 rounded-2xl bg-soft border border-line px-3.5 text-xs text-main placeholder:text-faint outline-none focus:border-sky-500"
                  />
                  <VoiceSearchMic onResult={(txt) => setQuery(txt)} />
                </div>
              </div>
            </header>

            {!isPro && (
              <div className="mx-auto max-w-md px-3.5 pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(true)}
                  className="w-full rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold text-amber-950"
                >
                  <span className="truncate">
                    🎁 {lang === 'ar' ? 'وضع التجربة المجانية (مرة واحدة لكل ميزة)' : 'Free One-Time Trial Mode'}
                  </span>
                  <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] text-white">
                    {lang === 'ar' ? '🔓 تفعيل الكامل' : '🔓 Unlock Pro'}
                  </span>
                </button>
              </div>
            )}

            <main className="mx-auto max-w-md p-3.5 pb-28 space-y-3">
              {screen === 'home' && !query.trim() && (
                <>
                  <InstallBanner />
                  <SpeakerGuideButton />
                  <input
                    ref={importPackRef}
                    type="file"
                    accept=".txt,.json,text/plain,application/json"
                    className="hidden"
                    onChange={handleImportPackFile}
                  />
                  <CategoryGrid
                    categories={categories}
                    counts={counts}
                    onOpen={(catId) => {
                      sessionStorage.setItem('kt-open-cat', catId);
                      setOpenCategoryId(catId);
                      setScreen('category');
                    }}
                    onSharePack={sharePack}
                    onDeleteCategory={handleDeleteCategory}
                    onAddCustom={() => {
                      if (!canUseTrial('cat', false)) return;
                      setShowNewCat(true);
                    }}
                    onImportPack={() => {
                      if (!canUseTrial('receive', false)) return;
                      importPackRef.current?.click();
                    }}
                  />
                  <AppFooter onOpenTerms={() => setScreen('settings')} />
                </>
              )}

              {(screen === 'category' || query.trim()) && (
                <div className="space-y-2.5">
                  {screen === 'category' && openCat && (
                    <div className="flex items-center justify-between rounded-2xl bg-soft border border-line px-3 py-2">
                      <span className="text-xs font-semibold text-muted">
                        {items.filter((i) => i.categoryId === openCat.id).length} {t('items')}
                      </span>
                      <button
                        type="button"
                        onClick={() => sharePack(openCat)}
                        className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white"
                      >
                        📤 {lang === 'ar' ? 'إرسال هذا القسم' : 'Send Folder'}
                      </button>
                    </div>
                  )}

                  {filteredItems
                    .filter((i) => (query.trim() ? true : i.categoryId === openCat?.id))
                    .map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        category={openCat}
                        categories={categories}
                        onDelete={handleDelete}
                        onTogglePin={handleTogglePin}
                        onMoveItem={handleMoveItem}
                        onSetReminder={handleSetReminder}
                      />
                    ))}

                  {filteredItems.filter((i) => (query.trim() ? true : i.categoryId === openCat?.id)).length === 0 && (
                    <p className="py-12 text-center text-xs text-faint">
                      {query.trim() ? t('noResults') : t('emptyVault')}
                    </p>
                  )}
                </div>
              )}
            </main>

            <button
              type="button"
              onClick={() => {
                if (!canUseTrial('cat', false)) return;
                setShowTemplates(true);
              }}
              className="btn-primary fixed bottom-5 start-4 z-30 flex items-center gap-1.5 rounded-full px-3.5 py-3 text-sm font-bold shadow-xl"
              style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
              <span className="text-lg leading-none">🎁</span>
              <span className="text-xs">{lang === 'ar' ? 'قوالب جاهزة' : 'Templates'}</span>
            </button>

            <button
              onClick={() => {
                if (!canUseTrial('save', false)) return;
                setAddPrefill('');
                setShowAdd(true);
              }}
              className="btn-gold fixed bottom-5 end-4 z-30 flex items-center gap-1.5 rounded-full px-4 py-3.5 text-base font-bold shadow-xl"
              style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
              <span className="text-xl leading-none">＋</span>
              <span className="text-xs">{lang === 'ar' ? 'إضافة' : 'Add'}</span>
            </button>
          </>
        )}

        {showAdd && (
          <div className="fixed inset-0 z-[9999] bg-app overflow-y-auto">
            <AddItemModal
              categories={categories}
              defaultCategoryId={openCategoryId || undefined}
              initialText={addPrefill || undefined}
              isPro={isPro}
              onClose={() => {
                setShowAdd(false);
                setAddPrefill('');
              }}
              onSave={handleSave}
            />
          </div>
        )}

        {showNewCat && (
          <div className="fixed inset-0 z-[9999] bg-app overflow-y-auto">
            <NewCategoryModal
              onClose={() => setShowNewCat(false)}
              onCreate={async (cat) => {
                if (!canUseTrial('cat', true)) return;
                await addCustomCategory(cat);
                await reloadItems();
                setShowNewCat(false);
              }}
            />
          </div>
        )}

        {showTemplates && (
          <TemplatesModal
            onClose={() => setShowTemplates(false)}
            onImported={() => {
              canUseTrial('cat', true);
              reloadItems();
            }}
          />
        )}

        {showUpgradeModal && (
          <div className="fixed inset-0 z-[10000] bg-app overflow-y-auto">
            <div className="mx-auto max-w-md px-4 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="rounded-full bg-soft2 border border-line px-3.5 py-1.5 text-xs font-bold text-main"
              >
                ✕ {lang === 'ar' ? 'العودة للتجربة' : 'Back to Trial'}
              </button>
            </div>
            <ActivationScreen
              onActivated={(rec) => {
                setLicense(rec);
                setShowUpgradeModal(false);
                showNotice(lang === 'ar' ? '🎉 تم تفعيل النسخة الكاملة للأبد!' : '🎉 Full Lifetime Version Unlocked!', 4000);
              }}
            />
          </div>
        )}

        <AppOverlays
          readyPack={readyPack}
          onSystemShare={handleSystemShare}
          onCloseReadyPack={closeReadyPack}
          toast={toast}
          quotaError={quotaError}
          onCloseQuota={() => setQuotaError(false)}
        />
      </div>
    </I18nContext.Provider>
  );
}
