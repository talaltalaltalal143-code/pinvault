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
  getLicense,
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

  // إدارة الأرقام السرية للأقسام
  const [lockedMap, setLockedMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('kt-cat-pins') || '{}') as Record<string, string>;
    } catch {
      return {};
    }
  });
  const [pinModal, setPinModal] = useState<{
    cat: Category;
    mode: 'set' | 'unlock' | 'remove';
  } | null>(null);

  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = useCallback((key: string) => tr(lang, key), [lang]);
  const i18n = useMemo(() => ({ lang, dir, t }), [lang, dir, t]);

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

      const lic = await getLicense();
      if (!lic) {
        setBoot('activation');
        return;
      }
      const fresh = await getSettings();
      if (!fresh.eulaAccepted) {
        setBoot('eula');
        return;
      }
      await reloadItems();
      setBoot('ready');
    })().catch(() => setBoot('activation'));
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

  const showNotice = (msg: string, duration = 2500) => {
    setToast(msg);
    setTimeout(() => setToast(''), duration);
  };

  const handleSave = (draft: ItemDraft) => {
    const parsed = extract(draft.text);
    const item: SavedItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      categoryId: draft.categoryId,
      type: draft.type,
      title: draft.title || parsed.titleGuess || draft.text.slice(0, 60),
      url: parsed.url,
      caption: draft.text.replace(/https?:\/\/\S+/g, '').trim() || undefined,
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
      if (err?.name === 'QuotaExceededError') {
        setQuotaError(true);
      } else {
        showNotice('⚠️ ' + tr(lang, 'saveFailed'), 3000);
      }
    });
  };

  const handleTogglePin = async (target: SavedItem) => {
    const updated: SavedItem = { ...target, pinned: !target.pinned };
    setItems((prev) => prev.map((i) => (i.id === target.id ? updated : i)));
    await putItem(updated);
  };

  const handleDelete = (id: string) => {
    const snapshot = items;
    setItems((prev) => prev.filter((i) => i.id !== id));
    deleteItem(id).catch(() => setItems(snapshot));
  };

  const handleDeleteCategory = async (catId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    setItems((prev) => prev.filter((i) => i.categoryId !== catId));
    setLockedMap((prev) => {
      const copy = { ...prev };
      delete copy[catId];
      localStorage.setItem('kt-cat-pins', JSON.stringify(copy));
      return copy;
    });
    if (openCategoryId === catId) {
      sessionStorage.removeItem('kt-open-cat');
      setScreen('home');
      setOpenCategoryId(null);
    }
    await deleteCategory(catId);
    await reloadItems();
  };

  const handleToggleLock = (cat: Category) => {
    const existingPin = lockedMap[cat.id];
    if (existingPin) {
      setPinModal({ cat, mode: 'remove' });
    } else {
      setPinModal({ cat, mode: 'set' });
    }
  };

  const sharePack = async (cat: Category) => {
    if (packing) return;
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
      const safeName = displayName.replace(/\s+/g, '-');
      const fileName = `${safeName}.keeptavo.txt`;
      const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
      const shareFile = new File([blob], fileName, { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);

      setToast('');
      setReadyPack({
        catName: displayName,
        fileName,
        count: catItems.length,
        shareFile,
        downloadUrl,
      });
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
        ? `مجلد "${readyPack.catName}" من تطبيق KeepTavo (${readyPack.count} عنصر)`
        : `KeepTavo Folder "${readyPack.catName}" (${readyPack.count} items)`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          files: [readyPack.shareFile],
          title: shareTitle,
          text: shareText,
        });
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
        ? '✅ تم تنزيل ملف القسم! أرفقه الآن في واتساب أو أي تطبيق تواصل'
        : '✅ Folder file downloaded! Attach it in WhatsApp or any app',
      4500
    );
  };

  const handleImportPackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      showNotice(lang === 'ar' ? '⏳ جارٍ استلام القسم والملفات...' : '⏳ Receiving folder & media...', 4000);
      const text = await file.text();
      const pack = JSON.parse(text);

      if ((pack.app !== 'keeptavo-pack' && pack.app !== 'pinvault-pack') || !pack.category || !Array.isArray(pack.items)) {
        showNotice(
          lang === 'ar' ? '⚠️ هذا الملف ليس قسماً صالحاً من KeepTavo' : '⚠️ Invalid KeepTavo folder file',
          3500
        );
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

        const restoredItem: SavedItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          categoryId: newCatId,
          type: raw.type || (audioBlob ? 'voice' : fileBlob ? 'file' : 'link'),
          title: raw.title || 'عنصر مستلم',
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
        };
        await putItem(restoredItem);
      }

      await reloadItems();
      showNotice(
        lang === 'ar'
          ? `✅ تم استلام قسم "${newCat.nameAr}" بكل ملفاته (${pack.items.length} عنصر)`
          : `✅ Received "${newCat.nameEn}" (${pack.items.length} items)`,
        4000
      );
    } catch {
      showNotice(
        lang === 'ar' ? '⚠️ تعذر قراءة الملف، تأكد أنه ملف قسم KeepTavo' : '⚠️ Failed to read folder file',
        3500
      );
    }
  };

  const toggleTheme = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('pv-theme', next);
    const s = await getSettings();
    await saveSettings({ ...s, theme: next });
  };

  useEffect(() => {
    const saved = localStorage.getItem('pv-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const pinnedItems = useMemo(() => items.filter((i) => i.pinned), [items]);

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (i) =>
        !lockedMap[i.categoryId] &&
        (i.title?.toLowerCase().includes(q) ||
          i.caption?.toLowerCase().includes(q) ||
          i.url?.toLowerCase().includes(q) ||
          i.phones.some((p) => p.includes(q)))
    );
  }, [items, query, lockedMap]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const i of items) map[i.categoryId] = (map[i.categoryId] || 0) + 1;
    return map;
  }, [items]);

  const openCat = categories.find((c) => c.id === openCategoryId);

  const openCategory = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    if (lockedMap[id]) {
      setPinModal({ cat, mode: 'unlock' });
      return;
    }
    sessionStorage.setItem('kt-open-cat', id);
    setOpenCategoryId(id);
    setScreen('category');
  };

  if (boot === 'loading') {
    return <div className="min-h-dvh bg-app" />;
  }

  if (boot === 'activation') {
    return (
      <I18nContext.Provider value={i18n}>
        <ActivationScreen
          prefillKey={readLicenseParam()}
          onToggleLang={toggleLang}
          onActivated={async () => {
            const rec = await getLicense();
            setLicense(rec || null);
            const s = await getSettings();
            if (s.eulaAccepted) {
              await reloadItems();
              setBoot('ready');
            } else {
              setBoot('eula');
            }
          }}
        />
      </I18nContext.Provider>
    );
  }

  if (boot === 'eula') {
    return (
      <I18nContext.Provider value={i18n}>
        <div className="fixed inset-0 z-[9999] bg-app overflow-y-auto">
          <EulaModal onAccept={acceptEula} />
        </div>
      </I18nContext.Provider>
    );
  }

  if (exited) {
    return (
      <I18nContext.Provider value={i18n}>
        <div className="min-h-dvh flex flex-col items-center justify-center bg-app px-6 text-center">
          <img src="/icon.png.jpeg" alt="KeepTavo" className="w-20 h-20 rounded-2xl object-cover shadow-lg mb-4" />
          <h2 className="text-lg font-bold text-main">
            {lang === 'ar' ? 'تم حفظ جميع بياناتك بأمان' : 'All your data is safely saved'}
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            {lang === 'ar' ? 'يمكنك إغلاق هذه الصفحة الآن بأمان.' : 'You can safely close this window now.'}
          </p>
          <button
            onClick={() => setExited(false)}
            className="btn-gold mt-6 rounded-2xl px-6 py-3 text-sm font-bold shadow-md"
          >
            {lang === 'ar' ? 'العودة إلى التطبيق' : 'Back to App'}
          </button>
        </div>
      </I18nContext.Provider>
    );
  }

  return (
    <I18nContext.Provider value={i18n}>
      <div className="min-h-dvh bg-app">
        <input
          ref={importPackRef}
          type="file"
          accept=".json,.txt,application/json,text/plain"
          className="hidden"
          onChange={handleImportPackFile}
        />

        {screen === 'settings' && license && (
          <SettingsScreen
            license={license}
            onBack={() => setScreen(openCategoryId ? 'category' : 'home')}
            onLanguageChange={toggleLang}
            onDeactivated={() => setBoot('activation')}
            onRepair={reloadItems}
            onRestore={reloadItems}
          />
        )}

        {screen !== 'settings' && (
          <>
            <header className="sticky top-0 z-20 bg-app/95 backdrop-blur border-b border-line px-3.5 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
              <div className="mx-auto max-w-md space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src="/icon.png.jpeg" alt="KeepTavo" className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-sm" />
                    <div className="min-w-0">
                      <h1 className="text-sm font-bold text-main leading-tight truncate">{tr(lang, 'appName')}</h1>
                      <p className="truncate text-[10px] text-faint">{tr(lang, 'tagline')}</p>
                    </div>
                  </div>

                  <button
                    onClick={toggleLang}
                    className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm active:scale-95 transition-transform"
                  >
                    {lang === 'en' ? '🌐 عربي' : '🌐 EN'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => setLargeText((v) => !v)}
                    className={`flex-1 flex items-center justify-center gap-1 rounded-xl border py-1.5 px-2 text-[11px] font-bold active:scale-95 transition-transform ${
                      largeText ? 'bg-amber-400 border-amber-500 text-slate-950' : 'bg-soft2 border-line text-main'
                    }`}
                  >
                    <span>{lang === 'ar' ? 'أ+' : 'A+'}</span>
                    <span>{lang === 'ar' ? 'خط كبير' : 'Text'}</span>
                  </button>

                  <button
                    onClick={toggleTheme}
                    className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-soft2 border border-line py-1.5 px-2 text-[11px] font-bold text-main active:scale-95 transition-transform"
                  >
                    <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
                    <span>{theme === 'dark' ? (lang === 'ar' ? 'نهاري' : 'Light') : (lang === 'ar' ? 'ليلي' : 'Dark')}</span>
                  </button>

                  <button
                    onClick={() => setScreen('settings')}
                    className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-soft2 border border-line py-1.5 px-2 text-[11px] font-bold text-main active:scale-95 transition-transform"
                  >
                    <span>⚙️</span>
                    <span>{lang === 'ar' ? 'ضبط' : 'Settings'}</span>
                  </button>

                  <button
                    onClick={() => {
                      try {
                        window.close();
                      } catch {}
                      setExited(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-red-50 border border-red-200 py-1.5 px-2 text-[11px] font-bold text-red-600 active:scale-95 transition-transform"
                  >
                    <span>🚪</span>
                    <span>{lang === 'ar' ? 'خروج' : 'Exit'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={tr(lang, 'searchPlaceholder')}
                      className="w-full rounded-2xl bg-card border-2 border-line py-2.5 ps-10 pe-9 text-[13px] text-main placeholder:text-faint outline-none focus:border-sky-500 transition-colors"
                    />
                    <span className="absolute start-3.5 top-1/2 -translate-y-1/2 text-faint text-sm">🔍</span>
                    {query && (
                      <button
                        onClick={() => setQuery('')}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-faint px-1"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <VoiceSearchMic onResult={setQuery} />
                </div>
              </div>
            </header>

            <main className="mx-auto max-w-md space-y-3.5 p-3.5 pb-24">
              {screen === 'home' && (
                <>
                  <SpeakerGuideButton />
                  <InstallBanner />

                  {query.trim() ? (
                    <div className="space-y-2.5">
                      <p className="text-xs text-faint">{filtered.length} {tr(lang, 'items')}</p>
                      {filtered.length === 0 ? (
                        <p className="py-8 text-center text-sm text-faint">{tr(lang, 'noResults')}</p>
                      ) : (
                        filtered.map((item) => (
                          <ItemCard
                            key={item.id}
                            item={item}
                            category={categories.find((c) => c.id === item.categoryId)}
                            onDelete={handleDelete}
                            onTogglePin={handleTogglePin}
                          />
                        ))
                      )}
                    </div>
                  ) : (
                    <>
                      {pinnedItems.filter((i) => !lockedMap[i.categoryId]).length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-amber-600 flex items-center gap-1">
                            <span>⭐</span> {lang === 'ar' ? 'المفضلة المثبتة' : 'Pinned Favorites'}
                          </p>
                          {pinnedItems
                            .filter((i) => !lockedMap[i.categoryId])
                            .map((item) => (
                              <ItemCard
                                key={item.id}
                                item={item}
                                category={categories.find((c) => c.id === item.categoryId)}
                                onDelete={handleDelete}
                                onTogglePin={handleTogglePin}
                              />
                            ))}
                        </div>
                      )}

                      <CategoryGrid
                        categories={categories}
                        counts={counts}
                        lockedMap={lockedMap}
                        onOpen={openCategory}
                        onToggleLock={handleToggleLock}
                        onSharePack={sharePack}
                        onDeleteCategory={handleDeleteCategory}
                        onAddCustom={() => setShowNewCat(true)}
                        onImportPack={() => importPackRef.current?.click()}
                      />
                    </>
                  )}
                </>
              )}

              {screen === 'category' && openCat && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        sessionStorage.removeItem('kt-open-cat');
                        setScreen('home');
                        setOpenCategoryId(null);
                        setQuery('');
                      }}
                      className="rounded-xl bg-soft2 px-3 py-2 text-[13px] font-semibold text-main"
                    >
                      ‹ {tr(lang, 'back')}
                    </button>

                    <button
                      onClick={() => sharePack(openCat)}
                      disabled={packing}
                      className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm active:scale-95 transition-transform disabled:opacity-50"
                    >
                      {lang === 'ar' ? '📤 إرسال القسم بالكامل' : '📤 Send Full Folder'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{openCat.icon}</span>
                    <h2 className="text-base font-bold text-main">{categoryDisplayName(openCat, lang)}</h2>
                    <span className="text-xs text-faint">{counts[openCat.id] || 0} {tr(lang, 'items')}</span>
                  </div>
                  {items.filter((i) => i.categoryId === openCat.id).length === 0 ? (
                    <p className="py-8 text-center text-sm text-faint">{tr(lang, 'emptyVault')}</p>
                  ) : (
                    items
                      .filter((i) => i.categoryId === openCat.id)
                      .map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          category={openCat}
                          onDelete={handleDelete}
                          onTogglePin={handleTogglePin}
                        />
                      ))
                  )}
                </div>
              )}
            </main>

            <button
              onClick={() => {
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

        {readyPack && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-5">
            <div className="w-full max-w-sm rounded-3xl bg-card border border-line p-6 text-center shadow-2xl animate-slide-up">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                📦
              </div>
              <h3 className="mt-3 text-base font-bold text-main">
                {lang === 'ar' ? `قسم "${readyPack.catName}" جاهز` : `"${readyPack.catName}" is Ready`}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {lang === 'ar'
                  ? `يحتوي على (${readyPack.count}) عنصر شامل الروابط والصور والملفات`
                  : `Contains (${readyPack.count}) items including links & media`}
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  onClick={handleSystemShare}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow-md"
                >
                  <span>📤</span>
                  <span>
                    {lang === 'ar'
                      ? 'مشاركة عبر تطبيقات الجهاز وبرامج التواصل'
                      : 'Share via Any App / Messaging'}
                  </span>
                </button>

                <a
                  href={readyPack.downloadUrl}
                  download={readyPack.fileName}
                  className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
                >
                  <span>💾</span>
                  <span>{lang === 'ar' ? 'حفظ الملف على جهازي فقط' : 'Save File to Device Only'}</span>
                </a>

                <p className="text-[11px] text-faint leading-relaxed pt-1">
                  {lang === 'ar'
                    ? '💡 لفتح الملف عند المستلم: يفتح KeepTavo ويضغط مربع (📥 استلام قسم)'
                    : '💡 Receiver opens KeepTavo and taps (📥 Receive Folder)'}
                </p>

                <button
                  onClick={closeReadyPack}
                  className="w-full rounded-2xl bg-soft2 border border-line py-2.5 text-xs font-bold text-body"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        )}

        {showAdd && (
          <div className="fixed inset-0 z-[9999] bg-app overflow-y-auto">
            <AddItemModal
              categories={categories}
              defaultCategoryId={openCategoryId || undefined}
              initialText={addPrefill || undefined}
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
                await addCustomCategory(cat);
                await reloadItems();
                setShowNewCat(false);
              }}
            />
          </div>
        )}

        {pinModal && (
          <PinGateModal
            cat={pinModal.cat}
            mode={pinModal.mode}
            expectedPin={lockedMap[pinModal.cat.id]}
            onSetPin={(newPin) => {
              const next = { ...lockedMap, [pinModal.cat.id]: newPin };
              setLockedMap(next);
              localStorage.setItem('kt-cat-pins', JSON.stringify(next));
              setPinModal(null);
              showNotice(lang === 'ar' ? '🔒 تم قفل القسم برقم سري بنجاح' : '🔒 Folder locked with PIN', 2500);
            }}
            onUnlock={() => {
              const id = pinModal.cat.id;
              setPinModal(null);
              sessionStorage.setItem('kt-open-cat', id);
              setOpenCategoryId(id);
              setScreen('category');
            }}
            onRemovePin={() => {
              const next = { ...lockedMap };
              delete next[pinModal.cat.id];
              setLockedMap(next);
              localStorage.setItem('kt-cat-pins', JSON.stringify(next));
              setPinModal(null);
              showNotice(lang === 'ar' ? '🔓 تم إلغاء القفل عن القسم' : '🔓 Folder unlocked', 2500);
            }}
            onClose={() => setPinModal(null)}
          />
        )}

        {toast && (
          <div className="fixed inset-x-0 top-20 z-50 flex justify-center px-6">
            <div className="rounded-2xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-xl animate-slide-up">
              {toast}
            </div>
          </div>
        )}

        {quotaError && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-app px-6">
            <div className="max-w-sm rounded-3xl bg-card border border-red-500/30 p-6 text-center shadow-xl">
              <span className="text-4xl">📵</span>
              <p className="mt-3 text-sm text-body leading-relaxed">{tr(lang, 'quotaExceeded')}</p>
              <button
                onClick={() => setQuotaError(false)}
                className="btn-gold mt-5 w-full rounded-2xl py-3 text-sm font-bold"
              >
                {tr(lang, 'back')}
              </button>
            </div>
          </div>
        )}
      </div>
    </I18nContext.Provider>
  );
}

