import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Car,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  ExternalLink,
  MapPin,
  RefreshCw,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';

interface WeatherPageProps {
  onNavigate: (page: PageId) => void;
}

interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
}

interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  rainChance: number;
  rainSum: number;
  windMax: number;
}

interface WeatherPayload {
  fetchedDateKey: string;
  updatedAtLabel: string;
  current: CurrentWeather;
  daily: DailyForecast[];
}

// Urpeth Grange, Ouston / Chester-le-Street, County Durham, UK
const URPETH_LAT = 54.8854;
const URPETH_LON = -1.6133;
const STORAGE_KEY = 'bailey_urpeth_weather_v1';

function getTodayUkDateKey(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/London',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function describeWmoCode(code: number): {
  label: string;
  carTip: string;
  suitability: 'great' | 'okay' | 'wet';
  Icon: typeof Sun;
  iconColor: string;
  badgeClass: string;
} {
  if (code === 0) {
    return {
      label: 'Clear Sky',
      carTip: 'Awesome dry driveway weather — ideal for opening all car doors and hoovering!',
      suitability: 'great',
      Icon: Sun,
      iconColor: 'text-amber-500',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Mainly Sunny' : 'Partly Cloudy',
      carTip: 'Great conditions! Dry outside with lovely fresh air while I clean inside.',
      suitability: 'great',
      Icon: CloudSun,
      iconColor: 'text-amber-500',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  }
  if (code === 3) {
    return {
      label: 'Overcast / Cloudy',
      carTip: 'Dry and overcast — actually brilliant for cleaning screens without sun glare!',
      suitability: 'great',
      Icon: Cloud,
      iconColor: 'text-slate-500',
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Foggy / Misty',
      carTip: 'Damp air around Urpeth — wipe-downs are fine, though seats dry a bit slower.',
      suitability: 'okay',
      Icon: CloudFog,
      iconColor: 'text-slate-500',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      label: 'Light Drizzle',
      carTip: 'Spitting lightly — better under a carport or wait for a brighter dry slot.',
      suitability: 'wet',
      Icon: CloudDrizzle,
      iconColor: 'text-sky-600',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: code >= 80 ? 'Rain Showers' : 'Rainy',
      carTip: 'Wet driveway alert! Pick one of the dry upcoming days so rain doesn’t blow inside.',
      suitability: 'wet',
      Icon: CloudRain,
      iconColor: 'text-blue-600',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      label: 'Snow / Sleet',
      carTip: 'Too chilly and snowy for outdoor hoovering today — stay warm indoors!',
      suitability: 'wet',
      Icon: CloudSnow,
      iconColor: 'text-cyan-600',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    };
  }
  if (code >= 95) {
    return {
      label: 'Thunderstorm',
      carTip: 'Stormy skies! No electrical extension cords outdoors during thunder or rain.',
      suitability: 'wet',
      Icon: CloudLightning,
      iconColor: 'text-amber-600',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    };
  }
  return {
    label: 'Mild Weather',
    carTip: 'Good conditions for an interior car clean on your driveway.',
    suitability: 'okay',
    Icon: CloudSun,
    iconColor: 'text-sky-600',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
  };
}

function formatDayName(isoDate: string, idx: number): string {
  if (idx === 0) return 'Today';
  if (idx === 1) return 'Tomorrow';
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(dt);
  } catch {
    return isoDate;
  }
}

