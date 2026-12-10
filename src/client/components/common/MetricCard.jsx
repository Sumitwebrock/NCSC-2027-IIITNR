import React, { useEffect, useState } from 'react';

/** Bold colour tile: label top-left, round icon top-right, big figure at the bottom. */
const TILE = {
  teal: { box: 'bg-ncsc-sky text-ncsc-ink', sub: 'text-ncsc-ink/60', icon: 'bg-white/40 text-ncsc-ink' },
  amber: { box: 'bg-ncsc-sun text-ncsc-ink', sub: 'text-ncsc-ink/60', icon: 'bg-white/45 text-ncsc-ink' },
  emerald: { box: 'bg-ncsc-olive text-ncsc-ink', sub: 'text-ncsc-ink/60', icon: 'bg-white/40 text-ncsc-ink' },
  rose: { box: 'bg-ncsc-orchid text-ncsc-ink', sub: 'text-ncsc-ink/60', icon: 'bg-white/40 text-ncsc-ink' },
  navy: { box: 'bg-ncsc-mint text-ncsc-ink', sub: 'text-ncsc-ink/60', icon: 'bg-white/45 text-ncsc-ink' }
};

export const MetricCard = ({ title, value, subtitle, icon, trend, trendPositive, accent = 'teal' }) => {
  const t = TILE[accent];
  return (
    <div
      className={`gloss lift rounded-card p-4 sm:p-5 min-h-[136px] sm:min-h-[148px] flex flex-col justify-between ${t.box}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium leading-snug">{title}</span>
        {icon && (
          <div
            className={`w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-full flex items-center justify-center [&>svg]:!text-current [&>svg]:w-[18px] [&>svg]:h-[18px] ${t.icon}`}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[28px] sm:text-[34px] leading-none font-semibold tracking-tightest">
            <CountUp value={value} />
          </span>
          {trend && <span className={`text-xs font-medium ${trendPositive ? '' : 'opacity-70'}`}>{trend}</span>}
        </div>
        {subtitle && <p className={`mt-1.5 text-xs ${t.sub}`}>{subtitle}</p>}
      </div>
    </div>
  );
};

/** Counts numbers up from zero when the tile appears; leaves text values as they are. */
const CountUp = ({ value }) => {
  const target = typeof value === 'number' ? value : /^\d+$/.test(value) ? Number(value) : null;
  const [n, setN] = useState(target === null ? 0 : 0);

  useEffect(() => {
    if (target === null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(target);
    let raf = 0;
    const start = performance.now();
    const dur = 900;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <>{target === null ? value : n}</>;
};
