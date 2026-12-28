import { useI18n, tr } from '@/lib/i18n';

interface ReadyPack {
  catName: string;
  fileName: string;
  count: number;
  shareFile: File;
  downloadUrl: string;
}

interface Props {
  readyPack: ReadyPack | null;
  onSystemShare: () => void;
  onCloseReadyPack: () => void;
  toast: string;
  quotaError: boolean;
  onCloseQuota: () => void;
}

export default function AppOverlays({
  readyPack,
  onSystemShare,
  onCloseReadyPack,
  toast,
  quotaError,
  onCloseQuota,
}: Props) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';

  return (
    <>
      {readyPack && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-5">
          <div className="w-full max-w-sm rounded-3xl bg-card border border-line p-6 text-center shadow-2xl animate-slide-up">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-3xl">📦</div>
            <h3 className="mt-3 text-base font-bold text-main">
              {isAr ? `قسم "${readyPack.catName}" جاهز` : `"${readyPack.catName}" is Ready`}
            </h3>
            <p className="mt-1 text-xs text-muted">
              {isAr
                ? `يحتوي على (${readyPack.count}) عنصر شامل الروابط والصور والملفات`
                : `Contains (${readyPack.count}) items including links & media`}
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={onSystemShare}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow-md"
              >
                <span>📤</span>
                <span>
                  {isAr ? 'مشاركة عبر تطبيقات الجهاز وبرامج التواصل' : 'Share via Any App / Messaging'}
                </span>
              </button>

              <a
                href={readyPack.downloadUrl}
                download={readyPack.fileName}
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
              >
                <span>💾</span>
                <span>{isAr ? 'حفظ الملف على جهازي فقط' : 'Save File to Device Only'}</span>
              </a>

              <p className="text-[11px] text-faint leading-relaxed pt-1">
                {isAr
                  ? '💡 لفتح الملف عند المستلم: يفتح KeepTavo ويضغط مربع (📥 استلام قسم)'
                  : '💡 Receiver opens KeepTavo and taps (📥 Receive Folder)'}
              </p>

              <button
                onClick={onCloseReadyPack}
                className="w-full rounded-2xl bg-soft2 border border-line py-2.5 text-xs font-bold text-body"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed inset-x-0 top-20 z-50 flex justify-center px-6">
          <div className="rounded-2xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-xl animate-slide-up">
            {toast}
          </div>
        </div>
      )}

      {quotaError && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-app px-6">
          <div className="max-w-sm rounded-3xl bg-card border border-red-500/30 p-6 text-center shadow-xl">
            <span className="text-4xl">📵</span>
            <p className="mt-3 text-sm text-body leading-relaxed">{tr(lang, 'quotaExceeded')}</p>
            <button onClick={onCloseQuota} className="btn-gold mt-5 w-full rounded-2xl py-3 text-sm font-bold">
              {tr(lang, 'back')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
