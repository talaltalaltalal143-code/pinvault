import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

interface Props {
  onOpenTerms?: () => void;
}

export default function AppFooter({ onOpenTerms }: Props) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText('info@sorouhalezz.com').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <footer className="mt-6 rounded-2xl bg-soft/70 border border-line/80 p-4 text-center space-y-2.5">
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-lg">🗂️</span>
          <span className="text-sm font-black text-main tracking-tight">KeepTavo</span>
        </div>

        <p className="text-[11px] text-muted">
          {isAr
            ? 'منظم ملفاتك وروابطك الذكي — بدون إنترنت — بدون اشتراكات'
            : 'Smart File & Link Organizer — Offline — No Subscriptions'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-bold text-sky-700">
          <button type="button" onClick={() => setShowPrivacy(true)} className="hover:underline">
            {isAr ? '🔒 سياسة الخصوصية' : '🔒 Privacy Policy'}
          </button>
          <span className="text-faint">·</span>
          {onOpenTerms && (
            <>
              <button type="button" onClick={onOpenTerms} className="hover:underline">
                {isAr ? '📜 اتفاقية الترخيص' : '📜 License Terms'}
              </button>
              <span className="text-faint">·</span>
            </>
          )}
          <button type="button" onClick={copyEmail} className="hover:underline" dir="ltr">
            {copied ? (isAr ? '✓ تم نسخ البريد' : '✓ Copied') : '📧 info@sorouhalezz.com'}
          </button>
        </div>

        <p className="pt-1 border-t border-line/50 text-[10px] text-faint" dir="ltr">
          © 2027 KeepTavo. All Rights Reserved.
        </p>
      </footer>

      {showPrivacy && (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
          <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-main">
                🔒 {isAr ? 'سياسة الخصوصية (Privacy Policy)' : 'Privacy Policy'}
              </h2>
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-muted"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-start">
              <div className="rounded-2xl bg-soft border border-line p-3.5">
                <p className="text-xs font-bold text-main">
                  {isAr ? '1. التخزين المحلي المطلق (Zero Server Storage):' : '1. 100% Local Storage (Zero Server Storage):'}
                </p>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  {isAr
                    ? 'جميع ملفاتك وصورك وتسجيلاتك الصوتية وروابطك تُحفظ محلياً داخل ذاكرة جهازك فقط. لا يقوم تطبيق KeepTavo برفع أو تخزين أو الاطلاع على أي ملف أو معلومة شخصية على أي خوادم خارجية.'
                    : 'All your files, photos, voice recordings, and links are stored strictly inside your device’s local storage. KeepTavo never uploads, stores, or accesses any personal files on external servers.'}
                </p>
              </div>

              <div className="rounded-2xl bg-soft border border-line p-3.5">
                <p className="text-xs font-bold text-main">
                  {isAr ? '2. أذونات الجهاز (الميكروفون والإشعارات):' : '2. Device Permissions (Microphone & Notifications):'}
                </p>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  {isAr
                    ? 'يُستخدم الميكروفون فقط عند ضغطك على زر التسجيل الصوتي أو البحث بالصوت، وتُستخدم الإشعارات فقط لتنبيهك بالمواعيد التي تضبطها بنفسك.'
                    : 'The microphone is used only when you actively tap voice recording or voice search, and notifications are used solely for reminders you schedule yourself.'}
                </p>
              </div>

              <div className="rounded-2xl bg-soft border border-line p-3.5">
                <p className="text-xs font-bold text-main">
                  {isAr ? '3. عدم مشاركة البيانات مع أطراف ثالثة:' : '3. No Third-Party Data Sharing:'}
                </p>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  {isAr
                    ? 'التطبيق خالٍ تماماً من الإعلانات وأدوات التتبع، ولا يتم بيع أو مشاركة أي بيانات مع أي جهة خارجية. تتم مشاركة الملفات فقط عندما تختار أنت إرسالها يدوياً.'
                    : 'KeepTavo contains zero ads and zero tracking scripts. No data is ever sold or shared with third parties; files are shared only when you manually initiate sharing.'}
                </p>
              </div>

              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-center">
                <p className="text-[11px] font-bold text-sky-900">
                  {isAr ? '📧 للاستفسارات المتعلقة بالخصوصية:' : '📧 Privacy & General Inquiries:'}
                </p>
                <p className="mt-0.5 text-xs font-mono font-bold text-sky-700" dir="ltr">
                  info@sorouhalezz.com
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacy(false)}
              className="btn-gold mt-4 w-full rounded-2xl py-3 text-sm font-bold"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
