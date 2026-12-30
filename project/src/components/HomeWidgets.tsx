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
          desc: 'KeepTavo هو منظم ملفاتك وروابطك الذكي — بدون إنترنت — بدون اشتراكات. تشتريه مرة واحدة فقط وتمتلكه للأبد:\n• سعة تخزين مفتوحة مدى الحياة: يستخدم مساحة ذاكرة جهازك الحرة (يتسع لآلاف الملفات وعشرات الآلاف من الروابط)، مع إمكانية إرفاق ملفات يصل حجم الملف الواحد منها إلى 256MB.\n• قارئ ملفات ووسائط مدمج: فتح الصور وملفات PDF والفيديو والصوتيات داخل التطبيق مباشرة دون استهلاك أي مساحة إضافية، مع تدوين ملاحظاتك على كل عنصر.\n• مكتبة قوالب جاهزة (🎁): استيراد مجلدات جاهزة للسفر، المذاكرة، الأعمال، والصحة بضغطة زر.\n• استوديو صوتي متكامل: تسجيل محاضرات وملاحظات صوتية طويلة (حتى ساعتين للتسجيل) + الاستماع لأي بطاقة والبحث بالصوت بدون إنترنت.',
        },
        {
          icon: '💾',
          title: '1. ماذا تعني 256MB؟ وهل تكفي للاستخدام مدى الحياة؟',
          desc: '• 256MB هو الحد الأقصى لحجم (الملف الواحد فقط) الذي ترفقه في المرة الواحدة، وذلك لضمان سرعة التطبيق الفائقة وعدم بطء الجهاز.\n• أما السعة الإجمالية للتطبيق فهي مفتوحة وتعتمد على ذاكرة هاتفك أو كمبيوترك الحرة (مثلاً 50GB أو 128GB)، وتكفي لآلاف الملفات والروابط مدى الحياة.\n• القارئ المدمج يعرض ملفاتك مباشرة دون تكرارها فلا يستهلك أي مساحة إضافية.',
        },
        {
          icon: '📱',
          title: '2. ترخيص لجهاز واحد واستقلالية البيانات',
          desc: '• يُثبَّت التطبيق ويعمل على جهاز واحد فقط (هاتف، كمبيوتر، لابتوب، أو جهاز لوحي)، وتُحفظ جميع بياناته داخل ذلك الجهاز حصراً لحماية خصوصيتك؛ لذا تختلف الروابط والملفات من جهاز لآخر.\n• يناسب جميع الأعمار: الطلاب والباحثين، الموظفين، الأسر، كبار السن والصغار (مع زر أ+ لتكبير الخط والوضع الليلي 🌙).',
        },
        {
          icon: '➕',
          title: '3. حفظ الملفات والروابط والقوالب الجاهزة (＋ إضافة و 🎁 قوالب)',
          desc: '• اضغط الزر الذهبي (＋ إضافة) لحفظ المستندات والصور والفيديو، أو لصق روابط، أو تسجيل محاضرة صوتية، أو اضغط (🎁 قوالب جاهزة) في الشاشة الرئيسية لإضافة مجلدات منظمة فوراً.\n• 📍 نصيحة الخريطة: عند حفظ رابط مطعم أو عيادة، اكتب اسم المطعم أو العيادة المحددة بوضوح في خانة الاسم ليضع تطبيق الخرائط الدبوس على موقعه بدقة 100%.',
        },
        {
          icon: '👁️',
          title: '4. القارئ المدمج والملاحظات السريعة داخل البطاقة',
          desc: '• اضغط زر (عرض) أو (تشغيل) على أي صورة أو ملف PDF أو فيديو أو تسجيل صوتي ليفتح داخل شاشة التطبيق مباشرة.\n• يمكنك كتابة وحفظ ملاحظاتك الخاصة أسفل أي ملف أو رابط داخل القارئ المدمج في أي وقت.',
        },
        {
          icon: '🔒',
          title: '5. قفل المجلدات المشفّر وتثبيت الأولويات (🔒 و ⭐)',
          desc: '• قفل المجلد المشفّر (🔓 / 🔒): اضغط أيقونة القفل أسفل بطاقة أي قسم لتعيين رقم سري مشفّر بتقنية SHA-256، ولإلغاء القفل اضغط القفل الأحمر (🔒) وأدخل الرقم السري.\n• التثبيت في الأعلى (⭐): اضغط النجمة على أي مجلد أو ملف ليصعد فوراً إلى أعلى الشاشة الرئيسية.',
        },
        {
          icon: '⏰',
          title: '6. نقل الملفات بين الأقسام والتذكير بالمواعيد (📁 و ⏰)',
          desc: '• نقل العنصر (📁 نقل): اضغط زر (نقل) داخل أي بطاقة واختر القسم الجديد لينتقل فوراً.\n• التذكير الذكي (⏰ تذكير): اضغط زر (تذكير) داخل أي بطاقة وحدد الوقت والتاريخ ليصلك تنبيه في الموعد المحدد.',
        },
        {
          icon: '📤',
          title: '7. إرسال واستلام ملف واحد أو قسم كامل بين الأجهزة',
          desc: '• ملف واحد: اضغط (📤 إرسال) داخل بطاقة الملف، وفي الجهاز المُستقبِل افتح KeepTavo واضغط (＋ إضافة ← 📎 إرفاق ملف).\n• قسم كامل: اضغط (📤 إرسال) أسفل بطاقة القسم، وفي الجهاز المُستقبِل اضغط المربع الأخضر (📥 استلام قسم أو مجلد) لاستيراده كاملاً بضغطة واحدة.',
        },
        {
          icon: '☁️',
          title: '8. النسخ الاحتياطي السحابي الاختياري ونقل البيانات بين الأجهزة',
          desc: '• من (⚙️ ضبط) يمكنك ضغط (☁️ حفظ في السحابة أو البريد) لإرسال نسخة احتياطية كاملة إلى حسابك السحابي الخاص أو بريدك الإلكتروني بضغطة واحدة، واستعادتها في أي جهاز عبر (♻️ استعادة نسخة احتياطية).\n• عند شراء جهاز جديد نهائياً: استخدم (🔁 ترحيل الترخيص) للحصول على رمز لمرة واحدة (KT-TX) ينقل رخصتك مجاناً.',
        },
        {
          icon: '🌟',
          title: '9. منتج مستقل مكتمل للأبد والاستفسارات العامة',
          desc: 'صُمّم KeepTavo كنسخة نهائية متكاملة تعمل ذاتياً بالكامل داخل جهازك بدون الحاجة لخوادم خارجية أو اشتراكات شهرية، ومزوّد بهذا الدليل التفاعلي الشامل (مقروء وصوتي 🔊) وأدوات صيانة ذاتية مدمجة تغنيك عن أي دعم فني خارجي.\nللاستفسارات العامة: info@sorouhalezz.com',
        },
      ]
    : [
        {
          icon: '🏆',
          title: 'KeepTavo Power Features (4 Apps in 1 Forever)',
          desc: 'Smart File & Link Organizer — Offline — No Subscriptions. Buy once and own forever:\n• Unlimited Lifetime Storage: Uses your device’s free storage (holding thousands of files and tens of thousands of links), supporting up to 256MB per single file.\n• Built-in File & Media Viewer: Open images, PDFs, videos, and audio directly inside the app with zero extra storage used, plus personal notes on any item.\n• Ready Folder Templates (🎁): Import pre-organized folders for travel, study, business, and health in one tap.\n• Complete Voice Studio: Record long lectures (up to 2 hours) + offline voice search & audio playback.',
        },
        {
          icon: '💾',
          title: '1. What Does 256MB Mean? Is It Enough for Lifetime Use?',
          desc: '• 256MB is the maximum size for a (single attached file) at one time, keeping the app ultra-fast.\n• Total app capacity is unlimited and depends only on your device’s free storage (e.g., 50GB or 128GB), holding thousands of files forever.\n• The built-in viewer previews files directly without duplicating them, using zero extra space.',
        },
        {
          icon: '📱',
          title: '2. Single-Device License & Data Independence',
          desc: '• KeepTavo installs and runs on one device only (phone, PC, laptop, or tablet). Data stays strictly on that device for privacy and differs across devices.\n• Built for everyone: Students, researchers, employees, families, seniors, and kids (with A+ Large Text & Dark Mode 🌙).',
        },
        {
          icon: '➕',
          title: '3. Save Files, Links & Ready Templates (＋ Add & 🎁 Templates)',
          desc: '• Tap (＋ Add) to save documents, images, videos, links, or voice lectures, or tap (🎁 Templates) on the home screen to add ready-made folders.\n• 📍 Map Pin Tip: When saving a restaurant or clinic link, enter the specific restaurant or clinic name clearly in the Title field so the maps app drops a pin accurately.',
        },
        {
          icon: '👁️',
          title: '4. Built-in Viewer & Quick Notes Inside Cards',
          desc: '• Tap (View) or (Play) on any image, PDF, video, or audio note to open it directly inside KeepTavo.\n• Write and save personal notes under any item inside the built-in viewer anytime.',
        },
        {
          icon: '🔒',
          title: '5. Encrypted Folder PIN Lock & Priority Pinning (🔒 & ⭐)',
          desc: '• Encrypted Lock (🔓 / 🔒): Tap the lock icon at the bottom of any folder card to set a SHA-256 encrypted PIN; tap the red lock (🔒) and enter your PIN to unlock.\n• Pin to Top (⭐): Tap the star on any folder or item card to pin it at the top.',
        },
        {
          icon: '⏰',
          title: '6. Move Items & Smart Reminders (📁 & ⏰)',
          desc: '• Move Item (📁 Move): Tap Move on any card and pick another folder to transfer it instantly.\n• Smart Reminder (⏰ Remind): Tap Remind on any card to schedule an alert.',
        },
        {
          icon: '📤',
          title: '7. Send & Receive Single Files or Full Folders Across Devices',
          desc: '• Single file: Tap (📤 Send) on the card, then import on the receiving device via (＋ Add → 📎 Attach File).\n• Full folder: Tap (📤 Send) on the folder card, then import via the green (📥 Receive Folder) card in one tap.',
        },
        {
          icon: '☁️',
          title: '8. Optional Cloud Backup & Device Transfer',
          desc: '• In (⚙️ Settings), tap (☁️ Save to Cloud or Email) to send a full backup directly to your personal cloud storage or email in one tap, and restore anytime via (♻️ Restore Backup).\n• When switching devices permanently: use (🔁 Transfer License) to move your license for free.',
        },
        {
          icon: '🌟',
          title: '9. Complete Standalone Lifetime Edition & General Inquiries',
          desc: 'KeepTavo is engineered as a self-contained, ready-to-use offline application that runs independently on your device with zero external servers or recurring fees. Includes this built-in audio/text guide (🔊) and self-repair tools.\nGeneral Inquiries: info@sorouhalezz.com',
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
            {isAr ? 'القارئ المدمج، القوالب، النسخ السحابي، والاستفسارات' : 'Built-in viewer, templates, cloud backup & inquiries'}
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
