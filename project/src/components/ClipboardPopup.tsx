import { useI18n } from '@/lib/i18n';

interface Props {
  text: string;
  onSave: () => void;
  onDismiss: () => void;
}

export default function ClipboardPopup({ text, onSave, onDismiss }: Props) {
  const { t } = useI18n();
  const display = text.length > 90 ? text.slice(0, 90) + '…' : text;

  return (
    <div className="min-h-dvh bg-app flex flex-col">
      <div className="flex-1 flex items-end">
        <div className="w-full rounded-t-3xl bg-card border-t-2 border-sky-500/40 p-5 pb-9 pt-6">
          <p className="text-base font-bold text-main">📋 {t('saveCopied')}</p>
          <p dir="auto" className="mt-2.5 truncate rounded-xl bg-soft px-3 py-2.5 text-xs text-muted">
            {display}
          </p>
          <div className="mt-4 flex gap-2.5">
            <button onClick={onDismiss} className="flex-1 rounded-2xl bg-soft2 border border-line py-3.5 text-sm font-semibold text-body">
              {t('saveCopiedNo')}
            </button>
            <button onClick={onSave} className="btn-gold flex-1 rounded-2xl py-3.5 text-sm font-bold">
              ✓ {t('saveCopiedYes')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
