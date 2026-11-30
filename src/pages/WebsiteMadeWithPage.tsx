import { ArrowRight, Code2, Database, Globe, Layers, Server, Terminal } from 'lucide-react';
import { PageId } from '../data/baileyData';

interface WebsiteMadeWithPageProps {
  onNavigate: (page: PageId) => void;
}

const BUILD_ITEMS = [
  {
    name: 'React 19 & TypeScript',
    detail:
      'Every page, form, quiz, and 50-tier loyalty check is hand-coded directly in React and TypeScript.',
    icon: Code2,
  },
  {
    name: 'Tailwind CSS, Motion & Vite',
    detail:
      'Custom layouts, Light/Warm/Dark themes, and Reduced Motion support coded from scratch with no drag-and-drop blocks.',
    icon: Layers,
  },
  {
    name: 'Node.js & Express Server',
    detail:
      'Custom server routes verify client email and phone logins, owner access, and booking notifications.',
    icon: Server,
  },
  {
    name: 'Firebase Firestore Database',
    detail:
      'Stores live driveway time slots, bookings, reviews, and editable page text in real time.',
    icon: Database,
  },
  {
    name: 'AI Company Domain Name & URL',
    detail:
      'The live domain name and web URL visitors use to open the site were provided by an AI company.',
    icon: Globe,
  },
] as const;

export function WebsiteMadeWithPage({ onNavigate }: WebsiteMadeWithPageProps) {
  return (
    <div className="min-h-screen py-10 sm:py-14 text-slate-800 dark:text-slate-100">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Main Summary Card */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-7 sm:p-10 shadow-sm space-y-6">
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-400">
              Website Made With · No Website Builder Used
            </p>
            <h1
              className="mt-2 font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
              style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.9rem)', textWrap: 'balance' }}
            >
              Hand-Coding &amp; Frameworks
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[65ch]">
              This website was made using <strong>Hand-Coding &amp; Frameworks</strong>. I did{' '}
              <strong>not</strong> use any website builder tool (no Wix, WordPress, Squarespace, or drag-and-drop template editor). My <strong>domain name and URL came from an AI company</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                How It Was Built
              </p>
              <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                Hand-Coding &amp; Frameworks (0 Website Builders)
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Domain Name &amp; URL
              </p>
              <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                Provided by an AI Company
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('website-code')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Terminal className="w-4 h-4 shrink-0" />
              <span>View Website Code</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Book a Clean</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>

        {/* Simple Breakdown */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-7 sm:p-9 space-y-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              What Was Used
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              A simple look at the frameworks, server, database, and AI company domain &amp; URL behind this site.
            </p>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {BUILD_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name} className="py-4 first:pt-1 last:pb-1 flex items-start gap-4">
                  <span className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
