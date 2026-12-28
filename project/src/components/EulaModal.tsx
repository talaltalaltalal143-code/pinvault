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
          body: 'تطبيق KeepTavo مملوك بالكامل لشركة صروح العز للتجارة الحديثة، وهو أداة تنظيم مستقلة تماماً غير تابعة أو مدعومة من Google أو Meta أو TikTok أو Snapchat أو WhatsApp أو أي منصة خارجية، وتخضع الروابط المحفوظة لشروط منصاتها الأصلية.',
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
          title: '4. حدود الضمان والمسؤولية عن البيانات:',
          body: 'يُقدَّم التطبيق "كما هو" دون ضمانات ضمنية. ولأن الشركة لا تطلع على بياناتك ولا تملك نسخة منها، فإنها غير مسؤولة عن فقدان البيانات بسبب تلف الجهاز أو مسح بيانات المتصفح/التطبيق، أو نسيان الرقم السري لقفل المجلدات (PIN)، أو إعدادات توفير الطاقة.',
        },
        {
          title: '5. حظر النسخ وسياسة المنتجات الرقمية:',
          body: 'يُحظر تماماً نسخ التطبيق، إعادة بيعه، توزيع مفاتيح التفعيل، أو هندسته عكسياً. نظراً لطبيعة المنتج الرقمي الفوري، يُعد تفعيل الرخصة وبدء الاستخدام موافقة نهائية غير قابلة للاسترجاع إلا في حال وجود عيب تقني جوهري يتعذر حله عبر الدعم الفني.',
        },
        {
          title: '6. الأمن السيبراني والفيروسات والاختراقات الخارجية:',
          body: 'يعمل التطبيق كخزنة تنظيم محلية داخل جهازك ولا يقوم بفحص الملفات أو الصور أو الفيديوهات أو الروابط التي تستوردها أو تستقبلها من أجهزة أو أطراف خارجية. لا تتحمل شركة صروح العز للتجارة الحديثة أي مسؤولية قانونية أو تقنية أو مادية عن أي فيروسات أو برمجيات خبيثة قد تحتويها الملفات المحفوظة، أو عن أي هجمات إلكترونية (هكرز) أو اختراقات مشبوهة يتعرض لها جهاز المستخدم أو بياناته، وتقع مسؤولية تأمين الجهاز وحمايته على عاتق المستخدم وحده.',
        },
      ]
    : [
        {
          title: '1. Intellectual Property & Independence:',
          body: 'KeepTavo is owned by Sorouh Al Ezz Modern Trading. It is an independent organizer not affiliated with or endorsed by Google, Meta, TikTok, Snapchat, WhatsApp, or any third-party platform. Saved links remain subject to their original platforms’ terms.',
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
          title: '4. Disclaimer of Warranties & Data Liability:',
          body: 'The app is provided "as is". Because we never access or store your data, the company is not liable for data loss caused by device failure, clearing browser/app storage, forgetting folder PIN codes, or device battery-saving restrictions.',
        },
        {
          title: '5. Anti-Piracy & Digital Goods Policy:',
          body: 'Copying, reselling, distributing license keys, or reverse-engineering the app is strictly prohibited. Due to the nature of instant digital products, license activation constitutes final acceptance and is non-refundable except for unresolvable core technical defects.',
        },
        {
          title: '6. Cybersecurity, Viruses & External Breaches:',
          body: 'The app operates as a local organizer on your device and does not scan files, photos, videos, or links imported or received from external sources. Sorouh Al Ezz Modern Trading bears no legal, technical, or financial liability for any viruses or malware contained in saved files, nor for any cyberattacks (hackers) or suspicious breaches affecting the user’s device or data; securing the device remains the sole responsibility of the user.',
        },
      ];

  const handleConfirm = () => {
    if (!agreed) return;
    try {
      localStorage.setItem('kt-eula-accepted-at', new Date().toISOString());
      localStorage.setItem('kt-eula-version', '2.0');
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
              {isAr ? 'شركة صروح العز للتجارة الحديثة — شراء لمرة واحدة' : 'Sorouh Al Ezz Modern Trading — One-Time Purchase'}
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
              {isAr ? '📧 البريد الرسمي للدعم الفني والاستفسارات:' : '📧 Official Technical Support Email:'}
            </p>
            <p className="mt-0.5 text-xs font-mono font-bold text-sky-700" dir="ltr">
              info@sorouhalezz.com
            </p>
          </div>
        </div>

        {/* خانة الموافقة الإلزامية */}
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
