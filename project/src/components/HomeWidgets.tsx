import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { getInstallState, isSpeechRecognitionSupported } from '@/lib/media';

export function SpeakerGuideButton() {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [openGuide, setOpenGuide] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const steps = isAr
    ? [
        {
          icon: '🌟',
          title: 'ما هو KeepTavo ولمن صُمم؟',
          desc: 'KeepTavo هو منظم ملفاتك وروابطك الذكي — بدون إنترنت — بدون اشتراكات. تشتريه مرة واحدة فقط وتمتلكه للأبد.\n\n• جهاز واحد فقط: يُثبَّت التطبيق ويعمل على جهاز واحد (هاتف، كمبيوتر، لابتوب، أو iPad)، وتُحفظ بياناته داخل ذلك الجهاز حصراً؛ لذا تختلف الروابط والملفات من جهاز لآخر.\n• يناسب الجميع: الطلاب والباحثون، الموظفون، الأسر، كبار السن والصغار.',
        },
        {
          icon: '🎛️',
          title: '1. أزرار الشريط العلوي',
          desc: '🌐 عربي/EN لتبديل اللغة · أ+ خط كبير لتكبير النصوص والأزرار · 🌙 ليلي/نهاري لراحة العين · ⚙️ ضبط للإعدادات · 🚪 خروج للإغلاق الآمن.',
        },
        {
          icon: '➕',
          title: '2. حفظ أي ملف أو رابط أو محاضرة (＋ إضافة)',
          desc: 'اضغط الزر الذهبي (＋ إضافة) لحفظ ملفات Word و Excel و PowerPoint و PDF والفيديو والصور (حتى 256MB)، أو لصق روابط، أو تسجيل محاضرة صوتية (حتى ساعتين).',
        },
        {
          icon: '🔒',
          title: '3. قفل الأقسام برقم سري وتثبيتها (🔒 و ⭐)',
          desc: 'اضغط (🔓) أسفل أي قسم لتعيين رقم سري (4 أرقام)، واضغط (⭐) لتثبيت القسم أو الملف المهم في الأعلى.',
        },
        {
          icon: '⏰',
          title: '4. نقل الملفات بين الأقسام والتذكير بالمواعيد (📁 و ⏰)',
          desc: 'اضغط (📁 نقل) داخل أي بطاقة لنقلها لقسم آخر، واضغط (⏰ تذكير) لضبط منبه في الوقت الذي تختاره.',
        },
        {
          icon: '📤',
          title: '5. استلام ملف أو قسم من كمبيوتر أو جهاز آخر (📤 و 📥)',
          desc: '• ملف واحد: أرسله عبر (📤 إرسال) ثم افتح التطبيق في الجهاز الآخر واضغط (＋ إضافة ← 📎 إرفاق ملف).\n• قسم كامل: أرسله عبر (📤 إرسال) على بطاقة القسم، وفي الجهاز الآخر اضغط مربع (📥 استلام قسم) الأخضر.',
        },
        {
          icon: '📧',
          title: '6. الدعم الفني والتواصل مع الشركة',
          desc: 'لأي استفسار أو مساعدة تقنية، تواصلوا مع شركة صروح العز للتجارة الحديثة عبر البريد الرسمي:\ninfo@sorouhalezz.com',
        },
      ]
    : [
        {
          icon: '🌟',
          title: 'What is KeepTavo?',
          desc: 'Smart File & Link Organizer — Offline — No Subscriptions. Buy once and own forever.\n\n• Single-Device License: Runs on one device only (phone, PC, laptop, or iPad). Data stays locally on that device and differs across devices.',
        },
        {
          icon: '🎛️',
          title: '1. Top Control Bar Icons',
          desc: '🌐 EN/عربي switches language · A+ Text enlarges fonts · 🌙 Dark/Light theme · ⚙️ Settings · 🚪 Exit safely.',
        },
        {
          icon: '➕',
          title: '2. Save Files, Links & Lectures (＋ Add)',
          desc: 'Tap (＋ Add) to save Word, Excel, PowerPoint, PDF, Video & Images (up to 256MB), paste links, or record lectures (up to 2h).',
        },
        {
          icon: '🔒',
          title: '3. Folder PIN Lock & Pinning (🔒 & ⭐)',
          desc: 'Tap (🔓) at the bottom of any folder to set a 4-digit PIN, and tap (⭐) to pin folders or items to the top.',
        },
        {
          icon: '⏰',
          title: '4. Move Items & Smart Reminders (📁 & ⏰)',
          desc: 'Tap (📁 Move) on any card to move it to another folder, or (⏰ Remind) to schedule an alert.',
        },
        {
          icon: '📤',
          title: '5. Receive Files or Folders from PC or Another Device (📤 & 📥)',
          desc: '• Single file: Send via (📤 Send), then import on the other device via (＋ Add → 📎 Attach File).\n• Full folder: Send via (📤 Send) on the folder card, then import via the green (📥 Receive Folder) card.',
        },
        {
          icon: '📧',
          title: '6. Support & Contact',
          desc: 'Contact Sorouh Al Ezz Modern Trading at:\ninfo@sorouhalezz.com',
        },
      ];

  const toggleRead = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(steps.map((s) => `${s.title}. ${s.desc}`).join('\n'));
    u.lang = isAr ? 'ar-SA' : 'en-US';
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenGuide(true)}
        className="card-3d flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 w-full border border-sky-300/60 bg-sky-50/40"
      >
        <span className="text-xl">📘</span>
        <div className="text-start flex-1 min-w-0">
          <p className="text-[13px] font-bold text-main truncate">
            {isAr ? 'دليل المستخدم الشامل (قراءة واستماع 🔊)' : 'Complete User Guide (Read & Listen 🔊)'}
          </p>
          <p className="text-[10px] text-muted truncate">
            {isAr ? 'شرح جميع المميزات، الاستلام من جهاز آخر، وبريد التواصل' : 'All features, device transfers & support email'}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white">
          {isAr ? 'فتح' : 'Open'}
        </span>
      </button>

      {openGuide && (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
          <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-main">
                📘 {isAr ? 'دليل المستخدم الشامل' : 'Complete User Guide'}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleRead}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    speaking ? 'bg-blue-600 text-white animate-pulse' : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {speaking ? (isAr ? '⏹ إيقاف' : '⏹ Stop') : isAr ? '🔊 استمع' : '🔊 Listen'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                    setSpeaking(false);
                    setOpenGuide(false);
                  }}
                  className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-muted"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="space-y-2.5">
              {steps.map((s) => (
                <div key={s.title} className="rounded-2xl bg-soft border border-line p-3.5">
                  <p className="text-xs font-bold text-main flex items-center gap-1.5">
                    <span className="text-base">{s.icon}</span>
                    <span>{s.title}</span>
                  </p>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed whitespace-pre-line">{s.desc}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                setSpeaking(false);
                setOpenGuide(false);
              }}
              className="btn-gold mt-4 w-full rounded-2xl py-3 text-sm font-bold"
            >
              {isAr ? 'فهمت، شكراً' : 'Got it, Thanks'}
            </button>
          </div>
        </div>
      )}
    </>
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
