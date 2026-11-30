import { useDeferredValue, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Ban,
  Car,
  CheckCircle2,
  Clock,
  Filter,
  HelpCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { CAR_BRANDS, CarBrandInfo, CarCategory, CarModelInfo } from '../data/carData';
import { useSiteContent } from '../context/SiteContentContext';

interface CarTypePageProps {
  onNavigate: (page: PageId) => void;
}

type BrandFilter =
  | 'all'
  | 'popular'
  | 'british'
  | 'european'
  | 'asian'
  | 'american'
  | 'exotic'
  | 'suv'
  | 'not_eligible';

export function CarTypePage({ onNavigate }: CarTypePageProps) {
  const { siteContent } = useSiteContent();
  const streetNames = siteContent.streets.map((s) => s.name).join(', ');
  const pkg120 = siteContent.packages[0];
  const pkg180 = siteContent.packages[1] ?? siteContent.packages[0];

  const [selectedBrandId, setSelectedBrandId] = useState<string>('ford');
  const [selectedModelName, setSelectedModelName] = useState<string>('Fiesta');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');

  // Custom Universal Car Checker
  const [customMake, setCustomMake] = useState<string>('');
  const [customModel, setCustomModel] = useState<string>('');
  const [customSeats, setCustomSeats] = useState<number>(5);
  const [customCategory, setCustomCategory] = useState<CarCategory>('Hatchback');

  const totalModels = useMemo(
    () => CAR_BRANDS.reduce((sum, b) => sum + b.models.length, 0),
    []
  );

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    CAR_BRANDS.forEach((b) => {
      const char = b.name.trim().charAt(0).toUpperCase();
      if (/[A-Z]/.test(char)) letters.add(char);
    });
    return Array.from(letters).sort();
  }, []);

  const currentBrand = useMemo(() => {
    return CAR_BRANDS.find((b) => b.id === selectedBrandId) || CAR_BRANDS[0];
  }, [selectedBrandId]);

  const currentModel = useMemo(() => {
    return (
      currentBrand.models.find((m) => m.name === selectedModelName) ||
      currentBrand.models[0]
    );
  }, [currentBrand, selectedModelName]);

  // Direct model search matches across ALL brands
  const searchMatches = useMemo(() => {
    if (!deferredSearchQuery.trim()) return [];
    const q = deferredSearchQuery.toLowerCase().trim();
    const results: { brand: CarBrandInfo; model: CarModelInfo }[] = [];

    CAR_BRANDS.forEach((brand) => {
      brand.models.forEach((model) => {
        if (
          model.name.toLowerCase().includes(q) ||
          brand.name.toLowerCase().includes(q) ||
          model.category.toLowerCase().includes(q)
        ) {
          results.push({ brand, model });
        }
      });
    });

    return results;
  }, [deferredSearchQuery]);

  const filteredBrands = useMemo(() => {
    let list = [...CAR_BRANDS];

    if (brandFilter === 'popular') {
      list = list.filter((b) => b.popularInUk && b.id !== 'commercial-vans');
    } else if (brandFilter === 'british') {
      list = list.filter((b) => b.country.includes('UK'));
    } else if (brandFilter === 'european') {
      list = list.filter(
        (b) =>
          b.country.includes('Germany') ||
          b.country.includes('France') ||
          b.country.includes('Spain') ||
          b.country.includes('Sweden') ||
          b.country.includes('Czech') ||
          b.country.includes('Italy') ||
          b.country.includes('Romania') ||
          b.country.includes('Croatia') ||
          b.country.includes('Monaco') ||
          b.country.includes('Russia')
      );
    } else if (brandFilter === 'asian') {
      list = list.filter(
        (b) =>
          b.country.includes('Japan') ||
          b.country.includes('South Korea') ||
          b.country.includes('China') ||
          b.country.includes('India') ||
          b.country.includes('Malaysia')
      );
    } else if (brandFilter === 'american') {
      list = list.filter(
        (b) => b.country.includes('USA') || b.country.includes('Australia')
      );
    } else if (brandFilter === 'exotic') {
      const exoticIds = [
        'ferrari',
        'lamborghini',
        'porsche',
        'mclaren',
        'aston-martin',
        'bugatti',
        'koenigsegg',
        'pagani',
        'rolls-royce',
        'bentley',
        'maserati',
        'lotus',
        'rimac',
        'wiesmann',
        'de-tomaso',
      ];
      list = list.filter((b) => exoticIds.includes(b.id));
    } else if (brandFilter === 'suv') {
      list = list.filter((b) =>
        b.models.some(
          (m) =>
            (m.category === 'SUV' || m.category === 'Crossover') &&
            m.cleanable &&
            m.seats <= 5
        )
      );
    } else if (brandFilter === 'not_eligible') {
      list = list.filter((b) => b.models.some((m) => !m.cleanable));
    }

    if (selectedLetter !== 'ALL') {
      list = list.filter((b) => b.name.trim().toUpperCase().startsWith(selectedLetter));
    }

    if (deferredSearchQuery.trim()) {
      const q = deferredSearchQuery.toLowerCase().trim();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.models.some((m) => m.name.toLowerCase().includes(q))
      );
    }

    return list;
  }, [brandFilter, selectedLetter, deferredSearchQuery]);

  const handleBrandSelect = (brand: CarBrandInfo) => {
    setSelectedBrandId(brand.id);
    setSelectedModelName(brand.models[0].name);
  };

  const handleDirectMatchSelect = (brand: CarBrandInfo, model: CarModelInfo) => {
    setSelectedBrandId(brand.id);
    setSelectedModelName(model.name);
    setSearchQuery('');
  };

  const isOverFiveSeats = currentModel.seats > 5;

  // Custom vehicle evaluation
  const customIsCommercial = customCategory === 'Commercial Van';
  const customIsOverFive = customSeats > 5;
  const customIsCleanable = !customIsCommercial && !customIsOverFive;

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-gradient-to-r from-sky-100 via-violet-100 to-amber-100 border border-sky-300 text-sm font-bold text-blue-700">
            <Car className="w-4 h-4 animate-wiggle text-blue-600" />
            <span>
              {siteContent.pageHeaders.carTypeBadgePrefix} · {CAR_BRANDS.length} Brands · {totalModels}+ Models Listed
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.pageHeaders.carTypeTitleStart}{' '}
            <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-pink-600 bg-clip-text text-transparent">
              {siteContent.pageHeaders.carTypeTitleHighlight}
            </span>
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            {siteContent.pageHeaders.carTypeSubtitle}
          </p>
        </motion.div>

        {/* Strict Max 5 Seats Rule Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-300 rounded-3xl p-4 sm:p-5 flex items-start gap-3.5 shadow-[0_6px_0_0_rgba(244,63,94,0.14)]"
        >
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 animate-gentle-bob shadow-xs">
            <Ban className="w-5 h-5" />
          </span>
          <div className="space-y-0.5">
            <p className="font-display text-sm sm:text-base font-extrabold text-rose-950">
              {siteContent.pageHeaders.carTypeSeatWarningTitle}
            </p>
            <p className="text-xs sm:text-sm text-rose-900 leading-relaxed">
              {siteContent.pageHeaders.carTypeSeatWarningBody}
            </p>
          </div>
        </motion.div>

        {/* Step 1: Select Your Car Brand / Make */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="bg-white/95 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(14,165,233,0.16)] space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white text-xs flex items-center justify-center font-bold shadow-xs">
                  1
                </span>
                <span>Choose Your Car Make / Brand</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Showing {filteredBrands.length} of {CAR_BRANDS.length} brands — pick a brand or search any make or model
              </p>
            </div>

            {/* Quick Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={siteContent.pageHeaders.carTypeSearchPlaceholder}
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-sky-50/70 border-2 border-sky-200 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3 text-violet-600" />
              <span>Category:</span>
            </span>
            {(
              [
                { id: 'all', label: `All Brands (${CAR_BRANDS.length})`, active: 'from-blue-600 to-cyan-600' },
                { id: 'popular', label: 'UK Top Sellers', active: 'from-emerald-600 to-teal-600' },
                { id: 'british', label: 'British & Heritage', active: 'from-sky-600 to-blue-700' },
                { id: 'european', label: 'European', active: 'from-violet-600 to-indigo-600' },
                { id: 'asian', label: 'Japanese, Korean & Asian', active: 'from-amber-500 to-orange-500' },
                { id: 'american', label: 'American & Muscle', active: 'from-red-600 to-rose-600' },
                { id: 'exotic', label: 'Supercars & Luxury', active: 'from-fuchsia-600 to-pink-600' },
                { id: 'suv', label: 'SUVs & Crossovers (5 Seats)', active: 'from-teal-600 to-emerald-600' },
                { id: 'not_eligible', label: 'Over 5 Seats / Vans (Not Cleaned)', active: 'from-rose-600 to-red-600' },
              ] as const
            ).map((btn) => (
              <motion.button
                key={btn.id}
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setBrandFilter(btn.id);
                  setSelectedLetter('ALL');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border-2 ${
                  brandFilter === btn.id
                    ? `bg-gradient-to-r ${btn.active} text-white border-transparent shadow-xs`
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                }`}
              >
                {btn.label}
              </motion.button>
            ))}
          </div>

          {/* A-Z Letter Quick Jump Bar */}
          <div className="flex items-center gap-1 overflow-x-auto py-1 text-xs font-bold">
            <span className="text-[11px] text-slate-400 font-semibold mr-1 shrink-0">A–Z:</span>
            <button
              type="button"
              onClick={() => setSelectedLetter('ALL')}
              className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                selectedLetter === 'ALL'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 hover:bg-sky-100 text-slate-700'
              }`}
            >
              All
            </button>
            {availableLetters.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`w-6 h-6 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                  selectedLetter === letter
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-sky-100 text-slate-700'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>

          {/* Direct Search Quick Matches */}
          {deferredSearchQuery.trim().length > 1 && searchMatches.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-300 space-y-2">
              <p className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                <span>Found {searchMatches.length} matching models:</span>
              </p>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                {searchMatches.slice(0, 15).map(({ brand, model }) => (
                  <button
                    key={`${brand.id}-${model.name}`}
                    type="button"
                    onClick={() => handleDirectMatchSelect(brand, model)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5 ${
                      model.cleanable
                        ? 'bg-white hover:bg-blue-600 hover:text-white border-sky-200 text-slate-800'
                        : 'bg-rose-50 hover:bg-rose-600 hover:text-white border-rose-300 text-rose-900'
                    }`}
                  >
                    <span>
                      {brand.name} — {model.name}
                    </span>
                    <span className="text-[10px] opacity-80 font-normal">
                      ({model.seats} seats)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brand Grid Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredBrands.map((brand) => {
              const isSelected = brand.id === selectedBrandId;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => handleBrandSelect(brand)}
                  className={`p-3 rounded-2xl border-2 text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-600 bg-gradient-to-br from-sky-50 via-cyan-50 to-indigo-50 shadow-[0_4px_0_0_rgba(37,99,235,0.22)]'
                      : 'border-slate-200 hover:border-sky-300 bg-white'
                  }`}
                >
                  <span className="font-display text-sm font-extrabold text-slate-900 line-clamp-2">
                    {brand.name}
                  </span>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 gap-1">
                    <span className="font-semibold text-blue-700">{brand.models.length} models</span>
                    <span className="text-[10px] text-slate-400 truncate">{brand.country}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* Step 2: Select Model for that Brand */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.14)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white text-xs flex items-center justify-center font-bold shadow-xs">
                2
              </span>
              <span>Select Your {currentBrand.name} Model</span>
            </h2>
            <span className="text-xs font-bold text-violet-700 bg-violet-100 px-3 py-1 rounded-xl">
              {currentBrand.models.length} models listed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {currentBrand.models.map((model) => {
              const isSelected = model.name === selectedModelName;
              const blockedBySeats = model.seats > 5;
              return (
                <button
                  key={model.name}
                  type="button"
                  onClick={() => setSelectedModelName(model.name)}
                  className={`p-4 rounded-2xl border-2 text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? model.cleanable
                        ? 'border-blue-600 bg-gradient-to-br from-sky-50 to-emerald-50 shadow-[0_4px_0_0_rgba(37,99,235,0.22)]'
                        : 'border-rose-500 bg-gradient-to-br from-rose-50 to-amber-50 shadow-[0_4px_0_0_rgba(244,63,94,0.22)]'
                      : 'border-slate-200 hover:border-sky-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-base font-extrabold text-slate-900">
                      {model.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        model.cleanable
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {model.cleanableBadge}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${
                        model.cleanable
                          ? 'text-blue-700 bg-sky-100/80'
                          : 'text-rose-800 bg-rose-100'
                      }`}
                    >
                      {model.category}
                    </span>
                    <span
                      className={`text-xs font-bold flex items-center gap-1 ${
                        blockedBySeats ? 'text-rose-700' : 'text-slate-600'
                      }`}
                    >
                      <Users className="w-3 h-3" />
                      <span>{model.seats} seats</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">
                    {model.description}
                  </p>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* Step 3: Interactive Results & Cleanability Verdict */}
        {currentModel && (
            <motion.section
              key={`${currentBrand.id}-${currentModel.name}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className={`border-3 rounded-3xl p-6 sm:p-9 shadow-lg bg-white/95 backdrop-blur-sm space-y-6 ${
                currentModel.cleanable
                  ? 'border-emerald-500 shadow-[0_12px_0_0_rgba(16,185,129,0.2)]'
                  : 'border-rose-500 shadow-[0_12px_0_0_rgba(244,63,94,0.2)]'
              }`}
            >
              {/* Top Verdict Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Result For: {currentBrand.name} — {currentModel.name}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {currentModel.verdictTitle}
                  </h3>
                </div>

                <div
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-extrabold shrink-0 ${
                    currentModel.cleanable
                      ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400'
                      : 'bg-rose-100 text-rose-900 border-2 border-rose-400'
                  }`}
                >
                  {currentModel.cleanable ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-gentle-bob" />
                      <span>100% Eligible to Clean!</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-rose-600 animate-wiggle" />
                      <span>
                        {isOverFiveSeats
                          ? 'Not Eligible (Over 5 Seats)'
                          : 'Not Eligible (Commercial)'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* 3 Detail Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Card 1: What kind of car you have */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.04 }}
                  whileHover={{ y: -3, scale: 1.015 }}
                  className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-cyan-50 border-2 border-sky-200 space-y-2"
                >
                  <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                    <Car className="w-4 h-4" />
                    <span>What Kind of Car Is It?</span>
                  </div>
                  <p className="font-display text-lg font-extrabold text-slate-900">
                    {currentModel.category} ({currentModel.seats} Seats)
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {currentModel.description}
                  </p>
                </motion.div>

                {/* Card 2: Can Bailey clean it? */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.09 }}
                  whileHover={{ y: -3, scale: 1.015 }}
                  className={`p-5 rounded-2xl border-2 space-y-2 ${
                    currentModel.cleanable
                      ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300'
                      : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-300'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-bold text-sm ${
                      currentModel.cleanable ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Can Bailey Clean It?</span>
                  </div>
                  <p
                    className={`font-display text-lg font-extrabold ${
                      currentModel.cleanable ? 'text-emerald-950' : 'text-rose-950'
                    }`}
                  >
                    {currentModel.cleanable
                      ? 'Yes, On Your Driveway!'
                      : isOverFiveSeats
                      ? `No — ${currentModel.seats} Seats (Max 5 Only)`
                      : 'No — Commercial Vehicles Excluded'}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentModel.verdictExplanation}
                  </p>
                </motion.div>

                {/* Card 3: Recommended Cleaning Package */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.14 }}
                  whileHover={{ y: -3, scale: 1.015 }}
                  className={`p-5 rounded-2xl border-2 space-y-2 ${
                    currentModel.cleanable
                      ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300'
                      : 'bg-slate-100 border-slate-300'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-bold text-sm ${
                      currentModel.cleanable ? 'text-amber-800' : 'text-slate-700'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Recommended Package</span>
                  </div>
                  <p
                    className={`font-display text-lg font-extrabold ${
                      currentModel.cleanable ? 'text-amber-950' : 'text-slate-900'
                    }`}
                  >
                    {currentModel.recommendedService === '120'
                      ? `${pkg120.durationMinutes} Mins (£${pkg120.priceGBP} Clean)`
                      : currentModel.recommendedService === '180'
                      ? `${pkg180.durationMinutes} Mins (£${pkg180.priceGBP} Deep Clean)`
                      : 'Not Available (Max 5 Seats)'}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentModel.recommendedLabel}
                  </p>
                </motion.div>
              </div>

              {/* Bailey's Cleaning Tips */}
              {currentModel.cleaningTips && currentModel.cleaningTips.length > 0 && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-50/70 via-sky-50/70 to-amber-50/70 border border-sky-200 space-y-3">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
                    <span>
                      {currentModel.cleanable
                        ? 'Where crumbs & dust hide in this car:'
                        : 'Why this vehicle cannot be booked:'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {currentModel.cleaningTips.map((tip, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0.9, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 20, delay: idx * 0.05 }}
                        whileHover={{ scale: 1.04, y: -2 }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-2xs"
                      >
                        • {tip}
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Driveway cleaning only on {streetNames} (5 seats max).
                </p>

                {currentModel.cleanable ? (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onNavigate('book')}
                    className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.3)] whitespace-nowrap group"
                  >
                    <span>Book Clean for My {currentModel.name}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setSelectedBrandId('ford');
                      setSelectedModelName('Focus');
                    }}
                    className="px-5 py-3 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Check a 5-seater passenger car instead
                  </motion.button>
                )}
              </div>
            </motion.section>
          )}

        {/* Universal Custom Car Checker: Check ANY car brand or model ever made! */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="bg-white/95 backdrop-blur-sm border-2 border-indigo-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(99,102,241,0.18)] space-y-6"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                {siteContent.pageHeaders.carTypeCustomTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Have an obscure, imported, vintage, kit car, or rare model? Type your car make and model below to get an instant verdict!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Car Make / Brand
              </label>
              <input
                type="text"
                value={customMake}
                onChange={(e) => setCustomMake(e.target.value)}
                placeholder="e.g. DeLorean, Trabant, Pontiac..."
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-sky-50 border-2 border-sky-200 focus:bg-white focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Model Name
              </label>
              <input
                type="text"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="e.g. DMC-12, Firebird, 601..."
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-sky-50 border-2 border-sky-200 focus:bg-white focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Total Seats in Car
              </label>
              <select
                value={customSeats}
                onChange={(e) => setCustomSeats(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-sky-50 border-2 border-sky-200 focus:bg-white focus:border-indigo-600 focus:outline-none font-bold text-slate-800"
              >
                <option value={2}>2 Seats (Coupe / Sports / Roadster)</option>
                <option value={3}>3 Seats (Special / McLaren F1)</option>
                <option value={4}>4 Seats (City Car / 2+2 Coupe)</option>
                <option value={5}>5 Seats (Standard Hatchback / Saloon / SUV)</option>
                <option value={6}>6 Seats (Fiat Multipla / 6-seater) — Ineligible</option>
                <option value={7}>7 Seats (Large MPV / 3-row SUV) — Ineligible</option>
                <option value={8}>8 Seats (Minibus / Van) — Ineligible</option>
                <option value={9}>9+ Seats (Commercial Van) — Ineligible</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Body Style
              </label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as CarCategory)}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-sky-50 border-2 border-sky-200 focus:bg-white focus:border-indigo-600 focus:outline-none font-bold text-slate-800"
              >
                <option value="Hatchback">Hatchback</option>
                <option value="Saloon">Saloon</option>
                <option value="Estate">Estate</option>
                <option value="SUV">SUV</option>
                <option value="Crossover">Crossover</option>
                <option value="City Car">City Car</option>
                <option value="Coupe / Sports">Coupe / Sports</option>
                <option value="Convertible">Convertible</option>
                <option value="5-Seater MPV">5-Seater MPV</option>
                <option value="Pickup">Pickup (Cab only)</option>
                <option value="Commercial Van">Commercial Van / Motorhome (Ineligible)</option>
              </select>
            </div>
          </div>

          {/* Real-time custom verdict */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              customIsCleanable
                ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300'
                : 'bg-gradient-to-r from-rose-50 to-red-50 border-rose-300'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {customIsCleanable ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                )}
                <span className="font-display text-base font-extrabold text-slate-900">
                  {customMake || customModel
                    ? `${customMake} ${customModel}`.trim()
                    : 'Your Vehicle'}
                  : {customIsCleanable ? '100% Eligible to Clean!' : 'Not Suitable'}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
                {customIsCommercial
                  ? 'Bailey only cleans private domestic passenger cars with up to 5 seats. Commercial vans, fleet delivery vehicles, and motorhomes are excluded.'
                  : customIsOverFive
                  ? `Bailey strictly cleans cars with up to 5 seats only. Vehicles with ${customSeats} seats take too long for his domestic holiday slots.`
                  : `Your ${customSeats}-seater ${customCategory.toLowerCase()} is 100% eligible! Bailey can clean it right on your driveway on ${streetNames}. Recommended: 120 Mins (£${pkg120.priceGBP}) or 180 Mins (£${pkg180.priceGBP}) with the electric seat extractor.`}
              </p>
            </div>

            {customIsCleanable && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate('book')}
                className="btn-shimmer px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                Book This Car Clean
              </motion.button>
            )}
          </div>
        </motion.section>

        {/* General Rule Helper section */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="bg-gradient-to-r from-sky-50 via-cyan-50 to-emerald-50 border-2 border-sky-300 rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row items-start gap-4"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5 animate-gentle-bob">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              The Golden Rule: Up to 5 Seats Maximum
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              As long as your vehicle is an ordinary passenger car with{' '}
              <strong className="text-rose-700">5 seats or fewer</strong> (city car, hatchback, saloon, estate, crossover, or 5-seater SUV) parked on your driveway on{' '}
              <strong className="text-slate-900">{streetNames}</strong>,{' '}
              Bailey can 100% clean it! (Cars with 6+ seats or commercial vans cannot be accepted.)
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
