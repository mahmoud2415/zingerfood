import React, { useEffect, useState } from 'react';
import { Sparkles, PartyPopper, ArrowLeft, X } from 'lucide-react';
import { isNewYearSeason, triggerNewYearFireworks } from './NewYearFireworks';

export { isNewYearSeason, triggerNewYearFireworks };

interface NewYear2027BannerProps {
  onOpenDeals: () => void;
}

const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();
const DISMISS_KEY = 'zinger_ny2027_dismissed';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isNewYear: boolean;
}

function getTimeLeft(): TimeLeft {
  const diff = TARGET_DATE - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isNewYear: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isNewYear: false,
  };
}

const SPARK_POSITIONS = [
  { top: '12%', right: '6%', size: 6, delay: '0s', duration: '2.6s' },
  { top: '24%', right: '18%', size: 4, delay: '0.8s', duration: '3.2s' },
  { top: '72%', right: '10%', size: 5, delay: '0.4s', duration: '2.9s' },
  { top: '18%', left: '12%', size: 6, delay: '1.1s', duration: '2.5s' },
  { top: '65%', left: '7%', size: 4, delay: '0.2s', duration: '3.4s' },
  { top: '42%', left: '22%', size: 3, delay: '1.4s', duration: '2.8s' },
  { top: '80%', right: '32%', size: 4, delay: '0.6s', duration: '3.1s' },
  { top: '14%', left: '38%', size: 5, delay: '1.7s', duration: '2.7s' },
];

export const NewYear2027Banner: React.FC<NewYear2027BannerProps> = ({ onOpenDeals }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft());
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  if (!isNewYearSeason() || dismissed) return null;

  const countdownUnits = [
    { label: 'ثانية', value: timeLeft.seconds },
    { label: 'دقيقة', value: timeLeft.minutes },
    { label: 'ساعة', value: timeLeft.hours },
    { label: 'يوم', value: timeLeft.days },
  ];

  return (
    <section
      dir="rtl"
      className="relative overflow-hidden rounded-3xl border border-zinger-yellow/45 bg-gradient-to-l from-[#171200] via-[#0F0F0F] to-[#1A1300] p-5 sm:p-6 shadow-[0_12px_40px_-14px_rgba(255,208,0,0.28)]"
    >
      {/* Ambient golden glow blobs */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-zinger-yellow/15 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-amber-500/12 blur-3xl pointer-events-none"
      />

      {/* Twinkling golden sparks */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {SPARK_POSITIONS.map((spark, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-zinger-yellow ny-twinkle"
            style={{
              top: spark.top,
              right: spark.right,
              left: spark.left,
              width: `${spark.size}px`,
              height: `${spark.size}px`,
              animationDelay: spark.delay,
              animationDuration: spark.duration,
              boxShadow: '0 0 10px 2px rgba(255, 208, 0, 0.7)',
            }}
          />
        ))}
      </div>

      {/* Dismiss button */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="إخفاء بانر رأس السنة"
        className="absolute top-3 left-3 z-20 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-5">
        {/* Right side: Crown + 2027 message */}
        <div className="text-center lg:text-right space-y-2.5 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinger-yellow/15 border border-zinger-yellow/35 text-zinger-yellow text-[11px] font-cairo font-black">
            <Sparkles className="w-3.5 h-3.5 fill-zinger-yellow" />
            <span>{timeLeft.isNewYear ? 'سنة جديدة سعيدة!' : 'احتفالات رأس السنة'}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5">
            {/* Brand Crown SVG matching Zinger Logo */}
            <svg
              viewBox="0 0 64 44"
              className="w-10 h-7 shrink-0 drop-shadow-[0_0_12px_rgba(255,208,0,0.45)] ny-float"
              aria-hidden="true"
            >
              <circle cx="8" cy="14" r="3" fill="#FFD000" />
              <circle cx="20" cy="7" r="3.2" fill="#FFD000" />
              <circle cx="32" cy="4" r="3.8" fill="#FFD000" />
              <circle cx="44" cy="7" r="3.2" fill="#FFD000" />
              <circle cx="56" cy="14" r="3" fill="#FFD000" />
              <path
                d="M12 37 L8 20 L21 26 L32 11 L43 26 L56 20 L52 37 C40 33 24 33 12 37 Z"
                fill="#FFD000"
              />
            </svg>

            <h2 className="font-cairo font-black text-xl sm:text-2xl text-white leading-tight">
              {timeLeft.isNewYear ? (
                <>
                  كل عام وأنتم بخير{' '}
                  <span className="ny-shimmer-text font-heading font-black">2027</span>
                </>
              ) : (
                <>
                  استقبل{' '}
                  <span className="ny-shimmer-text font-heading font-black">2027</span>{' '}
                  بطعم زينجر
                </>
              )}
            </h2>
          </div>

          <p className="font-cairo text-xs sm:text-sm text-zinc-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            {timeLeft.isNewYear
              ? 'مطعم زينجر يتمنى لكم عاماً مليئاً بالسعادة والطعم الأصلي في فروع فاقوس والإسماعيلية وأبو كبير.'
              : 'جهّز لمتك وأجوائك لسهرة رأس السنة مع أشهى برجر وبيتزا وكريب وشاورما من أقرب فرع ليك.'}
          </p>
        </div>

        {/* Center / Left: Countdown or Celebration Badge + Actions */}
        <div className="flex flex-col items-center lg:items-end gap-3.5 shrink-0 w-full sm:w-auto">
          {!timeLeft.isNewYear ? (
            <div
              className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full sm:w-auto"
              dir="ltr"
              aria-label="العد التنازلي لرأس السنة 2027"
            >
              {[...countdownUnits].reverse().map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center min-w-[60px] sm:min-w-[68px] py-2 px-2 rounded-2xl bg-black/65 border border-zinger-yellow/30 backdrop-blur-sm shadow-inner"
                >
                  <span className="font-heading font-black text-lg sm:text-2xl text-zinger-yellow tabular-nums leading-none">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="font-cairo font-bold text-[10px] text-zinc-400 mt-1">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-2.5 rounded-2xl bg-zinger-yellow/15 border border-zinger-yellow/40 text-zinger-yellow font-cairo font-black text-sm flex items-center gap-2">
              <PartyPopper className="w-4 h-4" />
              <span>Happy New Year 2027!</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={triggerNewYearFireworks}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinger-yellow/50 text-zinger-yellow font-cairo font-black text-xs transition-all active:scale-95 shadow-sm"
            >
              <PartyPopper className="w-4 h-4" />
              <span>احتفل معانا</span>
            </button>

            <button
              type="button"
              onClick={onOpenDeals}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-zinger-yellow hover:bg-zinger-yellowHover text-black font-cairo font-black text-xs transition-all active:scale-95 shadow-glow-yellow-sm"
            >
              <span>عروض السهرة</span>
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