function PinGateModal({
  cat,
  mode,
  expectedPin,
  onSetPin,
  onUnlock,
  onRemovePin,
  onClose,
}: {
  cat: Category;
  mode: 'set' | 'unlock' | 'remove';
  expectedPin?: string;
  onSetPin: (pin: string) => void;
  onUnlock: () => void;
  onRemovePin: () => void;
  onClose: () => void;
}) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = () => {
    if (pin.trim().length < 4) {
      setErr(isAr ? 'أدخل 4 أرقام على الأقل' : 'Enter at least 4 digits');
      return;
    }
    if (mode === 'set') {
      onSetPin(pin.trim());
      return;
    }
    if (pin.trim() !== expectedPin) {
      setErr(isAr ? '❌ الرقم السري غير صحيح' : '❌ Incorrect PIN');
      setPin('');
      return;
    }
    if (mode === 'unlock') onUnlock();
    if (mode === 'remove') onRemovePin();
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-5">
      <div className="w-full max-w-xs rounded-3xl bg-card border border-line p-6 text-center shadow-2xl animate-slide-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-2xl">
          {mode === 'set' ? '🔐' : '🔒'}
        </div>
        <h3 className="mt-3 text-base font-bold text-main">
          {mode === 'set'
            ? isAr
              ? `قفل قسم "${cat.nameAr}"`
              : `Lock "${cat.nameEn}"`
            : mode === 'remove'
              ? isAr
                ? `إلغاء قفل "${cat.nameAr}"`
                : `Unlock "${cat.nameEn}"`
              : isAr
                ? `أدخل الرقم السري لـ "${cat.nameAr}"`
                : `Enter PIN for "${cat.nameEn}"`}
        </h3>
        <p className="mt-1 text-xs text-muted">
          {mode === 'set'
            ? isAr
              ? 'اختر رقماً سرياً (4 أرقام) لحماية هذا المجلد'
              : 'Choose a 4-digit PIN to protect this folder'
            : isAr
              ? 'أدخل الرقم السري للمتابعة'
              : 'Enter folder PIN to continue'}
        </p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={8}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            setErr('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="••••"
          autoFocus
          className="mt-4 w-full rounded-2xl bg-soft border-2 border-line py-3 text-center text-xl font-bold tracking-[0.4em] text-main outline-none focus:border-rose-500"
          dir="ltr"
        />

        {err && <p className="mt-2 text-xs font-bold text-red-600">{err}</p>}

        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl bg-soft2 border border-line py-2.5 text-xs font-bold text-body"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            onClick={handleSubmit}
            className="btn-gold flex-1 rounded-2xl py-2.5 text-xs font-bold shadow-sm"
          >
            {mode === 'set'
              ? isAr
                ? 'تأكيد القفل'
                : 'Set PIN'
              : mode === 'remove'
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
  );
}