export function WeatherPage({ onNavigate }: WeatherPageProps) {
  const [weather, setWeather] = useState<WeatherPayload | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as WeatherPayload;
      if (parsed && parsed.fetchedDateKey === getTodayUkDateKey()) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        latitude: String(URPETH_LAT),
        longitude: String(URPETH_LON),
        current:
          'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
        daily:
          'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
        wind_speed_unit: 'mph',
        timezone: 'Europe/London',
        forecast_days: '7',
      });

      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Could not reach live weather forecast');
      }

      const data = (await res.json()) as {
        current?: {
          temperature_2m: number;
          apparent_temperature: number;
          relative_humidity_2m: number;
          wind_speed_10m: number;
          precipitation: number;
          weather_code: number;
          is_day: number;
        };
        daily?: {
          time: string[];
          weather_code: number[];
          temperature_2m_max: number[];
          temperature_2m_min: number[];
          precipitation_probability_max: number[];
          precipitation_sum: number[];
          wind_speed_10m_max: number[];
        };
      };

      if (!data.current || !data.daily) {
        throw new Error('Incomplete weather data received');
      }

      const dailyList: DailyForecast[] = data.daily.time.map((date, idx) => ({
        date,
        weatherCode: data.daily!.weather_code[idx] ?? 0,
        tempMax: Math.round(data.daily!.temperature_2m_max[idx] ?? 0),
        tempMin: Math.round(data.daily!.temperature_2m_min[idx] ?? 0),
        rainChance: Math.round(data.daily!.precipitation_probability_max[idx] ?? 0),
        rainSum: Number((data.daily!.precipitation_sum[idx] ?? 0).toFixed(1)),
        windMax: Math.round(data.daily!.wind_speed_10m_max[idx] ?? 0),
      }));

      const nowLabel = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

      const nextPayload: WeatherPayload = {
        fetchedDateKey: getTodayUkDateKey(),
        updatedAtLabel: nowLabel,
        current: {
          temperature: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(data.current.apparent_temperature),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          precipitation: Number((data.current.precipitation ?? 0).toFixed(1)),
          weatherCode: data.current.weather_code,
          isDay: data.current.is_day === 1,
        },
        daily: dailyList,
      };

      setWeather(nextPayload);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPayload));
      } catch {
        // Ignore storage quota issues
      }
    } catch {
      setError('Could not load today’s live Urpeth weather right now. Tap refresh to try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWeather();
  }, [fetchWeather]);

  // Automatically refresh if the calendar rolls over to a new day while open
  useEffect(() => {
    const checkNewDay = window.setInterval(() => {
      if (weather && weather.fetchedDateKey !== getTodayUkDateKey()) {
        void fetchWeather();
      }
    }, 60 * 1000);
    return () => window.clearInterval(checkNewDay);
  }, [weather, fetchWeather]);

  const { siteContent } = useSiteContent();
  const currentInfo = weather ? describeWmoCode(weather.current.weatherCode) : null;
  const CurrentIcon = currentInfo?.Icon ?? Sun;

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 animate-gentle-bob text-cyan-600" />
              <span>{siteContent.pageHeaders.weatherKicker}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {siteContent.pageHeaders.weatherTitleStart}{' '}
              <span className="bg-gradient-to-r from-sky-600 via-cyan-600 to-amber-500 bg-clip-text text-transparent">
                {siteContent.pageHeaders.weatherTitleHighlight}
              </span>
            </h1>
            <p className="mt-2.5 text-base text-slate-600 max-w-2xl leading-relaxed">
              {siteContent.pageHeaders.weatherSubtitle}
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => void fetchWeather()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-100 to-cyan-100 border-2 border-sky-300 hover:border-blue-600 text-slate-900 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 text-blue-600 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Updating...' : siteContent.pageHeaders.weatherRefreshButton}</span>
          </motion.button>
        </motion.div>

        {error && !weather && (
          <div
            role="alert"
            className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-sm font-semibold"
          >
            {error}
          </div>
        )}

        {/* Current Conditions Hero Card */}
        {weather && currentInfo ? (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/75 to-amber-50/50 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_10px_0_0_rgba(14,165,233,0.18)]"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-sky-500 via-cyan-400 via-amber-400 to-orange-400 animate-gradient-flow"
            />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-1">
              <div className="flex items-center gap-5">
                <motion.div
                  whileHover={{ rotate: 10, scale: 1.06 }}
                  className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-100 via-sky-100 to-cyan-100 border-2 border-sky-300 flex items-center justify-center shrink-0 shadow-xs"
                >
                  <CurrentIcon
                    className={`w-11 h-11 ${currentInfo.iconColor} ${
                      weather.current.weatherCode === 0 ? 'animate-spin-slow' : 'animate-gentle-bob'
                    }`}
                  />
                </motion.div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-bold ${currentInfo.badgeClass}`}
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>
                      {currentInfo.suitability === 'great'
                        ? siteContent.pageHeaders.weatherGreatBadge
                        : currentInfo.suitability === 'okay'
                        ? siteContent.pageHeaders.weatherOkayBadge
                        : siteContent.pageHeaders.weatherWetBadge}
                    </span>
                  </span>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-mono text-4xl sm:text-5xl font-extrabold text-slate-900 tabular-nums">
                      {weather.current.temperature}°C
                    </span>
                    <span className="font-display text-xl font-bold text-slate-700">
                      {currentInfo.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Updated: {weather.updatedAtLabel} (UK time)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.05 }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 text-center"
                >
                  <Thermometer className="w-4 h-4 text-amber-600 mx-auto" />
                  <p className="mt-1 font-mono text-base font-extrabold text-slate-900 tabular-nums">
                    {weather.current.feelsLike}°C
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">Feels like</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.1 }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 to-cyan-50 border-2 border-cyan-200 text-center"
                >
                  <Wind className="w-4 h-4 text-cyan-600 mx-auto" />
                  <p className="mt-1 font-mono text-base font-extrabold text-slate-900 tabular-nums">
                    {weather.current.windSpeed} mph
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">Wind</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.15 }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 text-center"
                >
                  <Droplets className="w-4 h-4 text-emerald-600 mx-auto" />
                  <p className="mt-1 font-mono text-base font-extrabold text-slate-900 tabular-nums">
                    {weather.current.humidity}%
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">Humidity</p>
                </motion.div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-200/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-800">
                <Umbrella className="w-5 h-5 text-blue-600 shrink-0 animate-wiggle" />
                <span>{siteContent.pageHeaders.weatherMeteoPrompt}</span>
              </div>
              <a
                href={siteContent.pageHeaders.weatherMeteoUrl || 'https://meteo.uk/45051/urpeth'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
              >
                <span>{siteContent.pageHeaders.weatherMeteoUrl || 'https://meteo.uk/45051/urpeth'}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </motion.section>
        ) : loading ? (
          <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-center text-sm font-semibold text-slate-600">
            Loading live Urpeth weather forecast...
          </div>
        ) : null}

        {/* 7-Day Daily Updating Forecast */}
        {weather && weather.daily.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span>{siteContent.pageHeaders.weatherForecastTitle}</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {siteContent.pageHeaders.weatherAutoRefreshNote}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {weather.daily.map((day, idx) => {
                const info = describeWmoCode(day.weatherCode);
                const DayIcon = info.Icon;
                const isToday = idx === 0;
                return (
                  <motion.div
                    key={day.date}
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    whileHover={{ y: -6, scale: 1.03, rotate: idx % 2 === 0 ? -0.8 : 0.8 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20, delay: idx * 0.045 }}
                    className={`rounded-3xl p-5 border-2 backdrop-blur-sm flex flex-col justify-between ${
                      isToday
                        ? 'bg-gradient-to-br from-sky-50 via-white to-amber-50/70 border-blue-500 shadow-[0_7px_0_0_rgba(37,99,235,0.2)]'
                        : 'bg-white/95 border-sky-200 shadow-[0_6px_0_0_rgba(14,165,233,0.12)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-base font-extrabold text-slate-900">
                          {formatDayName(day.date, idx)}
                        </p>
                        <DayIcon
                          className={`w-6 h-6 shrink-0 ${info.iconColor} ${
                            day.weatherCode === 0 ? 'animate-spin-slow' : 'animate-gentle-bob'
                          }`}
                        />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {info.label}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                        {day.tempMax}°{' '}
                        <span className="text-slate-400 font-semibold">/ {day.tempMin}°</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-sky-100/80 border border-sky-200 px-2 py-0.5 rounded-lg tabular-nums">
                        <Droplets className="w-3 h-3" />
                        {day.rainChance}%
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-cyan-600 to-amber-500 rounded-3xl p-6 sm:p-8 shadow-[0_10px_0_0_rgba(14,165,233,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-white animate-gradient-flow"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-white/15 animate-orbit-float"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-12 w-20 h-20 rounded-full bg-amber-200/25 animate-gentle-bob"
          />
          <div className="relative z-10">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {siteContent.pageHeaders.weatherCtaTitle}
            </h2>
            <p className="mt-1 text-sm text-sky-50">
              {siteContent.pageHeaders.weatherCtaSubtitle}
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('book')}
            className="btn-shimmer relative z-10 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-sky-50 text-blue-700 text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(15,23,42,0.22)] group"
          >
            <span>{siteContent.navLabels.bookCta}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
