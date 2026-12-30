import { useEffect, useRef, useState } from 'react';
import type { LicenseRecord } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { deactivateAndMintToken } from '@/lib/license';
import { exportBackup, importBackup, requestPersistentStorage, storageHealth, type BackupPayload } from '@/lib/db';

interface Props {
  license: LicenseRecord;
  onBack: () => void;
  onLanguageChange: () => void;
  onDeactivated: () => void;
  onRepair: () => void;
  onRestore: () => void;
}

export default function SettingsScreen({ license, onBack, onLanguageChange, onRepair, onRestore }: Props) {
  const { t, lang } = useI18n();
  const isAr = lang === 'ar';
  const [storage, setStorage] = useState<{ usage: number; quota: number; pct: number } | null>(null);
  const [repairDone, setRepairDone] = useState(false);
  const [backupMsg, setBackupMsg] = useState('');
  const [transferToken, setTransferToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showCompat, setShowCompat] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [persistent, setPersistent] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    storageHealth().then(setStorage);
    requestPersistentStorage().then(setPersistent);
  }, []);

  const fmtBytes = (n: number) => {
    if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
    return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
  };

  const saveBackup = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keeptavo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg(t('backupDone'));
    setTimeout(() => setBackupMsg(''), 3000);
  };

  const shareBackupToCloud = async () => {
    const payload = await exportBackup();
    const filename = `keeptavo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const file = new File([blob], filename, { type: 'application/json' });

    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: isAr ? 'نسخة احتياطية KeepTavo' : 'KeepTavo Backup',
          text: isAr ? 'احفظ هذا الملف في السحابة الخاصة بك أو بريدك الإلكتروني' : 'Save this backup file to your cloud storage or email',
        });
        setBackupMsg(isAr ? '✓ تمت مشاركة النسخة الاحتياطية بنجاح' : '✓ Backup shared successfully');
        setTimeout(() => setBackupMsg(''), 3000);
        return;
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    await saveBackup();
  };

  const restore = async (file: File | null) => {
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text()) as BackupPayload;
      await importBackup(payload);
      setBackupMsg(t('restoreDone'));
      onRestore();
      setTimeout(() => setBackupMsg(''), 3000);
    } catch {
      setBackupMsg(t('restoreFailed'));
      setTimeout(() => setBackupMsg(''), 4000);
    }
  };

  const transfer = async () => {
    const token = await deactivateAndMintToken();
    setTransferToken(token);
  };

  return (
    <div className="min-h-dvh bg-app pb-16">
      <header className="sticky top-0 z-10 bg-app/95 backdrop-blur border-b border-line px-4 py-3 flex items-center gap-3 pt-[calc(env(safe-area-inset-top)+12px)]">
        <button onClick={onBack} className="rounded-xl bg-soft2 px-3 py-2 text-sm font-semibold text-main">
          ‹ {t('back')}
        </button>
        <h1 className="text-base font-bold text-main">⚙️ {t('settings')}</h1>
      </header>

      <div className="mx-auto max-w-md space-y-3 p-4">
        {/* Language */}
        <div className="card-3d rounded-2xl p-3.5 flex items-center gap-3">
          <span className="text-xl">🌐</span>
          <p className="text-[13px] font-semibold text-main flex-1">{t('language')}</p>
          <button onClick={onLanguageChange} className="rounded-full bg-sky-600 px-4 py-2 text-xs font-bold text-white">
            {lang === 'en' ? 'العربية' : 'English'}
          </button>
        </div>

        {/* License */}
        <div className="card-3d rounded-2xl p-3.5">
          <div className="flex items-center gap-3">
            <span className="text-xl">🔑</span>
            <div className="flex-1">
              <p className="text-[13px] font-bold text-main">{t('licenseLockedNotice')}</p>
              <p className="mt-0.5 text-[11px] text-faint" dir="ltr">
                {license.key}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-soft p-2.5">
            <span className="text-base">🫆</span>
            <p className="flex-1 text-[11px] text-faint" dir="ltr">
              {license.fingerprint.slice(0, 24)}…
            </p>
          </div>

          {transferToken ? (
            <div className="mt-2.5 rounded-2xl bg-amber-50 border border-amber-500/40 p-3">
              <p className="text-[11px] font-bold text-amber-700">{t('yourToken')}</p>
              <p dir="ltr" className="mt-1.5 break-all rounded-xl bg-card px-3 py-2 text-xs font-mono text-amber-800 select-all">
                {transferToken}
              </p>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(transferToken).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="btn-gold mt-2.5 w-full rounded-xl py-2.5 text-xs font-bold"
              >
                📋 {copied ? t('copied') : t('copyToken')}
              </button>
              <p className="mt-2 text-[11px] text-muted">{t('deactivated')}</p>
            </div>
          ) : (
            <button onClick={transfer} className="mt-2.5 w-full rounded-2xl bg-soft border border-line py-3 text-xs font-semibold text-body">
              🔁 {t('transferLicense')}
            </button>
          )}
        </div>

        {/* Storage health */}
        <div className="card-3d rounded-2xl p-3.5">
          <div className="flex items-center gap-3">
            <span className="text-xl">💾</span>
            <p className="text-[13px] font-bold text-main flex-1">{t('storageUsed')}</p>
            {persistent && <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-700">🔒</span>}
          </div>
          {storage && storage.quota > 0 && (
            <>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-soft2">
                <div
                  className={`h-full rounded-full transition-all ${storage.pct > 85 ? 'bg-red-500' : storage.pct > 60 ? 'bg-amber-500' : 'bg-green-500'}`}
                  style={{ width: `${Math.min(100, storage.pct)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-muted" dir="ltr">
                {fmtBytes(storage.usage)} / {fmtBytes(storage.quota)} ({Math.round(storage.pct)}%)
              </p>
              {storage.pct > 85 && (
                <p className="mt-2 rounded-2xl bg-red-50 border border-red-500/30 p-2.5 text-xs text-red-700 leading-relaxed">⚠️ {t('storageWarn')}</p>
              )}
            </>
          )}
        </div>

        {/* Maintenance & Cloud Backup */}
        <div className="card-3d rounded-2xl p-3.5 space-y-2.5">
          <button
            onClick={() => {
              onRepair();
              setRepairDone(true);
              setTimeout(() => setRepairDone(false), 3000);
            }}
            className="w-full rounded-2xl bg-soft border border-line py-3 text-[13px] font-semibold text-main"
          >
            🔄 {repairDone ? `✓ ${t('repairDone')}` : t('refreshRepair')}
          </button>
          <button onClick={shareBackupToCloud} className="btn-primary w-full rounded-2xl py-3 text-[13px] font-bold">
            ☁️ {isAr ? 'حفظ في السحابة أو البريد' : 'Save to Cloud or Email'}
          </button>
          <button onClick={saveBackup} className="w-full rounded-2xl bg-soft border border-line py-3 text-[13px] font-semibold text-main">
            💾 {t('saveBackup')}
          </button>
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => restore(e.target.files?.[0] || null)}
          />
          <button
            onClick={() => restoreInputRef.current?.click()}
            className="w-full rounded-2xl bg-soft border border-line py-3 text-[13px] font-semibold text-main"
          >
            ♻️ {t('restoreBackup')}
          </button>
          {backupMsg && <p className="text-center text-xs font-semibold text-sky-700">{backupMsg}</p>}
        </div>

        {/* Compatibility */}
        <button onClick={() => setShowCompat(true)} className="card-3d w-full rounded-2xl p-3.5 flex items-center gap-3 text-start">
          <span className="text-xl">🩺</span>
          <p className="text-[13px] font-semibold text-main flex-1">{t('compatCheck')}</p>
          <span className="text-faint">›</span>
        </button>

        {/* زر عرض اتفاقية الترخيص وشروط الاستخدام */}
        <button onClick={() => setShowTerms(true)} className="card-3d w-full rounded-2xl p-3.5 flex items-center gap-3 text-start">
          <span className="text-xl">📜</span>
          <p className="text-[13px] font-semibold text-main flex-1">
            {isAr ? 'اتفاقية الترخيص وشروط الاستخدام' : 'License Agreement & Terms of Use'}
          </p>
          <span className="text-faint">›</span>
        </button>

        {/* بطاقة الاستفسارات العامة */}
        <div className="card-3d rounded-2xl p-3.5 text-center">
          <p className="text-[11px] font-bold text-muted">
            {isAr ? '📧 للاستفسارات العامة:' : '📧 General Inquiries:'}
          </p>
          <p className="mt-1 text-xs text-sky-700 font-mono font-bold" dir="ltr">
            info@sorouhalezz.com
          </p>
        </div>
      </div>

      {showCompat && <CompatSheet onClose={() => setShowCompat(false)} />}
      {showTerms && <TermsSheet onClose={() => setShowTerms(false)} />}
    </div>
  );
}

