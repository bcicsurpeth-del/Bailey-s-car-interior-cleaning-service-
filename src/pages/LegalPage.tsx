import { motion } from 'motion/react';
import { useSiteContent } from '../context/SiteContentContext';

export function LegalPage() {
  const { siteContent } = useSiteContent();
  const lt = siteContent.legalTerms;

  return (
    <main className="min-h-screen bg-white text-black font-sans px-6 py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-2xl font-bold tracking-tight border-b border-black pb-3">
            {siteContent.pageHeaders.legalTitle}
          </h1>

          <p className="mt-4 text-xs text-gray-500 uppercase tracking-widest">
            {siteContent.pageHeaders.legalLastUpdatedLabel}
          </p>
        </motion.div>

        <section className="space-y-4 text-sm leading-relaxed text-gray-800">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.04 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading1}</h2>
            <p>{lt.generalInfo}</p>
            {siteContent.legalNoticeNote && (
              <p className="mt-2">{siteContent.legalNoticeNote}</p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.08 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading2}</h2>
            <p>{lt.vehicleLimitations}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.12 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading3}</h2>
            <p>{lt.paymentTerms}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.16 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading4}</h2>
            <p>{lt.drivewayLiability}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading5}</h2>
            <p>{lt.cancellationPolicy}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.24 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading6}</h2>
            <p>{lt.weatherPolicy}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: 0.28 }}
          >
            <h2 className="font-bold text-black mt-4 mb-1">{lt.heading7}</h2>
            <p>{lt.governingLaw}</p>
          </motion.div>
        </section>

        <footer className="pt-8 border-t border-gray-300 text-xs text-gray-500">
          <p>© 2026 {siteContent.businessFullName}. {lt.copyrightText}</p>
        </footer>
      </div>
    </main>
  );
}
