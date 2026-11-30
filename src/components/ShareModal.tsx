import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
  const { siteContent } = useSiteContent();
  const [copied, setCopied] = useState(false);

  const shareTitle = `${siteContent.businessFullName} — ${siteContent.heroBadgeLocation}`;
  const pkgSummary = siteContent.packages
    .map((p) => `£${p.priceGBP} for ${p.durationMinutes} mins`)
    .join(' or ');
  const shareText = `Check out ${siteContent.businessFullName} in ${siteContent.heroBadgeLocation} (${pkgSummary}, easy in-app checkout)!`;
  const streetShortSummary = siteContent.streets
    .map((s) => s.shortName || s.name)
    .join(', ');

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : 'https://ais-pre-4z4pcgtaukutpnjhjvsotf-702045137325.europe-west1.run.app';

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const helper = document.createElement('textarea');
        helper.value = shareUrl;
        helper.setAttribute('readonly', '');
        helper.className = 'fixed opacity-0 pointer-events-none';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
    } catch {
      // User cancelled native share sheet
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedFullMessage = encodeURIComponent(`${shareText} ${shareUrl}`);
  const encodedSubject = encodeURIComponent(shareTitle);

  const socialChannels = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedFullMessage}`,
      icon: MessageCircle,
      styleClass:
        'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900',
      iconClass: 'text-emerald-600',
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: Share2,
      styleClass: 'bg-blue-50 hover:bg-blue-100 border-blue-300 text-blue-950',
      iconClass: 'text-blue-600',
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: Send,
      styleClass: 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-950',
      iconClass: 'text-sky-600',
    },
    {
      name: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: Share2,
      styleClass:
        'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900',
      iconClass: 'text-slate-700',
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodedSubject}&body=${encodedFullMessage}`,
      icon: Mail,
      styleClass:
        'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950',
      iconClass: 'text-amber-600',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="share-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: SMOOTH_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <motion.div
            key="share-modal-card"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.32, ease: SMOOTH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-2 border-sky-300 rounded-3xl overflow-hidden shadow-[0_12px_0_0_rgba(14,165,233,0.22)]"
          >
            <div className="bg-sky-50 border-b-2 border-sky-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </span>
                <h2
                  id="share-modal-title"
                  className="font-display text-lg font-extrabold text-slate-900"
                >
                  {siteContent.popups.shareModalTitlePrefix} {siteContent.brandName}
                </h2>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Close share dialog"
                className="p-1.5 rounded-xl text-slate-600 hover:bg-sky-200/70 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                {siteContent.popups.shareModalSubtitle}{' '}
                <strong className="text-slate-900">({streetShortSummary})</strong>
              </p>

              {/* Copy Link Box */}
              <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-50 border-2 border-slate-200">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Website link"
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 bg-transparent px-2.5 py-1.5 text-xs font-mono text-slate-700 focus:outline-none"
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCopyLink}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{siteContent.popups.shareCopiedButton}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{siteContent.popups.shareCopyButton}</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* Social App Links */}
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  {siteContent.popups.shareSocialHeading}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {socialChannels.map((channel) => {
                    const Icon = channel.icon;
                    return (
                      <motion.a
                        key={channel.name}
                        href={channel.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-bold transition-colors ${channel.styleClass}`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${channel.iconClass}`} />
                        <span>{channel.name}</span>
                      </motion.a>
                    );
                  })}

                  {supportsNativeShare && (
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleNativeShare}
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-950 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4 shrink-0 text-violet-600" />
                      <span>More Apps</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
