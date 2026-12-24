import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { getInstallState, isSpeechRecognitionSupported, speak } from '@/lib/media';

export function SpeakerGuideButton() {
  const { t, lang } = useI18n();
  const [speaking, setSpeaking] = useState(false);

  const go = () => {
    setSpeaking(true);
    speak(t('speakerGuideText'), lang);
    setTimeout(() => setSpeaking(false), Math.min(30000, t('speakerGuideText').length * 90));
  };

  return (
    <button onClick={go} className="card-3d flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 w-full">
      <span className={`text-xl ${speaking ? 'animate-pulse' : ''}`}>🔊</span>
      <span className="text-[13px] font-semibold text-main">{t('speakerGuide')}</span>
      <span className="ms-auto text-[11px] text-faint">{lang === 'ar' ? 'اضغط للسماع' : 'Tap to hear'}</span>
    </button>
  );
}

export function InstallBanner() {
  const { t } = useI18n();
  const [state] = useState(getInstallState);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('pv-install-dismissed') === '1');
  const [prompt, setPrompt] = useState(getInstallState().deferredPrompt);

  useEffect(() => {
    const handler = () => setPrompt(getInstallState().deferredPrompt);
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (state.standalone || dismissed) return null;

  const dismiss = () => {
    localStorage.setItem('pv-install-dismissed', '1');
    setDismissed(true);
  };

  if (state.platform === 'ios') {
    return (
      <div className="card-3d rounded-2xl p-3 animate-fade-in">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-bold text-main">📲 {t('installApp')}</p>
          <button onClick={dismiss} className="text-[11px] text-faint px-2 py-1">
            ✕ {t('dismiss')}
          </button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-soft p-2.5 text-center">
            <div className="text-2xl">⬆️</div>
            <p className="mt-1 text-[11px] text-body leading-relaxed">1. {t('iosStep1')}</p>
          </div>
          <div className="rounded-xl bg-soft p-2.5 text-center">
            <div className="text-2xl">➕</div>
            <p className="mt-1 text-[11px] text-body leading-relaxed">2. {t('iosStep2')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (state.platform === 'android' && prompt) {
    return (
      <div className="card-3d rounded-2xl p-3 flex items-center gap-2.5 animate-fade-in">
        <span className="text-xl">📲</span>
        <p className="text-[13px] font-semibold text-main flex-1">{t('installApp')}</p>
        <button
          onClick={async () => {
            const p = prompt;
            setPrompt(null);
            await p?.prompt();
          }}
          className="btn-gold rounded-full px-3.5 py-1.5 text-[11px] font-bold"
        >
          {t('androidInstall')}
        </button>
        <button onClick={dismiss} className="text-[11px] text-faint px-1">
          ✕
        </button>
      </div>
    );
  }

  return null;
}

export function VoiceSearchMic({ onResult }: { onResult: (text: string) => void }) {
  const { t, lang } = useI18n();
  const [listening, setListening] = useState(false);
  const [denied, setDenied] = useState(false);

  if (!isSpeechRecognitionSupported()) return null;

  const start = () => {
    const SR = (
      window as unknown as {
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        SpeechRecognition?: new () => SpeechRecognitionLike;
      }
    );
    const Ctor = SR.SpeechRecognition || SR.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      onResult(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setDenied(true);
      setTimeout(() => setDenied(false), 3000);
    };
    setListening(true);
    rec.start();
  };

  return (
    <div className="relative">
      <button
        onClick={start}
        className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg transition-all ${
          listening ? 'bg-red-600 text-white animate-pulse' : 'btn-primary'
        }`}
        title={t('voiceSearch')}
      >
        🎙️
      </button>
      {listening && <span className="absolute -bottom-5 end-0 whitespace-nowrap text-[10px] text-red-600">{t('listening')}</span>}
      {denied && <span className="absolute -bottom-5 end-0 whitespace-nowrap text-[10px] text-red-600">{t('micDenied')}</span>}
    </div>
  );
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: { [k: number]: { [i: number]: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}
