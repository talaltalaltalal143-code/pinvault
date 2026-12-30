import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

interface Props {
  onAccept: () => void;
}

export default function EulaModal({ onAccept }: Props) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [agreed, setAgreed] = useState(false);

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

  const handleConfirm = () => {
    if (!agreed) return;
    try {
      localStorage.setItem('kt-eula-accepted-at', new Date().toISOString());
      localStorage.setItem('kt-eula-version', '2.2');
    } catch {}
    onAccept();
  };

  return (
    <div className="mx-auto max-w-md p-5 pb-12">
      <div className="card-3d rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📜</span>
          <div>
            <h2 className="text-base font-bold text-main">
              {isAr ? 'اتفاقية الترخيص وشروط الاستخدام الإلزامية' : 'Mandatory End-User License Agreement'}
            </h2>
            <p className="text-[11px] text-faint">
              {isAr ? 'نسخة مستقلة مكتملة — شراء لمرة واحدة' : 'Complete Standalone Edition — One-Time Purchase'}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 max-h-[52dvh] overflow-y-auto pe-1">
          {clauses.map((c) => (
            <div key={c.title} className="rounded-2xl bg-soft border border-line p-3">
              <p className="text-xs font-bold text-main">{c.title}</p>
              <p className="mt-1 text-[11px] text-muted leading-relaxed">{c.body}</p>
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

        <label className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-300 p-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-amber-600 shrink-0"
          />
          <span className="text-[11px] font-bold text-amber-950 leading-relaxed">
            {isAr
              ? 'أقر بأنني قرأت جميع البنود الستة لاتفاقية الترخيص وشروط الاستخدام أعلاه، وأوافق عليها بالكامل وعلى مسؤوليتي الشخصية.'
              : 'I confirm that I have read all six clauses of the License Agreement above and agree to them in full under my sole responsibility.'}
          </span>
        </label>

        <button
          type="button"
          disabled={!agreed}
          onClick={handleConfirm}
          className="btn-gold w-full rounded-2xl py-3.5 text-sm font-bold shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          ✓ {isAr ? 'فهمت وأوافق على الاتفاقية' : 'I Understand & Agree'}
        </button>
      </div>
    </div>
  );
}
