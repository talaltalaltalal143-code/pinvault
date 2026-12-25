import { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { activateWithKey, activateWithTransferToken, isTransferToken, isValidKey, normalizeKey } from '@/lib/license';

interface Props {
  prefillKey?: string | null;
  onActivated: (viaToken: boolean) => void;
  onToggleLang?: () => void;
}

export default function ActivationScreen({ prefillKey, onActivated, onToggleLang }: Props) {
  const { t, lang } = useI18n();
  const [value, setValue] = useState(prefillKey ? normalizeKey(prefillKey) : '');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const key = normalizeKey(value);
    if (isTransferToken(key)) {
      setBusy(true);
      await activateWithTransferToken(key);
      onActivated(true);
      return;
    }
    if (!isValidKey(key)) {
      setError(true);
      return;
    }
    setBusy(true);
    await activateWithKey(key);
    onActivated(false);
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 py-8 bg-app">
      <div className="w-full max-w-md">
        {onToggleLang && (
          <div className="flex justify-end mb-3">
            <button
              onClick={onToggleLang}
              className="rounded-full bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-md active:scale-95 transition-transform"
            >
              {lang === 'en' ? 'عربي' : 'EN'}
            </button>
          </div>
        )}

        <div className="flex flex-col items-center mb-6">
          <img src="/icon.png.jpeg" alt="KeepTavo" className="w-16 h-16 rounded-2xl object-cover shadow-lg" />
          <h1 className="mt-3 text-xl font-bold text-main">{t('appName')}</h1>
          <p className="mt-1 text-sm text-muted text-center">{t('tagline')}</p>
        </div>

        <div className="card-3d rounded-3xl p-5 animate-slide-up">
          <h2 className="text-base font-semibold text-main text-center">{t('activate')}</h2>
          <p className="mt-1.5 text-xs text-muted text-center leading-relaxed">{t('activateHint')}</p>

          <input
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            dir="ltr"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && !busy && submit()}
            placeholder="KT-XXXX-XXXX"
            className={`mt-4 w-full rounded-2xl bg-card border-2 px-4 py-3.5 text-center text-lg font-extrabold tracking-wider text-slate-950 placeholder:text-faint outline-none transition-colors ${
              error ? 'border-red-500' : 'border-line focus:border-sky-500'
            }`}
          />
          {error && <p className="mt-2 text-xs text-red-600 text-center">{t('invalidKey')}</p>}

          <button
            onClick={submit}
            disabled={busy || value.trim().length < 4}
            className="btn-gold mt-4 w-full rounded-2xl py-3.5 text-base font-bold disabled:opacity-40 transition-all"
          >
            {t('activateBtn')}
          </button>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-soft border border-line p-3">
            <span className="text-lg leading-none">🔒</span>
            <p className="text-xs text-body leading-relaxed">{t('deviceLocked')}</p>
          </div>

          <div className="mt-2 flex items-start gap-2.5 rounded-2xl bg-soft border border-line p-3">
            <span className="text-lg leading-none">🔑</span>
            <p className="text-xs text-body leading-relaxed">{t('transferExplain')}</p>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-faint">{lang === 'ar' ? 'بدون إعلانات — 100%' : '100% Ad-Free'}</p>
      </div>
    </div>
  );
}