function TermsSheet({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';

  const clauses = isAr
    ? [
        {
          title: '1. الملكية الفكرية والاستقلالية التجارية:',
          body: 'تطبيق KeepTavo منتج برمجي مستقل بالكامل، وغير تابع أو مدعوم أو مرتبط بأي منصة تواصل اجتماعي أو محرك بحث أو مزود خدمات خارجي، وتخضع الروابط المحفوظة لشروط وأحكام منصاتها الأصلية.',
        },
        {
          title: '2. نطاق الترخيص (جهاز واحد واستقلالية البيانات):',
          body: 'يُمنح المشتري رخصة استخدام شخصية دائمة (لمرة واحدة) مخصصة لجهاز واحد فقط (هاتف، كمبيوتر، لابتوب، أو جهاز لوحي). تُخزَّن جميع البيانات محلياً داخل ذلك الجهاز فقط وتختلف المحفوظات من جهاز لآخر دون مزامنة سحابية تلقائية، ويلتزم المستخدم بعمل نسخة احتياطية وترحيل الترخيص قبل تغيير جهازه.',
        },
        {
          title: '3. حماية الفئات العمرية والرقابة الأسرية (الكبار والصغار):',
          body: 'التطبيق خالٍ تماماً من الإعلانات أو المحتوى العام المفتوح. في حال استخدام التطبيق من قِبل القُصَّر أو الصغار، تقع مسؤولية الإشراف والتوجيه على ولي الأمر أو الوصي القانوني، ويتحمل المستخدم وحده المسؤولية القانونية والأخلاقية عن المحتوى الذي يحفظه أو يشاركه.',
        },
        {
          title: '4. طبيعة المنتج المستقل وحدود المسؤولية:',
          body: 'يُباع التطبيق كنسخة برمجية مستقلة مكتملة لمرة واحدة ("كما هي")، ويعمل ذاتياً على جهازك دون الحاجة لخدمات سحابية أو اشتراكات مستمرة، ويُكتفى بالدليل التفاعلي المدمج لشرح جميع وظائفه. ونظراً لأن بياناتك تُحفظ محلياً في جهازك فقط دون أي وصول من طرفنا، تقع مسؤولية عمل النسخ الاحتياطي وتأمين الجهاز وحفظ الرقم السري للمجلدات (PIN) على عاتق المستخدم وحده.',
        },
        {
          title: '5. حظر النسخ وسياسة المنتجات الرقمية:',
          body: 'يُحظر تماماً نسخ التطبيق، إعادة بيعه، توزيع مفاتيح التفعيل، أو هندسته عكسياً. نظراً لطبيعة المنتج الرقمي الفوري، يُعد تفعيل الرخصة وبدء الاستخدام موافقة نهائية غير قابلة للاسترجاع.',
        },
        {
          title: '6. الأمن السيبراني والفيروسات والاختراقات الخارجية:',
          body: 'يعمل التطبيق كخزنة تنظيم محلية داخل جهازك ولا يقوم بفحص الملفات أو الصور أو الفيديوهات أو الروابط التي تستوردها أو تستقبلها من أجهزة أو أطراف خارجية. لا نتحمل أي مسؤولية قانونية أو تقنية أو مادية عن أي فيروسات أو برمجيات خبيثة قد تحتويها الملفات المحفوظة، أو عن أي هجمات إلكترونية (هكرز) أو اختراقات مشبوهة يتعرض لها جهاز المستخدم أو بياناته، وتقع مسؤولية تأمين الجهاز وحمايته على عاتق المستخدم وحده.',
        },
      ]
    : [
        {
          title: '1. Intellectual Property & Commercial Independence:',
          body: 'KeepTavo is a completely independent software product and is not affiliated with, endorsed by, or connected to any third-party social media platform, search engine, or external service provider. Saved links remain subject to their original platforms’ terms.',
        },
        {
          title: '2. License Scope (Single Device & Local Storage):',
          body: 'This one-time lifetime license grants personal use on a single device only (phone, PC, laptop, or tablet). All data is stored locally on that specific device and differs across devices with no cloud sync. Users must create backups and use License Transfer before switching devices.',
        },
        {
          title: '3. Age Groups & Parental Supervision (Adults & Minors):',
          body: 'KeepTavo contains zero ads or public feeds. When used by minors or children, parents or legal guardians bear full responsibility for supervision and guidance. Users are solely responsible for all content they save or share.',
        },
        {
          title: '4. Standalone Product Nature & Limitation of Liability:',
          body: 'The application is licensed as a complete, standalone one-time software edition ("as is") operating locally on your device without cloud services or ongoing subscriptions, accompanied by its built-in interactive user guide. Because your data remains strictly on your device with zero access from our side, maintaining backups, device security, and folder PIN codes rests solely with the user.',
        },
        {
          title: '5. Anti-Piracy & Digital Goods Policy:',
          body: 'Copying, reselling, distributing license keys, or reverse-engineering the app is strictly prohibited. Due to the nature of instant digital products, license activation constitutes final acceptance and is non-refundable.',
        },
        {
          title: '6. Cybersecurity, Viruses & External Breaches:',
          body: 'The app operates as a local organizer on your device and does not scan files, photos, videos, or links imported or received from external sources. We bear no legal, technical, or financial liability for any viruses or malware contained in saved files, nor for any cyberattacks (hackers) or suspicious breaches affecting the user’s device or data; securing the device remains the sole responsibility of the user.',
        },
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-main">
            📜 {isAr ? 'اتفاقية الترخيص وشروط الاستخدام' : 'License Agreement & Terms of Use'}
          </h2>
          <button onClick={onClose} className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-muted">
            ✕
          </button>
        </div>
        <div className="space-y-2.5">
          {clauses.map((c) => (
            <div key={c.title} className="rounded-2xl bg-soft border border-line p-3.5">
              <p className="text-xs font-bold text-main">{c.title}</p>
              <p className="mt-1 text-xs text-muted leading-relaxed">{c.body}</p>
            </div>
          ))}
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-center">
            <p className="text-[11px] font-bold text-sky-900">
              {isAr ? '📧 للاستفسارات العامة:' : '📧 General Inquiries:'}
            </p>
            <p className="mt-0.5 text-xs font-mono font-bold text-sky-700" dir="ltr">
              info@sorouhalezz.com
            </p>
          </div>
        </div>
        <button onClick={onClose} className="btn-gold mt-4 w-full rounded-2xl py-3 text-sm font-bold">
          {isAr ? 'إغلاق' : 'Close'}
        </button>
      </div>
    </div>
  );
}

function CompatSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const checks: { label: string; ok: boolean }[] = [
    { label: 'Service Worker (Offline)', ok: 'serviceWorker' in navigator },
    { label: 'IndexedDB (Storage)', ok: 'indexedDB' in window },
    { label: 'MediaRecorder (Voice Memo)', ok: typeof MediaRecorder !== 'undefined' },
    {
      label: 'Speech Recognition (Voice Search)',
      ok: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
    },
    { label: 'Web Share (Share to App)', ok: typeof navigator.share !== 'undefined' },
    { label: 'Clipboard API (Paste Link)', ok: !!navigator.clipboard?.readText },
    { label: 'Text-to-Speech (Voice Guide)', ok: 'speechSynthesis' in window },
    { label: 'Storage Manager (Health Check)', ok: !!navigator.storage?.estimate },
    { label: 'Crypto (Device Lock)', ok: !!crypto?.subtle },
    {
      label: 'PWA Install',
      ok: window.matchMedia('(display-mode: standalone)').matches || 'onbeforeinstallprompt' in window,
    },
  ];
  const passCount = checks.filter((c) => c.ok).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-main">🩺 {t('compatCheck')}</h2>
          <button onClick={onClose} className="rounded-full bg-soft px-3 py-1.5 text-xs text-muted">
            ✕
          </button>
        </div>
        <div className="mb-3 rounded-2xl bg-soft p-3.5 text-center">
          <p className="text-2xl font-black text-green-600">
            {passCount}/{checks.length}
          </p>
        </div>
        <div className="space-y-1.5">
          {checks.map((c) => (
            <div key={c.label} className="flex items-center gap-3 rounded-xl bg-soft px-3.5 py-2.5">
              <span className={`text-xs font-bold ${c.ok ? 'text-green-600' : 'text-red-600'}`}>{c.ok ? '✓' : '✕'}</span>
              <p className="flex-1 text-xs text-body" dir="ltr">
                {c.label}
              </p>
              <span className={`text-[10px] font-semibold ${c.ok ? 'text-green-600' : 'text-red-600'}`}>
                {c.ok ? t('support') : t('notSupported')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
