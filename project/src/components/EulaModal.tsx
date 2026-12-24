import { useI18n } from '@/lib/i18n';

export default function EulaModal({ onAccept }: { onAccept: () => void }) {
  const { t } = useI18n();
  return (
    <div className="min-h-dvh bg-app flex flex-col">
      <div className="p-5 pb-0">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="text-2xl">📜</span>
          <h2 className="text-base font-bold text-main leading-snug flex-1">{t('eulaTitle')}</h2>
        </div>
        <div className="max-h-[55vh] overflow-y-auto rounded-2xl bg-soft p-4 text-[13px] text-body leading-relaxed whitespace-pre-line">
          {t('eulaBody')}
        </div>
        <button onClick={onAccept} className="btn-gold my-5 w-full rounded-2xl py-3.5 text-sm font-bold">
          ✓ {t('eulaAccept')}
        </button>
      </div>
    </div>
  );
}
