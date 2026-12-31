import { useState } from 'react';
import type { Category, SavedItem } from '@/lib/types';
import { addCustomCategory, putItem } from '@/lib/db';
import { useI18n } from '@/lib/i18n';

interface Props {
  onClose: () => void;
  onImported: () => void;
}

interface TemplatePack {
  id: string;
  icon: string;
  color: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  sampleItems: { titleAr: string; titleEn: string; captionAr: string; captionEn: string }[];
}

const TEMPLATES: TemplatePack[] = [
  {
    id: 'tpl-travel',
    icon: '✈️',
    color: '#0ea5e9',
    nameAr: 'حقيبة السفر والرحلات',
    nameEn: 'Smart Travel Pack',
    descAr: 'قائمة جاهزة لتذاكر الطيران، حجوزات الفنادق، المواقع السياحية، وأرقام الطوارئ.',
    descEn: 'Ready folder for flight tickets, hotel bookings, tourist spots, and emergency contacts.',
    sampleItems: [
      {
        titleAr: 'قائمة المستندات والتذاكر',
        titleEn: 'Tickets & Documents Checklist',
        captionAr: 'أرفق هنا نسخة الجواز، تذاكر الطيران، وتأكيد حجز الفندق للوصول بدون إنترنت.',
        captionEn: 'Attach passport copy, flight tickets, and hotel confirmation for offline access.',
      },
      {
        titleAr: 'أهم المعالم والمطاعم في الوجهة',
        titleEn: 'Top Attractions & Restaurants',
        captionAr: 'احفظ هنا روابط الأماكن التي تود زيارتها واضغط زر الخريطة للوصول المباشر.',
        captionEn: 'Save places to visit here and tap the Map Pin button for direct navigation.',
      },
    ],
  },
  {
    id: 'tpl-study',
    icon: '🎓',
    color: '#8b5cf6',
    nameAr: 'جدول المذاكرة والامتحانات',
    nameEn: 'Study & Exam Planner',
    descAr: 'تنظيم المحاضرات الصوتية، الملخصات، ملفات PDF، وتذكيرات مواعيد الاختبارات.',
    descEn: 'Organize voice lectures, summaries, PDF files, and exam date reminders.',
    sampleItems: [
      {
        titleAr: 'جدول المراجعة الأسبوعي',
        titleEn: 'Weekly Revision Schedule',
        captionAr: 'اضبط زر التذكير (⏰) لتنبيهك بمواعيد المذاكرة وتسليم الأبحاث.',
        captionEn: 'Use the Remind button (⏰) to get alerts for study sessions and deadlines.',
      },
    ],
  },
  {
    id: 'tpl-business',
    icon: '💼',
    color: '#f59e0b',
    nameAr: 'حقيبة الأعمال والمشاريع',
    nameEn: 'Business & Projects Kit',
    descAr: 'حفظ العقود، عروض الأسعار، أرقام الموردين، واجتماعات العمل الصوتية.',
    descEn: 'Keep contracts, quotations, supplier contacts, and recorded business meetings.',
    sampleItems: [
      {
        titleAr: 'قائمة الموردين والعملاء',
        titleEn: 'Suppliers & Clients Directory',
        captionAr: 'احفظ أرقام التواصل ومواقع المكاتب للوصول الفوري بلمسة واحدة.',
        captionEn: 'Save contact numbers and office locations for instant one-tap access.',
      },
    ],
  },
  {
    id: 'tpl-family',
    icon: '🩺',
    color: '#10b981',
    nameAr: 'الملف الصحي للأسرة',
    nameEn: 'Family Health Vault',
    descAr: 'حفظ التقارير الطبية، الوصفات، مواعيد العيادات، وأرقام الصيدليات المناوبة.',
    descEn: 'Store medical reports, prescriptions, clinic appointments, and pharmacy numbers.',
    sampleItems: [
      {
        titleAr: 'مواعيد الفحوصات الدورية',
        titleEn: 'Routine Checkup Appointments',
        captionAr: 'أرفق صور التحاليل والوصفات الطبية واضبط تذكيراً بموعد الزيارة القادمة.',
        captionEn: 'Attach lab results and prescriptions and set a reminder for your next visit.',
      },
    ],
  },
];

export default function TemplatesModal({ onClose, onImported }: Props) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [busyId, setBusyId] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const importTemplate = async (tpl: TemplatePack) => {
    if (busyId) return;
    setBusyId(tpl.id);
    try {
      const catId = `cat-tpl-${Date.now()}`;
      const newCat: Category = {
        id: catId,
        nameEn: tpl.nameEn,
        nameAr: tpl.nameAr,
        icon: tpl.icon,
        color: tpl.color,
        custom: true,
        order: 100 + (Date.now() % 1000),
      };
      await addCustomCategory(newCat);

      for (const s of tpl.sampleItems) {
        const item: SavedItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          categoryId: catId,
          type: 'note',
          title: isAr ? s.titleAr : s.titleEn,
          caption: isAr ? s.captionAr : s.captionEn,
          phones: [],
          pinned: false,
          createdAt: Date.now(),
        };
        await putItem(item);
      }

      setDoneId(tpl.id);
      onImported();
      setTimeout(() => setDoneId(null), 2000);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 animate-fade-in sm:items-center">
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card border border-line p-5 pb-9 animate-slide-up sm:rounded-3xl sm:pb-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-main">
              🎁 {isAr ? 'مكتبة القوالب والمجلدات الجاهزة' : 'Ready Folder Templates'}
            </h2>
            <p className="text-[11px] text-muted">
              {isAr ? 'أضف مجلداً منظماً جاهزاً إلى شاشتك الرئيسية بضغطة واحدة' : 'Add a ready-to-use organized folder in one tap'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-muted">
            ✕
          </button>
        </div>

        <div className="space-y-2.5">
          {TEMPLATES.map((tpl) => {
            const isDone = doneId === tpl.id;
            return (
              <div key={tpl.id} className="rounded-2xl bg-soft border border-line p-3.5 flex items-start gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl"
                  style={{ background: `${tpl.color}22` }}
                >
                  {tpl.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-main">{isAr ? tpl.nameAr : tpl.nameEn}</p>
                  <p className="mt-1 text-[11px] text-muted leading-relaxed">{isAr ? tpl.descAr : tpl.descEn}</p>
                  <button
                    type="button"
                    disabled={busyId === tpl.id}
                    onClick={() => importTemplate(tpl)}
                    className={`mt-2 rounded-xl px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                      isDone ? 'bg-emerald-600 text-white' : 'btn-gold'
                    }`}
                  >
                    {isDone
                      ? isAr
                        ? '✓ تمت الإضافة للشاشة الرئيسية'
                        : '✓ Added to Home'
                      : isAr
                        ? '＋ إضافة هذا القالب'
                        : '＋ Add Template'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
