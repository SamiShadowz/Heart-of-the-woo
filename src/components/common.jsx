import {
  Car,
  CloudSnow,
  Footprints,
  House,
  Snowflake,
  Star,
  Wind,
} from 'lucide-react';
import { STATUS_META } from '../utils/jobs.js';

const ICONS = {
  car: Car,
  footprints: Footprints,
  house: House,
  snowflake: Snowflake,
};

export function ServiceIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICONS[name] || CloudSnow;
  return <Icon className={className} aria-hidden="true" />;
}

export function Logo({ size = 'md' }) {
  const box = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  return (
    <div className={`${box} flex shrink-0 items-center justify-center bg-sky-600 text-white shadow-inner`}>
      <Snowflake className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
    </div>
  );
}

// Navy app header used by every neighbor screen.
export function AppHeader({ eyebrow, title, subtitle, right, children, className = '' }) {
  return (
    <header className={`relative z-30 bg-slate-900 px-5 pb-5 pt-4 text-white ${className}`}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-600/20 blur-2xl" />
      </div>
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            {eyebrow && <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">{eyebrow}</p>}
            <h1 className="text-lg font-extrabold leading-tight">{title}</h1>
            {subtitle && <p className="text-xs font-medium text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {right}
      </div>
      {children && <div className="relative mt-4">{children}</div>}
    </header>
  );
}

export function StatusBadge({ status, className = '' }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${meta.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function SurgeBadge({ label, className = '' }) {
  if (!label) return null;
  return (
    <span
      className={`num inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-500/40 ${className}`}
    >
      <Wind className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}

export function VerifiedBadge({ children = 'Verified' }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Avatar({ initials, size = 'md' }) {
  const dims = size === 'lg' ? 'h-14 w-14 text-lg' : size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-11 w-11 text-sm';
  return (
    <div
      className={`${dims} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-sky-700 font-extrabold text-white ring-2 ring-white`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function RatingPill({ rating }) {
  return (
    <span className="num inline-flex items-center gap-1 text-xs font-bold text-slate-700">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      {Number(rating).toFixed(1)}
    </span>
  );
}
