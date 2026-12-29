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
          icon: '🏆',
          title: 'إمكانيات KeepTavo الكبيرة (4 تطبيقات في تطبيق واحد للأبد)',
          desc: 'KeepTavo هو منظم ملفاتك وروابطك الذكي — بدون إنترنت — بدون اشتراكات. تشتريه مرة واحدة فقط وتمتلكه للأبد:\n• خزنة ملفات ضخمة: حفظ ملفات Word و Excel و PowerPoint و PDF والصور والفيديوهات (حتى 256MB للملف).\n• استوديو صوتي متكامل: تسجيل محاضرات وملاحظات صوتية طويلة (حتى ساعتين) + الاستماع لأي بطاقة والبحث بالصوت بدون إنترنت.\n• تبادل ذكي بين الأجهزة: إرسال ملف واحد أو مجلد كامل بكل محتوياته بين الكمبيوتر والهاتف أو لزملائك.\n• خصوصية وأمان 100%: بياناتك في جهازك فقط، قفل المجلدات برقم سري (🔒)، تذكيرات بالمواعيد (⏰)، وخريطة مباشرة للمطاعم والعيادات (📍).',
        },
        {
          icon: '📱',
          title: '1. ترخيص لجهاز واحد واستقلالية البيانات',
          desc: '• يُثبَّت التطبيق ويعمل على جهاز واحد فقط (هاتف، كمبيوتر، لابتوب، أو iPad)، وتُحفظ جميع بياناته داخل ذلك الجهاز حصراً لحماية خصوصيتك؛ لذا تختلف الروابط والملفات من جهاز لآخر.\n• يناسب جميع الأعمار: الطلاب والباحثين، الموظفين، الأسر، كبار السن والصغار (مع زر أ+ لتكبير الخط والوضع الليلي 🌙).',
        },
        {
          icon: '➕',
          title: '2. حفظ أي ملف أو رابط أو محاضرة (＋ إضافة)',
          desc: '• اضغط الزر الذهبي (＋ إضافة) لحفظ أي ملف أو رابط أو تسجيل محاضرة صوتية.\n• 📍 نصيحة الخريطة: عند حفظ رابط مطعم أو عيادة (من إنستجرام أو تيك توك أو سناب)، اكتب اسمه بوضوح في خانة الاسم (مثلاً: مطعم الشيف العماني) ليضع خرائط جوجل الدبوس الأحمر على موقعه بدقة 100%.\n• كما يمكنك الحفظ مباشرة من زر (مشاركة) داخل يوتيوب وتيك توك والمتصفح دون نسخ ولصق.',
        },
        {
          icon: '🔒',
          title: '3. قفل المجلدات برقم سري وتثبيت الأولويات (🔒 و ⭐)',
          desc: '• قفل المجلد (🔓 / 🔒): اضغط أيقونة القفل أسفل بطاقة أي قسم لتعيين رقم سري (4 أرقام)، ولإلغاء القفل اضغط القفل الأحمر (🔒) وأدخل الرقم السري.\n• التثبيت في الأعلى (⭐): اضغط النجمة على أي مجلد أو ملف ليصعد فوراً إلى أعلى الشاشة الرئيسية.',
        },
        {
          icon: '⏰',
          title: '4. نقل الملفات بين الأقسام والتذكير بالمواعيد (📁 و ⏰)',
          desc: '• نقل العنصر (📁 نقل): اضغط زر (نقل) داخل أي بطاقة واختر القسم الجديد لينتقل الملف أو الرابط فوراً دون إعادة رفعه.\n• التذكير الذكي (⏰ تذكير): اضغط زر (تذكير) داخل أي بطاقة وحدد الوقت والتاريخ ليصلك تنبيه في الموعد المحدد.',
        },
        {
          icon: '📤',
          title: '5. إرسال واستلام ملف واحد بين الكمبيوتر والهاتف أو مع زملائك',
          desc: '• في الجهاز المُرسِل (كمبيوتر أو هاتف): اضغط (📤 إرسال) داخل بطاقة الملف (Word, PDF, صورة, فيديو) وأرسله عبر واتساب أو الإيميل أو البلوتوث.\n• في الجهاز المُستقبِل (هاتفك الآخر أو هاتف زميلك): احفظ الملف الواصل، افتح تطبيق KeepTavo، اضغط (＋ إضافة ← 📎 إرفاق ملف) واختر الملف لحفظه في القسم الذي تريده.',
        },
        {
          icon: '📦',
          title: '6. إرسال واستلام قسم/مجلد كامل بكل محتوياته دفعة واحدة',
          desc: '• في الجهاز المُرسِل: اضغط (📤 إرسال) أسفل بطاقة القسم (أو من داخل القسم) وأرسله عبر واتساب أو الإيميل.\n• في الجهاز المُستقبِل (من كمبيوتر أو جهاز آخر): افتح KeepTavo واضغط المربع الأخضر (📥 استلام قسم أو مجلد) واختر الملف المستلم؛ فيُضاف القسم كاملاً بكل ملفاته وروابطه وصوتياته بضغطة واحدة.',
        },
        {
          icon: '📲',
          title: '7. نقل جميع أقسامك بالكامل بين الكمبيوتر والهاتف أو عند تغيير الجهاز',
          desc: '• لنقل كل أقسامك دفعة واحدة: من الجهاز الأول اضغط (⚙️ ضبط ← 💾 حفظ نسخة احتياطية كاملة)، أرسل الملف إلى جهازك الثاني، ثم من الجهاز الثاني اضغط (⚙️ ضبط ← ♻️ استعادة نسخة احتياطية) واختر الملف.\n• عند شراء جهاز جديد نهائياً: استخدم (⚙️ ضبط ← 🔁 ترحيل الترخيص) للحصول على رمز لمرة واحدة (KT-TX) ينقل رخصتك مجاناً.',
        },
        {
          icon: '📧',
          title: '8. الدعم الفني والتواصل الرسمي',
          desc: 'لأي استفسار أو مساعدة تقنية، يسعدنا تواصلكم مع فريق شركة صروح العز للتجارة الحديثة عبر البريد الإلكتروني الرسمي:\ninfo@sorouhalezz.com',
        },
      ]
    : [
        {
          icon: '🏆',
          title: 'KeepTavo Power Features (4 Apps in 1 Forever)',
          desc: 'Smart File & Link Organizer — Offline — No Subscriptions. Buy once and own forever:\n• Massive File Vault: Save Word, Excel, PowerPoint, PDF, Images & Videos (up to 256MB per file).\n• Complete Voice Studio: Record long lectures (up to 2 hours) + offline voice search & audio playback.\n• Smart Device Exchange: Send a single file or an entire folder with all its contents between PC & phone or to colleagues.\n• 100% Privacy & Security: Data stays on your device only, folder PIN lock (🔒), reminders (⏰), and direct map pins (📍).',
        },
        {
          icon: '📱',
          title: '1. Single-Device License & Data Independence',
          desc: '• KeepTavo installs and runs on one device only (phone, PC, laptop, or iPad). All data is stored strictly on that device for privacy, so saved items differ across devices.\n• Built for everyone: Students, researchers, employees, families, seniors, and kids (with A+ Large Text & Dark Mode 🌙).',
        },
        {
          icon: '➕',
          title: '2. Save Any File, Link or Lecture (＋ Add)',
          desc: '• Tap the gold (＋ Add) button to save files, links, or record up to 2-hour voice lectures.\n• 📍 Map Pin Tip: When saving a restaurant or clinic link, enter its clear name in the Title field (e.g. Al Chef Al Omani) so Google Maps drops a red pin accurately.\n• You can also save directly from the Share menu in YouTube, TikTok & browsers.',
        },
        {
          icon: '🔒',
          title: '3. Folder PIN Lock & Priority Pinning (🔒 & ⭐)',
          desc: '• Lock Folder (🔓 / 🔒): Tap the lock icon at the bottom of any folder card to set a 4-digit PIN; tap the red lock (🔒) and enter your PIN to unlock.\n• Pin to Top (⭐): Tap the star on any folder or item card to pin it at the top of the home screen.',
        },
        {
          icon: '⏰',
          title: '4. Move Items & Smart Reminders (📁 & ⏰)',
          desc: '• Move Item (📁 Move): Tap Move on any card and pick another folder to transfer it instantly.\n• Smart Reminder (⏰ Remind): Tap Remind on any card to schedule an alert.',
        },
        {
          icon: '📤',
          title: '5. Send & Receive a Single File Between PC & Phone or Colleagues',
          desc: '• Sending device (PC or phone): Tap (📤 Send) on the file card (Word, PDF, Image, Video) and send via WhatsApp, email, or Bluetooth.\n• Receiving device (your other device or colleague’s phone): Save the received file, open KeepTavo, tap (＋ Add → 📎 Attach File), and pick the file.',
        },
        {
          icon: '📦',
          title: '6. Send & Receive an Entire Folder with All Contents at Once',
          desc: '• Sending device: Tap (📤 Send) on the folder card and send via WhatsApp or email.\n• Receiving device (from PC or another device): Open KeepTavo, tap the green (📥 Receive Folder) card, and select the file to import the entire folder in one tap.',
        },
        {
          icon: '📲',
          title: '7. Move All Data Between PC & Mobile or Switch Devices',
          desc: '• To copy all folders at once: tap (⚙️ Settings → 💾 Save Full Backup), send the file to your other device, then tap (⚙️ Settings → ♻️ Restore Backup).\n• When replacing your device permanently: use (⚙️ Settings → 🔁 Transfer License) to get a one-time token (KT-TX) free of charge.',
        },
        {
          icon: '📧',
          title: '8. Technical Support & Official Contact',
          desc: 'For any inquiry or technical assistance, contact Sorouh Al Ezz Modern Trading at:\ninfo@sorouhalezz.com',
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
            {isAr ? 'دليل المستخدم الشامل وجميع الإمكانيات 🔊' : 'Complete User Guide & All Features 🔊'}
          </p>
          <p className="text-[10px] text-muted truncate">
            {isAr ? 'اكتشف كل المميزات، النقل بين الأجهزة، وبريد التواصل' : 'Explore all features, device transfers & support email'}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white">
          {isAr ? 'فتح الدليل' : 'Open'}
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
