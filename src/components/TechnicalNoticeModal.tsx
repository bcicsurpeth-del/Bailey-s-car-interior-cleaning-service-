import { useEffect } from 'react';
import { AlertTriangle, Mail, Wrench, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface TechnicalNoticeModalProps {
  isOpen: boolean;
  onDismiss: () => void;
  isPreview?: boolean;
  overrideNotice?: {
    badge: string;
    title: string;
    body: string;
    button: string;
  };
}

export function TechnicalNoticeModal({
  isOpen,
  onDismiss,
  isPreview = false,
  overrideNotice,
}: TechnicalNoticeModalProps) {
  const { siteContent } = useSiteContent();
  const p = siteContent.popups;
  const badgeText = overrideNotice ? overrideNotice.badge : p.techNoticeBadge;
  const titleText = overrideNotice ? overrideNotice.title : p.techNoticeTitle;
  const bodyText = overrideNotice ? overrideNotice.body : p.techNoticeBody;
  const buttonText = overrideNotice ? overrideNotice.button : p.techNoticeButton;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onDismiss]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tech-notice-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-slate-950/65 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-white border-2 border-amber-400 shadow-[0_14px_40px_rgba(15,23,42,0.35)] overflow-hidden">
        <div
          aria-hidden="true"
          className="h-2 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
        />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notice"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-900 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7 space-y-4">
          <div className="flex items-start gap-3.5 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Wrench className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold uppercase tracking-wide">
                  <AlertTriangle className="w-3 h-3 text-amber-700" />
                  <span>{badgeText}</span>
                </span>
                {isPreview && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-100 border border-blue-300 text-blue-900 text-[10px] font-extrabold uppercase tracking-wide">
                    Owner Preview
                  </span>
                )}
              </div>
              <h2
                id="tech-notice-title"
                className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight"
              >
                {titleText}
              </h2>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {bodyText}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 px-1">
            <Mail className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span>
              Need help booking while we fix things? Email{' '}
              <span className="font-bold text-slate-800">{siteContent.contact.email}</span>{' '}
              or message{' '}
              <span className="font-bold text-slate-800">{siteContent.contact.telegramHandle}</span>.
            </span>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-display text-base font-extrabold shadow-[0_4px_0_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
