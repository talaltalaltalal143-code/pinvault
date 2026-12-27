import { createContext, useContext } from 'react';

export type Lang = 'en' | 'ar';

type Dict = Record<string, { en: string; ar: string }>;

export const dict: Dict = {
  appName: { en: 'KeepTavo', ar: 'كيب تافو' },
  tagline: { en: 'My smart file & link organizer — offline', ar: 'منظم ملفاتك وروابطك الذكي — بدون إنترنت' },
  // Activation
  activate: { en: 'Activate KeepTavo', ar: 'تنشيط كيب تافو' },
  activateHint: { en: 'Enter your license key to unlock the app on this device.', ar: 'أدخل مفتاح الترخيص لفتح التطبيق على هذا الجهاز.' },
  licenseKey: { en: 'License key', ar: 'مفتاح الترخيص' },
  transferToken: { en: 'Transfer token (from old device)', ar: 'رمز الترحيل (من الجهاز القديم)' },
  activateBtn: { en: 'Activate', ar: 'تنشيط' },
  invalidKey: { en: 'Invalid license key. Please check and try again.', ar: 'مفتاح ترخيص غير صالح. يرجى التحقق والمحاولة.' },
  deviceLocked: { en: 'This license locks to this single device after activation.', ar: 'هذا الترخيص يرتبط بهذا الجهاز فقط بعد التنشيط.' },
  activatedVia: { en: 'Activated via license key', ar: 'تم التنشيط بمفتاح الترخيص' },
  // EULA
  eulaTitle: { en: 'License Agreement — As-Is One-Time Purchase', ar: 'اتفاقية الترخيص — شراء لمرة واحدة كما هي' },
  eulaBody: {
    en: 'By activating KeepTavo you agree to the following terms:\n\n1. KeepTavo is an independent app, and is not affiliated with, endorsed by, or connected to Google, Meta, TikTok, Snapchat, WhatsApp, or any other platform.\n\n2. The app is sold as a one-time purchase, and is provided "as is" without any warranty, updates, support, or ongoing service.\n\n3. All data is stored locally on your device only, and you are solely responsible for maintaining backups of your data.\n\n4. Copying, redistributing, or reverse-engineering the app is strictly prohibited.\n\n5. The license is locked to one device. Use the Transfer License feature in Settings before switching devices.',
    ar: 'بتنشيطك تطبيق كيب تافو فإنك توافق على الشروط التالية:\n\n1. كيب تافو تطبيق مستقل، ولا يرتبط بموافقة أو اتصال من Google أو Meta أو TikTok أو Snapchat أو WhatsApp أو أي منصة أخرى.\n\n2. يُباع التطبيق كشراء لمرة واحدة، ويُقدَّم "كما هو" دون أي ضمان أو تحديثات أو دعم أو خدمة مستمرة.\n\n3. جميع البيانات تُخزَّن محليًا على جهازك فقط، وأنت المسؤول الوحيد عن الاحتفاظ بنسخ احتياطية من بياناتك.\n\n4. يُمنع منعًا باتًا نسخ التطبيق أو إعادة توزيعه أو هندسته عكسيًا.\n\n5. الترخيص مرتبط بجهاز واحد. استخدم ميزة ترحيل الترخيص في الإعدادات قبل تغيير الجهاز.',
  },
  eulaAccept: { en: 'I understand & accept', ar: 'فهمت وأوافق' },
  // Home
  searchPlaceholder: { en: 'Search your files & links…', ar: 'ابحث في ملفاتك وروابطك…' },
  voiceSearch: { en: 'Voice search', ar: 'البحث الصوتي' },
  listening: { en: 'Listening…', ar: 'جارٍ الاستماع…' },
  allItems: { en: 'All', ar: 'الكل' },
  addCustom: { en: 'Add Category', ar: 'إضافة فئة' },
  sharePack: { en: 'Share Folder Pack', ar: 'مشاركة المجلد' },
  newItem: { en: 'Add', ar: 'إضافة' },
  takeMeThere: { en: 'Take Me There', ar: 'اذهب إلى الموقع' },
  whatsapp: { en: 'WhatsApp', ar: 'واتساب' },
  openLink: { en: 'Open Link', ar: 'فتح الرابط' },
  viewFile: { en: 'View File', ar: 'عرض الملف' },
  playVoice: { en: 'Play Voice Note', ar: 'تشغيل التسجيل الصوتي' },
  searchGoogle: { en: 'Search on Google', ar: 'ابحث في جوجل' },
  delete: { en: 'Delete', ar: 'حذف' },
  emptyVault: { en: 'Your vault is empty. Tap + to save your first file, link or voice note.', ar: 'خزنتك فارغة. اضغط + لحفظ أول ملف أو رابط أو تسجيل صوتي.' },
  noResults: { en: 'Nothing found.', ar: 'لا توجد نتائج.' },
  saveFailed: { en: 'Could not save. Please try again.', ar: 'تعذر الحفظ. يرجى المحاولة مرة أخرى.' },
  speakerGuide: { en: 'Read guide', ar: 'اقرأ الدليل' },
  speakerGuideText: {
    en: 'Welcome to KeepTavo. Tap the plus button to save files, links, or voice recordings. Tap a category to open it. Use the search bar on top to find anything, or tap the microphone to search by voice.',
    ar: 'مرحبًا بك في كيب تافو. اضغط زر الزائد لحفظ الملفات أو الروابط أو تسجيل المحاضرات الصوتية. اضغط على أي فئة لفتحها. استخدم شريط البحث بالأعلى للعثور على أي شيء، أو اضغط على الميكروفون للبحث بالصوت.',
  },
  // Add modal
  addTitle: { en: 'Save to My Files', ar: 'حفظ إلى ملفاتي' },
  pasteLink: { en: 'Paste Link', ar: 'لصق الرابط' },
  linkPlaceholder: { en: 'Link or text (phone, map, caption…)', ar: 'رابط أو نص (هاتف، خريطة، وصف…)' },
  titleField: { en: 'Name', ar: 'الاسم' },
  category: { en: 'Category', ar: 'الفئة' },
  attachFile: { en: 'Photo / PDF / Doc (max 256MB)', ar: 'صورة / PDF / بحث (بحد أقصى 256MB)' },
  recordVoice: { en: 'Record Voice / Lecture (up to 2h)', ar: 'تسجيل صوتي / محاضرة (حتى ساعتين)' },
  stopRecording: { en: 'Stop Recording', ar: 'إيقاف التسجيل' },
  voiceRecorded: { en: 'Audio recorded (up to 2h)', ar: 'تم حفظ التسجيل الصوتي (حتى ساعتين)' },
  save: { en: 'Save', ar: 'حفظ' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },
  fileTooLarge: { en: 'This file is larger than 256MB. Please save its cloud link instead — paste the share link here.', ar: 'هذا الملف أكبر من 256 ميجابايت. يرجى حفظ رابطه السحابي بدلًا من ذلك — الصق رابط المشاركة هنا.' },
  saved: { en: 'Saved', ar: 'تم الحفظ' },
  detected: { en: 'Detected automatically', ar: 'تم التعرف عليه تلقائيًا' },
  phoneDetected: { en: 'Phone number', ar: 'رقم الهاتف' },
  mapDetected: { en: 'Location link', ar: 'رابط الموقع' },
  // Clipboard
  saveCopied: { en: 'Save Copied Link?', ar: 'حفظ الرابط المنسوخ؟' },
  saveCopiedYes: { en: 'Yes, Save it', ar: 'نعم، احفظه' },
  saveCopiedNo: { en: 'Not now', ar: 'ليس الآن' },
  // Install
  installApp: { en: 'Install KeepTavo on your phone', ar: 'ثبّت كيب تافو على هاتفك' },
  iosStep1: { en: 'Tap the Share button at the bottom of Safari', ar: 'اضغط زر المشاركة أسفل Safari' },
  iosStep2: { en: 'Choose "Add to Home Screen"', ar: 'اختر "إضافة إلى الشاشة الرئيسية"' },
  androidInstall: { en: 'Install app', ar: 'تثبيت التطبيق' },
  dismiss: { en: 'Dismiss', ar: 'إخفاء' },
  // Settings
  settings: { en: 'Settings', ar: 'الإعدادات' },
  language: { en: 'Language', ar: 'اللغة' },
  storageUsed: { en: 'Storage used', ar: 'المساحة المستخدمة' },
  storageWarn: { en: 'Your device is almost full. Delete large items to keep the app fast.', ar: 'ذاكرة جهازك ممتلئة تقريبًا. احذف العناصر الكبيرة للحفاظ على سرعة التطبيق.' },
  refreshRepair: { en: 'Refresh & Repair App Cache', ar: 'تحديث وإصلاح ذاكرة التطبيق' },
  repairDone: { en: 'App cache repaired. Your data is safe.', ar: 'تم إصلاح ذاكرة التطبيق. بياناتك آمنة.' },
  saveBackup: { en: 'Save Full Backup', ar: 'حفظ نسخة احتياطية كاملة' },
  restoreBackup: { en: 'Restore Backup', ar: 'استعادة نسخة احتياطية' },
  backupDone: { en: 'Backup saved', ar: 'تم حفظ النسخة الاحتياطية' },
  restoreDone: { en: 'Backup restored', ar: 'تمت الاستعادة' },
  restoreFailed: { en: 'This file is not a valid KeepTavo backup.', ar: 'هذا الملف ليس نسخة احتياطية صالحة من كيب تافو.' },
  compatCheck: { en: 'Device Compatibility Check', ar: 'فحص توافق الجهاز' },
  transferLicense: { en: 'Transfer License to New Device', ar: 'ترحيل الترخيص إلى جهاز جديد' },
  transferExplain: {
    en: 'This deactivates KeepTavo on this device and shows a one-time transfer token. Enter it as the license key on your new device.',
    ar: 'هذا يوقف تشغيل كيب تافو على هذا الجهاز ويعرض رمز ترحيل لمرة واحدة. أدخله كمفتاح ترخيص على جهازك الجديد.',
  },
  transferNow: { en: 'Transfer Now', ar: 'الترحيل الآن' },
  yourToken: { en: 'Your one-time transfer token', ar: 'رمز الترحيل لمرة واحدة' },
  copyToken: { en: 'Copy token', ar: 'نسخ الرمز' },
  copied: { en: 'Copied', ar: 'تم النسخ' },
  deactivated: { en: 'App deactivated on this device.', ar: 'تم إيقاف التطبيق على هذا الجهاز.' },
  licenseLockedNotice: {
    en: 'License locked to this device only',
    ar: 'الترخيص مرتبط بهذا الجهاز فقط',
  },
  back: { en: 'Back', ar: 'رجوع' },
  support: { en: 'Supported', ar: 'مدعوم' },
  notSupported: { en: 'Not available', ar: 'غير متاح' },
  quotaExceeded: {
    en: 'Your phone memory is full. KeepTavo could not save this item. Free up storage on your device and try again.',
    ar: 'ذاكرة هاتفك ممتلئة. لم يتمكن كيب تافو من حفظ هذا العنصر. حرر مساحة على جهازك وحاول مرة أخرى.',
  },
  confirmDelete: { en: 'Delete this item permanently?', ar: 'حذف هذا العنصر نهائيًا؟' },
  items: { en: 'items', ar: 'عنصر' },
  micDenied: { en: 'Microphone not available. Check app permissions.', ar: 'الميكروفون غير متاح. تحقق من أذونات التطبيق.' },
  optional: { en: 'optional', ar: 'اختياري' },
  newCategoryName: { en: 'Category name (Arabic or English)', ar: 'اسم الفئة (عربي أو إنجليزي)' },
  categoryIcon: { en: 'Pick an icon', ar: 'اختر رمزًا' },
  create: { en: 'Create', ar: 'إنشاء' },
};

export function tr(lang: Lang, key: string): string {
  const entry = dict[key];
  return entry ? entry[lang] : key;
}

export interface I18n {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  t: (key: string) => string;
}

export const I18nContext = createContext<I18n>({
  lang: 'en',
  dir: 'ltr',
  t: (k) => tr('en', k),
});

export const useI18n = () => useContext(I18nContext);
