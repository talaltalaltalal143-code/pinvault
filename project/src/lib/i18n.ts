import { createContext, useContext } from 'react';

export type Lang = 'en' | 'ar';

type Dict = Record<string, { en: string; ar: string }>;

export const dict: Dict = {
  appName: { en: 'KeepTavo', ar: 'KeepTavo' },
  tagline: {
    en: 'Smart File & Link Organizer — Offline — No Subscriptions',
    ar: 'منظم ملفاتك وروابطك الذكي — بدون إنترنت — بدون اشتراكات',
  },
  // Activation
  activate: { en: 'Activate KeepTavo', ar: 'تنشيط KeepTavo' },
  activateHint: {
    en: 'Enter your license key to unlock the app on this single device.',
    ar: 'أدخل مفتاح الترخيص لفتح التطبيق على هذا الجهاز الواحد فقط.',
  },
  licenseKey: { en: 'License key', ar: 'مفتاح الترخيص' },
  transferToken: { en: 'Transfer token (from old device)', ar: 'رمز الترحيل (من الجهاز القديم)' },
  activateBtn: { en: 'Activate', ar: 'تنشيط' },
  invalidKey: { en: 'Invalid license key. Please check and try again.', ar: 'مفتاح ترخيص غير صالح. يرجى التحقق والمحاولة.' },
  deviceLocked: {
    en: 'Single-device license: installs on one device only (phone, PC, laptop, or iPad).',
    ar: 'ترخيص لجهاز واحد فقط: يُثبَّت على جهاز واحد (هاتف، كمبيوتر، لابتوب، أو iPad).',
  },
  activatedVia: { en: 'Activated via license key', ar: 'تم التنشيط بمفتاح الترخيص' },
  // Home
  searchPlaceholder: { en: 'Search your files & links…', ar: 'ابحث في ملفاتك وروابطك…' },
  voiceSearch: { en: 'Voice search', ar: 'البحث الصوتي' },
  listening: { en: 'Listening…', ar: 'جارٍ الاستماع…' },
  allItems: { en: 'All', ar: 'الكل' },
  addCustom: { en: 'Add Folder', ar: 'إضافة قسم' },
  sharePack: { en: 'Share Folder Pack', ar: 'مشاركة المجلد' },
  newItem: { en: 'Add', ar: 'إضافة' },
  takeMeThere: { en: 'Map Pin', ar: 'موقع الخريطة' },
  whatsapp: { en: 'WhatsApp', ar: 'واتساب' },
  openLink: { en: 'Open', ar: 'فتح' },
  viewFile: { en: 'View', ar: 'عرض' },
  playVoice: { en: 'Play', ar: 'تشغيل' },
  searchGoogle: { en: 'Google', ar: 'جوجل' },
  delete: { en: 'Delete', ar: 'حذف' },
  emptyVault: { en: 'Your folder is empty. Tap + to save your first file, link or voice note.', ar: 'هذا القسم فارغ. اضغط + لحفظ أول ملف أو رابط أو تسجيل صوتي.' },
  noResults: { en: 'Nothing found.', ar: 'لا توجد نتائج.' },
  saveFailed: { en: 'Could not save. Please try again.', ar: 'تعذر الحفظ. يرجى المحاولة مرة أخرى.' },
  speakerGuide: { en: 'User Guide', ar: 'دليل المستخدم' },
  // Add modal
  addTitle: { en: 'Save to My Files', ar: 'حفظ إلى ملفاتي' },
  pasteLink: { en: 'Paste Link', ar: 'لصق الرابط' },
  linkPlaceholder: { en: 'Link or text (place name, phone, map, caption…)', ar: 'رابط أو نص (اسم المطعم/المكان، هاتف، خريطة، وصف…)' },
  titleField: { en: 'Name / Place Title', ar: 'الاسم / عنوان المكان' },
  category: { en: 'Folder', ar: 'القسم' },
  attachFile: {
    en: 'Attach File: Photo / PDF / Office / Video (up to 256MB per file)',
    ar: 'إرفاق ملف: صورة / PDF / أوفيس / فيديو (حتى 256MB للملف الواحد)',
  },
  recordVoice: { en: 'Record Voice / Lecture (up to 2h)', ar: 'تسجيل صوتي / محاضرة (حتى ساعتين)' },
  stopRecording: { en: 'Stop Recording', ar: 'إيقاف التسجيل' },
  voiceRecorded: { en: 'Audio recorded (up to 2h)', ar: 'تم حفظ التسجيل الصوتي (حتى ساعتين)' },
  save: { en: 'Save', ar: 'حفظ' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },
  fileTooLarge: {
    en: 'This single file exceeds 256MB. Please save its cloud link instead — paste the share link here.',
    ar: 'حجم هذا الملف الواحد يتجاوز 256 ميجابايت. لحفظ مساحة جهازك وسرعة التطبيق، ارفعه سحابياً والصق رابط المشاركة هنا.',
  },
  saved: { en: 'Saved', ar: 'تم الحفظ' },
  detected: { en: 'Detected automatically', ar: 'تم التعرف عليه تلقائيًا' },
  phoneDetected: { en: 'Phone number', ar: 'رقم الهاتف' },
  mapDetected: { en: 'Location link', ar: 'رابط الموقع' },
  // Clipboard
  saveCopied: { en: 'Save Copied Link?', ar: 'حفظ الرابط المنسوخ؟' },
  saveCopiedYes: { en: 'Yes, Save it', ar: 'نعم، احفظه' },
  saveCopiedNo: { en: 'Not now', ar: 'ليس الآن' },
  // Install
  installApp: { en: 'Install KeepTavo on this device', ar: 'ثبّت KeepTavo على هذا الجهاز' },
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
  restoreFailed: { en: 'This file is not a valid KeepTavo backup.', ar: 'هذا الملف ليس نسخة احتياطية صالحة من KeepTavo.' },
  compatCheck: { en: 'Device Compatibility Check', ar: 'فحص توافق الجهاز' },
  transferLicense: { en: 'Transfer License to New Device', ar: 'ترحيل الترخيص إلى جهاز جديد' },
  transferExplain: {
    en: 'This deactivates KeepTavo on this device and shows a one-time transfer token. Enter it as the license key on your new device.',
    ar: 'هذا يوقف تشغيل KeepTavo على هذا الجهاز ويعرض رمز ترحيل لمرة واحدة. أدخله كمفتاح ترخيص على جهازك الجديد.',
  },
  transferNow: { en: 'Transfer Now', ar: 'الترحيل الآن' },
  yourToken: { en: 'Your one-time transfer token', ar: 'رمز الترحيل لمرة واحدة' },
  copyToken: { en: 'Copy token', ar: 'نسخ الرمز' },
  copied: { en: 'Copied', ar: 'تم النسخ' },
  deactivated: { en: 'App deactivated on this device.', ar: 'تم إيقاف التطبيق على هذا الجهاز.' },
  licenseLockedNotice: {
    en: 'License locked to this single device only',
    ar: 'الترخيص مرتبط بهذا الجهاز الواحد فقط',
  },
  back: { en: 'Back', ar: 'رجوع' },
  support: { en: 'Supported', ar: 'مدعوم' },
  notSupported: { en: 'Not available', ar: 'غير متاح' },
  quotaExceeded: {
    en: 'Your device memory is full. KeepTavo could not save this item. Free up storage on your device and try again.',
    ar: 'ذاكرة جهازك ممتلئة. لم يتمكن KeepTavo من حفظ هذا العنصر. حرر مساحة على جهازك وحاول مرة أخرى.',
  },
  confirmDelete: { en: 'Delete this item permanently?', ar: 'حذف هذا العنصر نهائيًا؟' },
  items: { en: 'items', ar: 'عنصر' },
  micDenied: { en: 'Microphone not available. Check app permissions.', ar: 'الميكروفون غير متاح. تحقق من أذونات التطبيق.' },
  optional: { en: 'optional', ar: 'اختياري' },
  newCategoryName: { en: 'Folder name (Arabic or English)', ar: 'اسم القسم (عربي أو إنجليزي)' },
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
