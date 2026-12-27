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

export default function SettingsScreen({ license, onBack, onLanguageChange, onDeactivated, onRepair, onRestore }: Props) {
  const { t, lang } = useI18n();
  const [storage, setStorage] = useState<{ usage: number; quota: number; pct: number } | null>(null);
  const [repairDone, setRepairDone] = useState(false);
  const [backupMsg, setBackupMsg] = useState('');
  const [transferToken, setTransferToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showCompat, setShowCompat] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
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
        {/* Quick Guide Button */}
        <button
          onClick={() => setShowGuide(true)}
          className="card-3d w-full rounded-2xl p-3.5 flex items-center gap-3 text-start border-2 border-sky-400/40 bg-sky-50/40"
        >
          <span className="text-xl">📘</span>
          <div className="flex-1">
            <p className="text-[13px] font-bold text-main">
              {lang === 'ar' ? 'دليل الاستخدام السريع وجميع الأيقونات' : 'Quick Guide & All Icons'}
            </p>
            <p className="text-[11px] text-muted">
              {lang === 'ar' ? 'شرح مبسط في 6 خطوات لجميع الأعمار — بدون إنترنت' : 'Simple 6-step guide for all ages — works offline'}
            </p>
          </div>
          <span className="text-faint">›</span>
        </button>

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

        {/* Maintenance */}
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
      </div>

      {showCompat && <CompatSheet onClose={() => setShowCompat(false)} />}
      {showGuide && <QuickGuideSheet onClose={() => setShowGuide(false)} />}
    </div>
  );
}

function QuickGuideSheet({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';

  const steps = isAr
    ? [
        {
          icon: '🎛️',
          title: '1. أزرار الشريط العلوي',
          desc: '🌐 عربي/EN لتبديل اللغة · أ+ خط كبير لتكبير النصوص والأزرار · 🌙 ليلي/نهاري لراحة العين · ⚙️ ضبط للإعدادات · 🚪 خروج للإغلاق الآمن.',
        },
        {
          icon: '➕',
          title: '2. حفظ أي ملف أو رابط أو محاضرة (＋ إضافة)',
          desc: 'اضغط الزر الذهبي (＋ إضافة) في الأسفل لحفظ ملفات Word و Excel و PDF والفيديو والصور (حتى 256MB)، أو لصق روابط، أو تسجيل محاضرة صوتية (حتى ساعتين).',
        },
        {
          icon: '🎙️',
          title: '3. البحث والاستماع بالصوت والمفضلة (⭐)',
          desc: 'اضغط الميكروفون (🎙️) للبحث بصوتك، واضغط (🔊 استمع) داخل البطاقة ليقرأها التطبيق بصوت واضح بدون إنترنت، واضغط النجمة (⭐) لتثبيت المهم في الأعلى.',
        },
        {
          icon: '📤',
          title: '4. إرسال ملف واحد أو قسم كامل',
          desc: 'لإرسال ملف واحد بصيغته الأصلية اضغط (📤 إرسال الملف) داخل البطاقة. ولإرسال قسم كامل بكل محتوياته اضغط (📤 إرسال) على بطاقة القسم.',
        },
        {
          icon: '📥',
          title: '5. استلام قسم من صديق (📥 استلام قسم)',
          desc: 'احفظ ملف القسم الواصل على جهازك، ثم اضغط مربع (📥 استلام قسم) الأخضر في الشاشة الرئيسية واختر الملف ليظهر المجلد فوراً بكل عناصره.',
        },
        {
          icon: '🔁',
          title: '6. النسخ الاحتياطي ونقل الترخيص (رمز الترحيل)',
          desc: 'احفظ نسخة احتياطية كاملة (💾) دورياً. وإذا اشتريت جهازاً جديداً اضغط (🔁 ترحيل الترخيص) لتحصل على رمز ترحيل لمرة واحدة (KT-TX) يفعّل التطبيق مجاناً على جهازك الجديد ويوقفه على القديم.',
        },
      ]
    : [
        {
          icon: '🎛️',
          title: '1. Top Control Bar Icons',
          desc: '🌐 EN/عربي switches language · A+ Text enlarges fonts · 🌙 Dark/Light theme · ⚙️ Settings · 🚪 Exit safely.',
        },
        {
          icon: '➕',
          title: '2. Save Any File, Link or Lecture (＋ Add)',
          desc: 'Tap the gold (＋ Add) button to save Word, Excel, PDF, Video, and Images (up to 256MB), paste links, or record voice lectures (up to 2 hours).',
        },
        {
          icon: '🎙️',
          title: '3. Voice Search, Listen & Favorites (⭐)',
          desc: 'Tap (🎙️) to search by voice, tap (🔊 Listen) on any card for offline audio playback, and tap (⭐) to pin important items at the top.',
        },
        {
          icon: '📤',
          title: '4. Send One File or an Entire Folder',
          desc: 'Tap (📤 Send Item) on a card to send the original file. Tap (📤 Send) on a folder card to package and share the whole folder.',
        },
        {
          icon: '📥',
          title: '5. Receive a Shared Folder (📥 Receive Folder)',
          desc: 'Save the received KeepTavo folder file to your device, tap the green (📥 Receive Folder) box, and select it to import everything instantly.',
        },
        {
          icon: '🔁',
          title: '6. Backups & One-Time Transfer Token',
          desc: 'Save full backups (💾) periodically. When upgrading devices, tap (🔁 Transfer License) to generate a one-time token (KT-TX) that activates your new device for free and deactivates the old one.',
        },
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-main">
            📘 {isAr ? 'دليل الاستخدام وجميع الأيقونات' : 'Quick Guide & All Icons'}
          </h2>
          <button onClick={onClose} className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-muted">
            ✕
          </button>
        </div>
        <div className="space-y-2.5">
          {steps.map((s) => (
            <div key={s.title} className="rounded-2xl bg-soft border border-line p-3.5">
              <p className="text-xs font-bold text-main flex items-center gap-1.5">
                <span className="text-base">{s.icon}</span>
                <span>{s.title}</span>
              </p>
              <p className="mt-1 text-xs text-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="btn-gold mt-4 w-full rounded-2xl py-3 text-sm font-bold">
          {isAr ? 'فهمت، شكراً' : 'Got it, Thanks'}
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
