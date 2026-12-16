import { useState } from 'react';
import { Camera, Check, Star } from 'lucide-react';
import { SHOVELERS } from '../data/mockData.js';
import { formatTime, money, sanitizeMoney } from '../utils/pricing.js';
import { AppHeader, Avatar, VerifiedBadge } from './common.jsx';

const TIP_PRESETS = [0, 5, 10, 15];

function VerificationPhoto({ job }) {
  return (
    <figure className="card shrink-0 overflow-hidden">
      <div className="relative h-44 bg-gradient-to-b from-sky-300 via-sky-100 to-slate-100">
        <svg viewBox="0 0 360 180" className="absolute inset-0 h-full w-full" role="img" aria-label="Cleared driveway and walkway">
          <rect width="360" height="180" fill="#e0f2fe" />
          <path d="M0 110 C60 90 90 130 150 112 C210 94 240 128 360 100 V180 H0 Z" fill="#f8fafc" />
          <path d="M40 118 H150 L168 168 H22 Z" fill="#94a3b8" />
          <path d="M58 118 H132 L146 168 H44 Z" fill="#cbd5e1" />
          <rect x="196" y="78" width="92" height="70" rx="2" fill="#0f172a" />
          <polygon points="184,82 242,40 300,82" fill="#0369a1" />
          <rect x="230" y="108" width="24" height="40" fill="#f8fafc" />
          <rect x="206" y="96" width="16" height="14" fill="#7dd3fc" />
          <rect x="262" y="96" width="16" height="14" fill="#7dd3fc" />
          <path d="M150 128 C190 120 210 150 250 140" fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
          <circle cx="28" cy="36" r="10" fill="#fff" opacity="0.9" />
          <circle cx="70" cy="28" r="6" fill="#fff" opacity="0.75" />
          <circle cx="330" cy="48" r="5" fill="#fff" opacity="0.8" />
        </svg>
        <div className="absolute left-3 top-3">
          <VerifiedBadge>Cleared & verified</VerifiedBadge>
        </div>
        <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="num">{formatTime(job.completedAt)}</span>
        </div>
      </div>
      <figcaption className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-sm font-extrabold text-slate-900">{job.address}</p>
          <p className="text-xs font-medium text-slate-500">{job.serviceName} photographed at the curb</p>
        </div>
        <span className="num text-xs font-bold text-slate-400">{job.id}</span>
      </figcaption>
    </figure>
  );
}

function ReceiptRow({ label, value, emphasis = false, negative = false }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${emphasis ? 'text-base' : 'text-sm'}`}>
      <span className={emphasis ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-500'}>{label}</span>
      <span className={`num font-bold ${emphasis ? 'text-lg text-slate-900' : negative ? 'text-amber-700' : 'text-slate-800'}`}>
        {value}
      </span>
    </div>
  );
}

export default function RatingTipping({ job, dispatch }) {
  const shoveler = SHOVELERS.find((person) => person.id === job.shovelerId) || null;
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [preset, setPreset] = useState(5);
  const [custom, setCustom] = useState('');
  const [usingCustom, setUsingCustom] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const tip = usingCustom ? sanitizeMoney(custom === '' || custom === '.' ? 0 : custom, { min: 0, max: 500 }) : preset;
  const total = Math.round((job.price + tip) * 100) / 100;
  const shownStars = hover || stars;

  function submit(event) {
    event.preventDefault();
    if (!stars) {
      setError('Choose a star rating before you submit.');
      return;
    }
    dispatch({
      type: 'SUBMIT_RATING',
      id: job.id,
      rating: stars,
      tip,
      feedback,
      now: Date.now(),
    });
  }

  return (
    <form onSubmit={submit} className="flex h-full min-h-0 flex-col">
      <AppHeader
        eyebrow={<span className="num">{job.id}</span>}
        title="Job complete"
        subtitle={shoveler ? `${shoveler.name} finished ${job.serviceName.toLowerCase()}` : job.serviceName}
      />

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <VerificationPhoto job={job} />

        <section className="card p-4">
          <div className="flex items-center gap-3">
            {shoveler ? <Avatar initials={shoveler.initials} /> : null}
            <div>
              <h2 className="text-sm font-extrabold">Rate {shoveler ? shoveler.name : 'your shoveler'}</h2>
              <p className="text-xs font-medium text-slate-500">How did the clear go?</p>
            </div>
          </div>
          <div className="mt-3 flex justify-between" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((value) => {
              const filled = value <= shownStars;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={stars === value}
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  onMouseEnter={() => setHover(value)}
                  onMouseLeave={() => setHover(0)}
                  onFocus={() => setHover(value)}
                  onBlur={() => setHover(0)}
                  onClick={() => {
                    setStars(value);
                    setError('');
                  }}
                  className="focus-ring rounded-xl p-1.5"
                >
                  <Star
                    className={`h-9 w-9 ${filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300'}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-extrabold">Add a tip</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">100% goes to your shoveler. Optional.</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {TIP_PRESETS.map((amount) => {
              const active = !usingCustom && preset === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setPreset(amount);
                    setUsingCustom(false);
                    setCustom('');
                  }}
                  className={`rounded-xl border px-2 py-2.5 text-sm font-extrabold transition ${
                    active ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="num">{amount === 0 ? '$0' : money(amount, { compact: true })}</span>
                </button>
              );
            })}
          </div>
          <label className="mt-3 block">
            <span className="label">Custom tip</span>
            <div
              className={`mt-1.5 flex items-center rounded-xl border px-3 ${
                usingCustom ? 'border-sky-600 ring-2 ring-sky-600' : 'border-slate-200'
              }`}
            >
              <span className="num text-sm font-bold text-slate-400">$</span>
              <input
                inputMode="decimal"
                value={custom}
                aria-label="Custom tip amount"
                placeholder="0.00"
                onChange={(event) => {
                  const next = event.target.value.replace(/[^0-9.]/g, '').slice(0, 7);
                  setCustom(next);
                  setUsingCustom(next !== '');
                }}
                className="num h-11 w-full bg-transparent px-2 text-sm font-bold outline-none"
              />
            </div>
          </label>
        </section>

        <section className="card space-y-2 p-4">
          <h2 className="text-sm font-extrabold">Receipt</h2>
          <ReceiptRow label={job.serviceName} value={money(job.basePrice)} />
          {job.surgeAmount > 0 && (
            <ReceiptRow label={`Storm surge ${job.surgeLabel || ''}`.trim()} value={`+${money(job.surgeAmount)}`} />
          )}
          <ReceiptRow label="Tip" value={tip > 0 ? `+${money(tip)}` : money(0)} />
          <div className="border-t border-dashed border-slate-200 pt-2">
            <ReceiptRow label="Total" value={money(total)} emphasis />
          </div>
        </section>

        <label className="block">
          <span className="label px-1">Feedback</span>
          <textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value.slice(0, 280))}
            rows={3}
            placeholder="Anything dispatch should know for next time?"
            className="card mt-1.5 w-full resize-none px-3.5 py-3 text-sm font-medium outline-none ring-sky-600 placeholder:text-slate-400 focus:ring-2"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <button type="submit" className="btn-primary focus-ring w-full">
          <Check className="h-4 w-4" aria-hidden="true" />
          Submit & Complete
          <span className="num">{money(total)}</span>
        </button>
      </div>
    </form>
  );
}
