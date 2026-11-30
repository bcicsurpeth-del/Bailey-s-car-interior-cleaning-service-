import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle } from 'lucide-react';

interface NotifyOwnerActionsProps {
  title: string;
  subtitle: string;
  emailHref?: string;
  telegramUrl?: string;
  telegramHandle?: string;
  messageText: string;
  variant?: 'card' | 'inline';
}

export function NotifyOwnerActions({
  title,
  subtitle,
  emailHref,
  telegramUrl,
  telegramHandle,
  messageText,
  variant = 'card',
}: NotifyOwnerActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = messageText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Ignore clipboard failure
      }
    }
  };

  if (variant === 'inline') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {emailHref && (
          <a
            href={emailHref}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>Email Bailey</span>
          </a>
        )}
        {telegramUrl && (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Telegram {telegramHandle || 'Bailey'}</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>Copy Message</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-3">
      <div className="text-xs sm:text-sm text-emerald-950">
        <p className="font-bold flex items-center gap-1.5">
          <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{title}</span>
        </p>
        <p className="text-emerald-800 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {emailHref && (
          <a
            href={emailHref}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-xs"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Email Bailey</span>
          </a>
        )}
        {telegramUrl && (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-xs"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Message on Telegram ({telegramHandle || 'Bailey'})</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-100/60 border-2 border-emerald-300 text-emerald-950 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Copied Message! ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" />
              <span>Copy Message</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
