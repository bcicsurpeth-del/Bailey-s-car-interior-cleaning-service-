import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';

interface SelfAssessmentQuizPageProps {
  onNavigate: (page: PageId) => void;
}

type QuestionId = string;

interface QuizOption {
  value: string;
  label: string;
  hint: string;
  points: number;
}

interface QuizQuestion {
  id: QuestionId;
  stepTitle: string;
  prompt: string;
  helper: string;
  options: QuizOption[];
}

const DEFAULT_ANALYZE_WAIT_MS = 4500;

const ANALYZING_MESSAGES = [
  'Checking your vehicle seat limit (max 5 seats)...',
  'Measuring stain, crumb & pet hair level...',
  'Scoring boot mess, sticky spills & cabin build-up...',
  'Checking street coverage & driveway readiness...',
  'Matching you with Bailey’s best cleaning package...',
];

export function SelfAssessmentQuizPage({ onNavigate }: SelfAssessmentQuizPageProps) {
  const { siteContent } = useSiteContent();
  const basicPkg = siteContent.packages[0];
  const deepPkg = siteContent.packages[1] ?? siteContent.packages[0];
  const analyzeWaitMs = siteContent.quizConfig.analyzeWaitMs || DEFAULT_ANALYZE_WAIT_MS;
  const streetNames = useMemo(
    () => siteContent.streets.map((s) => s.name).join(', '),
    [siteContent.streets],
  );

  const analyzingMessages = useMemo(
    () =>
      siteContent.quizConfig.analyzingMessages.length > 0
        ? siteContent.quizConfig.analyzingMessages
        : ANALYZING_MESSAGES,
    [siteContent.quizConfig.analyzingMessages],
  );

  const fallbackQuestions: QuizQuestion[] = useMemo(
    () => [
      {
        id: 'vehicle',
        stepTitle: 'Vehicle Size',
        prompt: 'How many seats does your car have?',
        helper: 'Bailey walks with his hoover and trolley, so he sets a strict seat limit for every booking.',
        options: [
          {
            value: 'up-to-5',
            label: '2 to 5 seats (Standard car or 5-seat SUV)',
            hint: 'Hatchback, saloon, estate, city car, or 5-seater crossover/SUV.',
            points: 0,
          },
          {
            value: 'over-5',
            label: '6, 7, 8 or 9 seats (MPV or 7-seater SUV)',
            hint: 'Larger family carriers with a third row of seats.',
            points: 0,
          },
          {
            value: 'van',
            label: 'Commercial van or work vehicle',
            hint: 'Work vans, pickup trucks, or trade vehicles.',
            points: 0,
          },
        ],
      },
      {
        id: 'seatsMats',
        stepTitle: 'Seats & Floor Mats',
        prompt: 'What condition are your seats and floor mats in right now?',
        helper: 'This helps decide whether you need Bailey’s electric stain extraction cleaner.',
        options: [
          {
            value: 'light',
            label: 'Pretty clean — just light dust or dry crumbs',
            hint: 'No muddy patches, drink marks, or stubborn stains.',
            points: 0,
          },
          {
            value: 'moderate',
            label: 'Some muddy footprints, drink marks, or scuffs',
            hint: 'A few visible marks on seats or mats that need extra attention.',
            points: 2,
          },
          {
            value: 'heavy',
            label: 'Heavy stains, sticky spills, or trapped pet hair',
            hint: 'Needs deep extraction with the electric seat & mat cleaner.',
            points: 4,
          },
        ],
      },
      {
        id: 'dustGaps',
        stepTitle: 'Dashboard, Vents & Gaps',
        prompt: 'How dusty are your dashboard, screen, air vents, and tight gaps?',
        helper: 'The 180-minute clean includes soft-brush vacuuming into vents, rails, and tight pockets.',
        options: [
          {
            value: 'minimal',
            label: 'Only light fingerprints and surface dust',
            hint: 'A quick microfibre wipe and normal vacuum will sort it.',
            points: 0,
          },
          {
            value: 'dusty',
            label: 'Noticeable dust in air vents & smudges on the screen',
            hint: 'Could benefit from careful slat-by-slat vent and screen cleaning.',
            points: 1,
          },
          {
            value: 'caked',
            label: 'Lots of crumbs stuck in tight crevices, cupholders & seat rails',
            hint: 'Needs Bailey’s soft brush vacuum attachment and an extra hour.',
            points: 3,
          },
        ],
      },
      {
        id: 'passengers',
        stepTitle: 'Daily Driving',
        prompt: 'Who usually rides inside your car each week?',
        helper: 'Kids, pets, and snacks quickly hide crumbs underneath mats and seat seams.',
        options: [
          {
            value: 'calm',
            label: 'Mostly calm commutes with no mess',
            hint: 'Rarely eat or carry muddy boots inside.',
            points: 0,
          },
          {
            value: 'busy',
            label: 'School runs, takeaway coffees, or weekend trips',
            hint: 'Regular everyday crumbs and footwell grit.',
            points: 2,
          },
          {
            value: 'messy',
            label: 'Young kids, muddy dogs, or messy passengers!',
            hint: 'Guaranteed hidden crumbs, hair, and marks to lift out.',
            points: 3,
          },
        ],
      },
      {
        id: 'bootLuggage',
        stepTitle: 'Boot & Back Area',
        prompt: 'How messy is your car boot or rear luggage space?',
        helper: 'Prams, shopping bags, muddy wellies, and sports gear quickly trap grit in boot carpets.',
        options: [
          {
            value: 'clean-boot',
            label: 'Empty & tidy — just light dust',
            hint: 'Nothing damp or muddy sitting in the boot.',
            points: 0,
          },
          {
            value: 'bits-crumbs',
            label: 'Some shopping crumbs, dry leaves, or gravel',
            hint: 'Needs a slow hoover across the boot carpet and corners.',
            points: 1,
          },
          {
            value: 'mud-hair',
            label: 'Muddy gear, pet hair, or damp marks in the boot',
            hint: 'Benefits from deep brush vacuuming and extra stain care.',
            points: 3,
          },
        ],
      },
      {
        id: 'drinksSpills',
        stepTitle: 'Cupholders & Spills',
        prompt: 'Are there any sticky cupholders, spilt drinks, or dried food marks?',
        helper: 'Sticky rings and dried drink splashes take extra time with cloths and targeted cleaner.',
        options: [
          {
            value: 'none',
            label: 'No sticky spills — just normal dry dust',
            hint: 'A quick Purdy & Figg cloth wipe will freshen it right up.',
            points: 0,
          },
          {
            value: 'a-few',
            label: 'A couple of sticky cupholders or door pocket marks',
            hint: 'Door bins and centre console need extra wiping.',
            points: 1,
          },
          {
            value: 'lots',
            label: 'Dried juice, coffee splashes, or sticky seat fabric',
            hint: 'Needs deep soaking and electric extraction on affected fabric.',
            points: 3,
          },
        ],
      },
      {
        id: 'petsHair',
        stepTitle: 'Pets & Fur',
        prompt: 'Do dogs or furry pets ever travel inside your car?',
        helper: 'Pet hair weaves deep into seat fabric and floor carpets and needs extra vacuum passes.',
        options: [
          {
            value: 'no-pets',
            label: 'No pets travel in this car',
            hint: 'Zero pet hair or paw prints to lift.',
            points: 0,
          },
          {
            value: 'occasional',
            label: 'Occasionally — a small dog or blanket-covered seat',
            hint: 'Some loose hairs around footwells and seat edges.',
            points: 2,
          },
          {
            value: 'regular-pets',
            label: 'Yes regularly — noticeable dog hair & muddy paw marks',
            hint: 'Definitely needs the 180-minute clean with extra brush vacuuming.',
            points: 3,
          },
        ],
      },
      {
        id: 'screensButtons',
        stepTitle: 'Screens & Glass',
        prompt: 'How do your touchscreen, steering wheel, and interior glass look?',
        helper: 'Bailey uses separate lint-free cloths and safe indirect sprays around buttons and displays.',
        options: [
          {
            value: 'light-marks',
            label: 'Just a few light smudges',
            hint: 'A quick careful wipe with microfibre glass cloth will sort it.',
            points: 0,
          },
          {
            value: 'greasy',
            label: 'Fingerprints on the screen & dusty steering buttons',
            hint: 'Needs careful multi-cloth detailing around switches and dials.',
            points: 1,
          },
          {
            value: 'hazy',
            label: 'Sticky marks, film, or hazy inside windscreen',
            hint: 'Needs full interior glass polish and careful Purdy & Figg wipe-down.',
            points: 2,
          },
        ],
      },
      {
        id: 'lastClean',
        stepTitle: 'Time Since Clean',
        prompt: 'Roughly how long has it been since your car’s last proper interior clean?',
        helper: 'Cars that haven’t been hoovered for months hide build-up down seat rails and under mats.',
        options: [
          {
            value: 'recent',
            label: 'Less than a month ago — just a quick tidy-up',
            hint: 'Maintenance clean to keep everything fresh.',
            points: 0,
          },
          {
            value: 'few-months',
            label: '1 to 4 months ago — due a proper refresh',
            hint: 'Standard everyday build-up in footwells and seats.',
            points: 1,
          },
          {
            value: 'long-time',
            label: '5+ months ago (or can’t remember!)',
            hint: 'Give Bailey the full 3 hours to restore every corner.',
            points: 3,
          },
        ],
      },
      {
        id: 'odometer',
        stepTitle: 'Mileage & Usage',
        prompt: 'Roughly how many miles does your car cover each month?',
        helper: 'High mileage cars collect road dust and footwell wear much faster.',
        options: [
          {
            value: 'low-miles',
            label: 'Under 300 miles — light local journeys',
            hint: 'Minimal wear and tear.',
            points: 0,
          },
          {
            value: 'med-miles',
            label: '300 to 1,000 miles — standard commuting',
            hint: 'Regular weekday driving.',
            points: 1,
          },
          {
            value: 'high-miles',
            label: '1,000+ miles — heavy motorway & daily travel',
            hint: 'Extra dust and grit in footwells.',
            points: 2,
          },
        ],
      },
      {
        id: 'sunroof',
        stepTitle: 'Glass Roof & Sunroof',
        prompt: 'Does your car feature a glass panoramic roof or sunroof?',
        helper: 'Glass roofs easily show fingerprints, bug splats, and pollen smudges from above.',
        options: [
          {
            value: 'no-glass',
            label: 'No glass roof — solid metal roof',
            hint: 'Standard ceiling lining.',
            points: 0,
          },
          {
            value: 'pano-clean',
            label: 'Glass roof — kept clean & smudge-free',
            hint: 'Only occasional light dust.',
            points: 0,
          },
          {
            value: 'pano-smudges',
            label: 'Glass roof — fingerprints, bird marks, or pollen haze',
            hint: 'Needs a careful interior glass polish.',
            points: 2,
          },
        ],
      },
      {
        id: 'childSeats',
        stepTitle: 'Child Seats & Isofix',
        prompt: 'Do you have child safety seats or Isofix bases installed?',
        helper: 'Child seats trap heaps of biscuit crumbs, toy bits, and juice drops underneath.',
        options: [
          {
            value: 'no-kids',
            label: 'No child seats fitted',
            hint: 'Rear seats are fully clear.',
            points: 0,
          },
          {
            value: 'one-seat',
            label: 'One child seat or booster seat',
            hint: 'Some crumbs trapped underneath.',
            points: 1,
          },
          {
            value: 'multiple-seats',
            label: 'Two or more child seats / baby seats',
            hint: 'Guaranteed hidden snack crumbs & sticky spots.',
            points: 3,
          },
        ],
      },
      {
        id: 'scuffs',
        stepTitle: 'Door Sills & Plastics',
        prompt: 'Are there scuff marks on your door sills or lower plastic panels?',
        helper: 'Shoes and boots frequently leave scuffs and mud marks on plastic door thresholds.',
        options: [
          {
            value: 'immaculate',
            label: 'Sills are clean and scuff-free',
            hint: 'No shoe marks on door plastics.',
            points: 0,
          },
          {
            value: 'light-scuffs',
            label: 'A few light scuff marks from shoes',
            hint: 'Easily wiped clean with Bailey’s microfibre cloths.',
            points: 1,
          },
          {
            value: 'heavy-scuffs',
            label: 'Deep shoe scuffs or mud-stained door panels',
            hint: 'Needs targeted plastic cleaner and detail brush.',
            points: 2,
          },
        ],
      },
      {
        id: 'weatherExposure',
        stepTitle: 'Parking Exposure',
        prompt: 'Where is your car usually parked when you are at home?',
        helper: 'Cars parked under trees or on busy roads collect sap, bird lime, and airborne dust.',
        options: [
          {
            value: 'garage',
            label: 'Inside a garage or secure carport',
            hint: 'Protected from outdoor debris.',
            points: 0,
          },
          {
            value: 'driveway',
            label: 'On an open driveway or private hardstanding',
            hint: 'Normal exposure to weather and dust.',
            points: 1,
          },
          {
            value: 'street-tree',
            label: 'Parked under trees or on an open street',
            hint: 'Subject to falling leaves, tree sap, and pollen.',
            points: 2,
          },
        ],
      },
      {
        id: 'street',
        stepTitle: 'Your Street',
        prompt: `Do you live on ${streetNames}?`,
        helper: `Bailey brings everything on foot in ${siteContent.heroBadgeLocation}, so only these ${siteContent.streets.length} streets are covered.`,
        options: [
          {
            value: 'eligible-street',
            label: `Yes — I live on ${streetNames}`,
            hint: `Right inside Bailey’s walking area in ${siteContent.heroBadgeLocation}.`,
            points: 0,
          },
          {
            value: 'other-street',
            label: 'No — I live on a different street',
            hint: 'Outside the covered walking streets.',
            points: 0,
          },
        ],
      },
      {
        id: 'rulesReady',
        stepTitle: 'Driveway Setup',
        prompt: 'Can your car be parked off-road with keys kept indoors & a plug socket ready?',
        helper: 'Bailey needs an outdoor or indoor socket for his extension cord, handbrake on, and personal items removed.',
        options: [
          {
            value: 'ready',
            label: 'Yes — driveway, handbrake, keys indoors & socket all sorted',
            hint: 'Ready to breeze through the 6 house rules when booking.',
            points: 0,
          },
          {
            value: 'check-rules',
            label: 'Not sure yet — I want to read the 6 house rules first',
            hint: 'Best to check all requirements before picking a time slot.',
            points: 0,
          },
        ],
      },
    ],
    [siteContent.heroBadgeLocation, siteContent.streets.length, streetNames],
  );

  const questions: QuizQuestion[] = useMemo(
    () =>
      siteContent.quizConfig.questions.length > 0
        ? siteContent.quizConfig.questions
        : fallbackQuestions,
    [siteContent.quizConfig.questions, fallbackQuestions],
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<QuestionId, string>>>({});
  const [phase, setPhase] = useState<'questions' | 'analyzing' | 'result'>('questions');
  const [loadProgress, setLoadProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const currentQuestion = questions[stepIdx];
  const selectedForStep = currentQuestion ? answers[currentQuestion.id] : undefined;

  useEffect(() => {
    if (phase !== 'analyzing') return;

    const startTime = performance.now();
    setLoadProgress(0);
    setStatusIndex(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / analyzeWaitMs) * 100);
      setLoadProgress(pct);
      const nextMsgIdx = Math.min(
        analyzingMessages.length - 1,
        Math.floor((elapsed / analyzeWaitMs) * analyzingMessages.length),
      );
      setStatusIndex(nextMsgIdx);

      if (elapsed < analyzeWaitMs) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    timerRef.current = window.setTimeout(() => {
      setLoadProgress(100);
      setPhase('result');
    }, analyzeWaitMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, analyzingMessages.length, analyzeWaitMs]);

  const handleSelectOption = (optionValue: string) => {
    if (!currentQuestion) return;
    const nextAnswers = { ...answers, [currentQuestion.id]: optionValue };
    setAnswers(nextAnswers);
  };

  const handleNext = () => {
    if (!currentQuestion || !selectedForStep) return;
    if (stepIdx < questions.length - 1) {
      setStepIdx((prev) => prev + 1);
    } else {
      setPhase('analyzing');
    }
  };

  const handleBack = () => {
    if (stepIdx > 0) {
      setStepIdx((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setStepIdx(0);
    setLoadProgress(0);
    setStatusIndex(0);
    setPhase('questions');
  };

  const evaluation = useMemo(() => {
    let score = 0;
    questions.forEach((q) => {
      const picked = answers[q.id];
      const found = q.options.find((o) => o.value === picked);
      if (found) score += found.points;
    });

    const vehicleChoice = answers.vehicle;
    const isVehicleBlocked = vehicleChoice === 'over-5' || vehicleChoice === 'van';
    const isStreetBlocked = answers.street === 'other-street';
    const needsRulesReview = answers.rulesReady === 'check-rules';
    const recommendsDeep = score >= 4;
    const recommendedPkg = recommendsDeep ? deepPkg : basicPkg;

    return {
      score,
      vehicleChoice,
      isVehicleBlocked,
      isStreetBlocked,
      needsRulesReview,
      recommendsDeep,
      recommendedPkg,
    };
  }, [answers, basicPkg, deepPkg, questions]);

  const questionProgressPct = Math.round(((stepIdx + 1) / questions.length) * 100);

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-emerald-600 animate-gentle-bob" />
            <span>{siteContent.pageHeaders.quizKicker} · {questions.length} quick questions</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.pageHeaders.quizTitleStart}{' '}
            <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
              {siteContent.pageHeaders.quizTitleHighlight}
            </span>
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            {siteContent.pageHeaders.quizSubtitle} (£{basicPkg.priceGBP} Light Clean or £{deepPkg.priceGBP} Deep Clean)
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {phase === 'questions' && currentQuestion && (
            <motion.section
              key={`quiz-step-${currentQuestion.id}`}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_10px_0_0_rgba(14,165,233,0.18)] space-y-6"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow"
              />

              {/* Progress Bar */}
              <div className="pt-1 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-blue-700">
                    Question {stepIdx + 1} of {questions.length} · {currentQuestion.stepTitle}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {questionProgressPct}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-sky-100 overflow-hidden p-0.5 border border-sky-200">
                  <motion.div
                    initial={false}
                    animate={{ width: `${questionProgressPct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 animate-gradient-flow"
                  />
                </div>
              </div>

              {/* Question Copy */}
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                  {currentQuestion.prompt}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {currentQuestion.helper}
                </p>
              </div>

              {/* Answer Options */}
              <div className="space-y-3" role="radiogroup" aria-label={currentQuestion.prompt}>
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedForStep === option.value;
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22, delay: idx * 0.05 }}
                      whileHover={{ x: 4, scale: 1.01 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => handleSelectOption(option.value)}
                      className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                        isSelected
                          ? 'border-blue-600 bg-gradient-to-r from-sky-50 via-blue-50 to-cyan-50 shadow-[0_4px_0_0_rgba(37,99,235,0.2)]'
                          : 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50/40'
                      }`}
                    >
                      <div>
                        <p className="font-display text-base font-extrabold text-slate-900">
                          {option.label}
                        </p>
                        <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {option.hint}
                        </p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-4 h-4" />}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer Controls */}
              <div className="pt-4 border-t border-sky-100 flex items-center justify-between gap-3">
                <motion.button
                  type="button"
                  whileHover={stepIdx > 0 ? { scale: 1.04 } : undefined}
                  whileTap={stepIdx > 0 ? { scale: 0.95 } : undefined}
                  disabled={stepIdx === 0}
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-slate-200 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold text-slate-700 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={selectedForStep ? { scale: 1.05, y: -1 } : undefined}
                  whileTap={selectedForStep ? { scale: 0.95 } : undefined}
                  disabled={!selectedForStep}
                  onClick={handleNext}
                  className={`${
                    selectedForStep ? 'btn-shimmer' : ''
                  } inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-300 disabled:to-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)] group`}
                >
                  <span>
                    {stepIdx === questions.length - 1 ? 'Get My Result' : 'Next Question'}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </div>
            </motion.section>
          )}

          {phase === 'analyzing' && (
            <motion.section
              key="quiz-analyzing"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              aria-live="polite"
              className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/80 to-indigo-50/80 backdrop-blur-sm border-2 border-blue-400 rounded-3xl p-8 sm:p-12 shadow-[0_10px_0_0_rgba(37,99,235,0.2)] text-center space-y-6"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow"
              />

              <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md animate-bounce-pop">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-3xl bg-cyan-400/40 animate-pulse-ring pointer-events-none"
                />
                <Sparkles className="w-10 h-10 animate-spin-slow relative z-10" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Calculating Your Personalized Result...
                </h2>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={statusIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm sm:text-base font-semibold text-blue-700 min-h-[1.5rem]"
                  >
                    {analyzingMessages[statusIndex] || analyzingMessages[0]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <div className="h-4 w-full rounded-full bg-sky-100 overflow-hidden p-0.5 border border-sky-300">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 transition-[width] duration-75 ease-linear"
                    style={{ width: `${Math.round(loadProgress)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500 tabular-nums">
                  <span>Analyzing answers</span>
                  <span>{Math.round(loadProgress)}%</span>
                </div>
              </div>
            </motion.section>
          )}

          {phase === 'result' && (
            <motion.section
              key="quiz-result"
              initial={{ opacity: 0, scale: 0.95, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`relative overflow-hidden bg-white/95 backdrop-blur-sm border-3 rounded-3xl p-6 sm:p-9 space-y-6 ${
                evaluation.isVehicleBlocked
                  ? 'border-rose-500 shadow-[0_12px_0_0_rgba(244,63,94,0.2)]'
                  : evaluation.isStreetBlocked
                  ? 'border-amber-500 shadow-[0_12px_0_0_rgba(245,158,11,0.2)]'
                  : 'border-emerald-500 shadow-[0_12px_0_0_rgba(16,185,129,0.22)]'
              }`}
            >
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-2 animate-gradient-flow ${
                  evaluation.isVehicleBlocked
                    ? 'bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400'
                    : evaluation.isStreetBlocked
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500'
                    : 'bg-gradient-to-r from-emerald-500 via-cyan-400 to-blue-600'
                }`}
              />

              {/* Result Hero Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 pb-6 border-b border-slate-200">
                <div className="flex items-start gap-4">
                  <span
                    className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-xs animate-bounce-pop ${
                      evaluation.isVehicleBlocked
                        ? 'bg-gradient-to-br from-rose-500 to-orange-500'
                        : evaluation.isStreetBlocked
                        ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                    }`}
                  >
                    {evaluation.isVehicleBlocked ? (
                      <Ban className="w-6 h-6" />
                    ) : evaluation.isStreetBlocked ? (
                      <MapPin className="w-6 h-6" />
                    ) : (
                      <Sparkles className="w-6 h-6" />
                    )}
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Your Self-Assessment Result
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                      {evaluation.isVehicleBlocked
                        ? 'Not Eligible — Over 5 Seats / Commercial Van'
                        : evaluation.isStreetBlocked
                        ? `Outside Walking Area — Suggested: £${evaluation.recommendedPkg.priceGBP} (${evaluation.recommendedPkg.durationMinutes} Mins)`
                        : `Recommended: ${evaluation.recommendedPkg.name} (£${evaluation.recommendedPkg.priceGBP} online)`}
                    </h2>
                  </div>
                </div>

                {!evaluation.isVehicleBlocked && (
                  <span
                    className={`font-mono text-2xl sm:text-3xl font-extrabold px-4 py-2 rounded-2xl border-2 shrink-0 tabular-nums ${
                      evaluation.recommendsDeep
                        ? 'bg-blue-50 text-blue-700 border-blue-400'
                        : 'bg-amber-50 text-amber-800 border-amber-400'
                    }`}
                  >
                    £{evaluation.recommendedPkg.priceGBP}
                  </span>
                )}
              </div>

              {/* Explanation */}
              {evaluation.isVehicleBlocked ? (
                <div className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-200 space-y-2 text-sm text-rose-950 leading-relaxed">
                  <p className="font-extrabold flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>
                      {evaluation.vehicleChoice === 'van'
                        ? 'Bailey does not clean commercial vans.'
                        : 'Bailey only cleans passenger cars with up to 5 seats (maximum 5 seats).'}
                    </span>
                  </p>
                  <p>
                    Larger 6, 7, 8/9-seater vehicles and vans take too long for Bailey’s holiday time slots. If you also have a standard 2 to 5-seater passenger car on {streetNames}, you can book that one!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {evaluation.isStreetBlocked && (
                    <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-start gap-3 text-sm text-amber-950">
                      <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <p>
                        <strong>Street notice:</strong> Because Bailey walks with his hoover and trolley, he can only clean cars on{' '}
                        <strong>{streetNames}</strong> in {siteContent.heroBadgeLocation}. Based on your car’s condition below, here is the clean that would fit your car best!
                      </p>
                    </div>
                  )}

                  {evaluation.needsRulesReview && (
                    <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-start gap-3 text-sm text-sky-950">
                      <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <p>
                        <strong>Quick reminder:</strong> Before booking a slot, check the 6 house rules (park off the road, leave the handbrake on, keep your keys indoors, remove personal items, someone at home, and keep Bailey’s extension cord plugged in).
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 border-2 border-sky-200 space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        <span>Why this clean fits</span>
                      </p>
                      <p className="font-display text-lg font-extrabold text-slate-900">
                        {evaluation.recommendedPkg.tierLabel}
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {evaluation.recommendsDeep
                          ? 'Because you spotted stains, dust in tight gaps, or busy passengers, the 3-hour Deep Clean gives Bailey time to run his electric seat & mat stain cleaner and soft crevice vacuum brush.'
                          : `Your interior sounds mostly tidy with light surface dust and dry crumbs! The 2-hour Basic Light Clean covers a full wipe-down and quick vacuum for £${evaluation.recommendedPkg.priceGBP} online.`}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                        <Car className="w-4 h-4" />
                        <span>What’s included</span>
                      </p>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                        {evaluation.recommendedPkg.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Quiz</span>
                </motion.button>

                <div className="flex flex-wrap items-center gap-3">
                  {evaluation.isVehicleBlocked ? (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05, y: -1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onNavigate('car-type')}
                      className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 text-white text-sm font-bold cursor-pointer shadow-sm"
                    >
                      <Car className="w-4 h-4" />
                      <span>Check Car Eligibility Tool</span>
                    </motion.button>
                  ) : (
                    <>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onNavigate(evaluation.needsRulesReview ? 'rules' : 'services')}
                        className="px-4 py-3 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer transition-colors"
                      >
                        {evaluation.needsRulesReview ? 'Read 6 House Rules' : 'Compare Both Cleans'}
                      </motion.button>
                      {!evaluation.isStreetBlocked && (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.06, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onNavigate('book')}
                          className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-sm font-extrabold cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)] group"
                        >
                          <span>
                            Book {evaluation.recommendedPkg.durationMinutes}-Min Clean (£{evaluation.recommendedPkg.priceGBP})
                          </span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </motion.button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
