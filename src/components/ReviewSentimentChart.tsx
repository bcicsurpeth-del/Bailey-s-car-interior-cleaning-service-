import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  Heart,
  MapPin,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  computeSentimentTrend,
  PublicReviewData,
  SentimentTrendPoint,
} from '../utils/sentimentAnalysis';

interface ReviewSentimentChartProps {
  reviews: PublicReviewData[];
  streetNames?: string[];
  className?: string;
}

type MetricView = 'satisfaction' | 'rating' | 'volume';

export function ReviewSentimentChart({
  reviews,
  streetNames = ['Leyburn Close', 'Abbotside Close', 'Walden Close'],
  className = '',
}: ReviewSentimentChartProps) {
  const { theme } = useTheme();
  const [selectedStreet, setSelectedStreet] = useState<string>('all');
  const [metricView, setMetricView] = useState<MetricView>('satisfaction');

  const { points, stats } = useMemo(() => {
    return computeSentimentTrend(reviews, selectedStreet);
  }, [reviews, selectedStreet]);

  // Theme-aware colors for recharts
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const chartTheme = useMemo(() => {
    if (isDark) {
      return {
        grid: '#1e293b',
        axisText: '#94a3b8',
        linePrimary: '#38bdf8',
        areaGradientStart: '#0284c7',
        areaGradientEnd: 'rgba(2, 132, 199, 0.02)',
        trendLine: '#a855f7',
        cardBg: '#0f172a',
        cardBorder: '#334155',
        cardText: '#f8fafc',
        subText: '#94a3b8',
        barColor: '#38bdf8',
      };
    }
    if (isWarm) {
      return {
        grid: '#ebd6bc',
        axisText: '#8c6b4e',
        linePrimary: '#d97706',
        areaGradientStart: '#d97706',
        areaGradientEnd: 'rgba(217, 119, 6, 0.04)',
        trendLine: '#ea580c',
        cardBg: '#fffdfa',
        cardBorder: '#ebd6bc',
        cardText: '#382a1d',
        subText: '#8c6b4e',
        barColor: '#d97706',
      };
    }
    return {
      grid: '#e2e8f0',
      axisText: '#64748b',
      linePrimary: '#2563eb',
      areaGradientStart: '#3b82f6',
      areaGradientEnd: 'rgba(59, 130, 246, 0.04)',
      trendLine: '#8b5cf6',
      cardBg: '#ffffff',
      cardBorder: '#e2e8f0',
      cardText: '#0f172a',
      subText: '#64748b',
      barColor: '#2563eb',
    };
  }, [isDark, isWarm]);

  return (
    <section
      aria-labelledby="sentiment-analysis-title"
      className={`relative overflow-hidden bg-white/95 dark:bg-slate-900/95 warm:bg-[#fffdfa] border-2 border-sky-200 dark:border-slate-800 warm:border-[#ebd6bc] rounded-3xl p-6 sm:p-8 shadow-[0_8px_24px_rgba(14,165,233,0.08)] ${className}`}
    >
      {/* Decorative top accent gradient */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-500 to-amber-500 dark:from-sky-500 dark:via-indigo-400 dark:to-amber-400 warm:from-amber-600 warm:via-orange-500 warm:to-rose-500"
      />

      {/* Header and KPI Badges */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800 warm:border-[#ebd6bc]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-blue-50 dark:bg-sky-950 warm:bg-amber-100 text-blue-600 dark:text-sky-400 warm:text-amber-800">
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 warm:text-amber-800">
              Verified Feedback Sentiment
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              100% Genuine Reviews
            </span>
          </div>

          <h2
            id="sentiment-analysis-title"
            className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white warm:text-[#382a1d]"
          >
            Customer Satisfaction{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 dark:from-sky-400 dark:via-indigo-300 dark:to-amber-300 warm:from-amber-700 warm:to-orange-600 bg-clip-text text-transparent">
              Trend Over Time
            </span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 warm:text-[#8c6b4e] max-w-2xl">
            Real-time sentiment scoring and satisfaction trendline analyzed across customer reviews on Leyburn, Abbotside &amp; Walden Close.
          </p>
        </div>

        {/* Highlight Scorecard */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-slate-800/80 warm:bg-[#f7efe6] border border-blue-100 dark:border-slate-700 warm:border-[#ebd6bc]">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] block">
              Sentiment Index
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-mono font-extrabold text-blue-600 dark:text-sky-400 warm:text-amber-700 tabular-nums">
                {stats.averageSentiment}%
              </span>
              <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                Delighted
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800/80 warm:bg-[#f7efe6] border border-amber-100 dark:border-slate-700 warm:border-[#ebd6bc]">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] block">
              Average Rating
            </span>
            <div className="mt-1 flex items-center gap-1">
              <span className="text-2xl font-mono font-extrabold text-amber-500 dark:text-amber-400 warm:text-amber-600 tabular-nums">
                {stats.averageRating.toFixed(1)}
              </span>
              <div className="flex text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/80 warm:bg-[#f7efe6] border border-emerald-100 dark:border-slate-700 warm:border-[#ebd6bc]">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] block">
              Praise Rate
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 warm:text-emerald-700 tabular-nums">
                {stats.delightedPercentage}%
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                5-Star
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-slate-800/80 warm:bg-[#f7efe6] border border-purple-100 dark:border-slate-700 warm:border-[#ebd6bc]">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] block">
              Total Reviews
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-mono font-extrabold text-purple-600 dark:text-purple-400 warm:text-purple-700 tabular-nums">
                {stats.totalReviews}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Neighbours
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Metric View Toggles */}
      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Metric Mode Segmented Controls */}
        <div
          role="group"
          aria-label="Sentiment Chart View Option"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 warm:bg-[#f0e6dc] rounded-xl border border-slate-200 dark:border-slate-700 warm:border-[#ebd6bc]"
        >
          <button
            type="button"
            onClick={() => setMetricView('satisfaction')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              metricView === 'satisfaction'
                ? 'bg-white dark:bg-slate-900 warm:bg-white text-blue-700 dark:text-sky-400 warm:text-amber-800 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 warm:text-[#8c6b4e] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Satisfaction % Trend
          </button>
          <button
            type="button"
            onClick={() => setMetricView('rating')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              metricView === 'rating'
                ? 'bg-white dark:bg-slate-900 warm:bg-white text-blue-700 dark:text-sky-400 warm:text-amber-800 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 warm:text-[#8c6b4e] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Star Rating (1–5)
          </button>
          <button
            type="button"
            onClick={() => setMetricView('volume')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              metricView === 'volume'
                ? 'bg-white dark:bg-slate-900 warm:bg-white text-blue-700 dark:text-sky-400 warm:text-amber-800 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 warm:text-[#8c6b4e] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Praise Distribution
          </button>
        </div>

        {/* Street Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 warm:text-[#8c6b4e] font-medium mr-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            Street:
          </span>
          <button
            type="button"
            onClick={() => setSelectedStreet('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              selectedStreet === 'all'
                ? 'bg-blue-600 dark:bg-sky-600 warm:bg-amber-700 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 warm:bg-[#f0e6dc] text-slate-600 dark:text-slate-300 warm:text-[#8c6b4e] hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Streets
          </button>
          {streetNames.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStreet(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                selectedStreet === st
                  ? 'bg-blue-600 dark:bg-sky-600 warm:bg-amber-700 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 warm:bg-[#f0e6dc] text-slate-600 dark:text-slate-300 warm:text-[#8c6b4e] hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Recharts Chart Viewport */}
      <div className="mt-6 w-full h-[320px] min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {metricView === 'volume' ? (
            <BarChart data={points} margin={{ top: 20, right: 24, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
              <XAxis
                dataKey="date"
                stroke={chartTheme.axisText}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: chartTheme.grid }}
              />
              <YAxis
                domain={[0, 100]}
                stroke={chartTheme.axisText}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<CustomChartTooltip chartTheme={chartTheme} />} />
              <Bar
                dataKey="sentimentScore"
                name="Sentiment Score"
                fill={chartTheme.barColor}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          ) : (
            <AreaChart data={points} margin={{ top: 20, right: 24, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="sentimentAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartTheme.areaGradientStart} stopOpacity={0.45} />
                  <stop offset="95%" stopColor={chartTheme.areaGradientStart} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
              <XAxis
                dataKey="date"
                stroke={chartTheme.axisText}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: chartTheme.grid }}
              />
              <YAxis
                domain={metricView === 'satisfaction' ? [60, 100] : [1, 5]}
                stroke={chartTheme.axisText}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (metricView === 'satisfaction' ? `${v}%` : `${v}★`)}
              />
              <Tooltip content={<CustomChartTooltip chartTheme={chartTheme} />} />
              <ReferenceLine
                y={metricView === 'satisfaction' ? 90 : 4.5}
                stroke="#10b981"
                strokeDasharray="4 4"
                label={{
                  value: metricView === 'satisfaction' ? 'Excellence Target (90%)' : 'Excellence (4.5★)',
                  fill: '#10b981',
                  fontSize: 11,
                  position: 'insideTopRight',
                }}
              />
              <Area
                type="monotone"
                dataKey={metricView === 'satisfaction' ? 'sentimentScore' : 'rating'}
                name={metricView === 'satisfaction' ? 'Customer Sentiment Score' : 'Customer Star Rating'}
                stroke={chartTheme.linePrimary}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#sentimentAreaGradient)"
                activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey={metricView === 'satisfaction' ? 'rollingSatisfaction' : 'rollingRating'}
                name={metricView === 'satisfaction' ? 'Rolling Satisfaction Trend' : 'Average Rating Trend'}
                stroke={chartTheme.trendLine}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Qualitative Sentiment Highlights & Praise Tags */}
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 warm:border-[#ebd6bc] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Top Praise Tags */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 warm:bg-[#f7efe6] border border-slate-100 dark:border-slate-700 warm:border-[#ebd6bc] space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white warm:text-[#382a1d]">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Top Mentioned Highlights</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stats.praiseThemes.map((themeItem) => (
              <span
                key={themeItem.tag}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 warm:bg-white text-slate-700 dark:text-slate-300 warm:text-[#382a1d] border border-slate-200 dark:border-slate-700 warm:border-[#ebd6bc] font-medium"
              >
                #{themeItem.tag} ({themeItem.count})
              </span>
            ))}
          </div>
        </div>

        {/* Street Satisfaction Breakdown */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 warm:bg-[#f7efe6] border border-slate-100 dark:border-slate-700 warm:border-[#ebd6bc] space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white warm:text-[#382a1d]">
            <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 warm:text-amber-700" />
            <span>Street Satisfaction</span>
          </div>
          <div className="space-y-1">
            {stats.streetBreakdown.map((s) => (
              <div key={s.street} className="flex items-center justify-between text-slate-600 dark:text-slate-300 warm:text-[#8c6b4e]">
                <span>{s.street}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white warm:text-[#382a1d] tabular-nums">
                  {s.score}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Commitment Notice */}
        <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-slate-800/60 warm:bg-[#f7efe6] border border-blue-100 dark:border-slate-700 warm:border-[#ebd6bc] space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-sky-300 warm:text-amber-900">
            <Award className="w-4 h-4 text-blue-600 dark:text-sky-400 warm:text-amber-700" />
            <span>12-Year-Old Detailer Pride</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 warm:text-[#8c6b4e] leading-relaxed">
            Every score represents Bailey’s personal commitment to spotless cupholders, clean carpets, and vacuumed seat seams right on your own driveway.
          </p>
        </div>
      </div>
    </section>
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: SentimentTrendPoint;
    value: number;
    dataKey: string;
    name: string;
  }>;
  chartTheme: {
    cardBg: string;
    cardBorder: string;
    cardText: string;
    subText: string;
  };
}

function CustomChartTooltip({ active, payload, chartTheme }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  if (!point) return null;

  return (
    <div
      style={{
        backgroundColor: chartTheme.cardBg,
        borderColor: chartTheme.cardBorder,
        color: chartTheme.cardText,
      }}
      className="p-3.5 rounded-2xl border-2 shadow-xl text-xs max-w-xs space-y-2 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
        <div>
          <span className="font-bold text-sm block">{point.reviewerName}</span>
          <span className="text-[11px]" style={{ color: chartTheme.subText }}>
            {point.fullDate} · {point.street}
          </span>
        </div>
        <div className="flex text-amber-400">
          {Array.from({ length: point.rating }).map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-current" />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[11px]" style={{ color: chartTheme.subText }}>
          {point.service}
        </span>
        <span
          style={{ backgroundColor: `${point.toneColor}20`, color: point.toneColor }}
          className="px-2 py-0.5 rounded-full font-bold text-[11px] inline-flex items-center gap-1"
        >
          <Heart className="w-3 h-3 fill-current" />
          {point.sentimentScore}% · {point.tier}
        </span>
      </div>

      {point.commentSnippet && (
        <p className="italic text-[11.5px] leading-relaxed pt-1" style={{ color: chartTheme.subText }}>
          “{point.commentSnippet}”
        </p>
      )}

      {point.keywords && point.keywords.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {point.keywords.map((kw) => (
            <span
              key={kw}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              #{kw}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
