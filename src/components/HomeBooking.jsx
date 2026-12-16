import { useMemo, useState } from 'react';
import { Check, Clock, CloudSnow, MapPin, Wind } from 'lucide-react';
import { STORM_INFO, WORCESTER_ADDRESSES } from '../data/mockData.js';
import { getPreset, money, priceWithSurge } from '../utils/pricing.js';
import { AppHeader, ServiceIcon, SurgeBadge } from './common.jsx';

function formatAddress(value) {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  return /worcester/i.test(trimmed) ? trimmed : `${trimmed}, Worcester, MA`;
}

export default function HomeBooking({ services, surge, draft, onDraft, onRequest }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  const query = draft.address.trim().toLowerCase();
  const matches = useMemo(() => {
    const pool = WORCESTER_ADDRESSES.filter((line) => line.toLowerCase().includes(query));
    return (pool.length ? pool : WORCESTER_ADDRESSES).slice(0, 5);
  }, [query]);

  const selected = services.find((service) => service.id === draft.serviceId) || null;
  const pricing = selected ? priceWithSurge(selected.basePrice, surge) : null;
  const surgeLabel = getPreset(surge.presetId).label;
  const presetActive = surge.enabled;

  function chooseAddress(line) {
    onDraft({ address: line });
    setOpen(false);
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    if (!draft.address.trim()) {
      setError('Enter a Worcester address so dispatch knows where to send a shoveler.');
      return;
    }
    if (!selected) {
      setError('Choose a service to continue.');
      return;
    }
    setError('');
    onRequest({
      serviceId: selected.id,
      address: formatAddress(draft.address),
      notes: draft.notes.trim(),
    });
  }

  return (
    <form onSubmit={submit} className="flex h-full min-h-0 flex-col">
      <AppHeader
        className="pb-4"
        eyebrow="On-demand shoveling"
        title="Heart of the Woo"
        subtitle="Worcester, MA"
        right={
          <div className="rounded-xl bg-white/10 px-3 py-2 text-right ring-1 ring-inset ring-white/10">
            <p className="num text-sm font-bold leading-none">28°F</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-sky-200">Snow</p>
          </div>
        }
      >
        <div className="relative">
          <label className="block">
            <span className="sr-only">Worcester address</span>
            <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-3 text-slate-900 shadow-card ring-1 ring-slate-200">
              <MapPin className="h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
              <input
                value={draft.address}
                onChange={(event) => {
                  onDraft({ address: event.target.value });
                  setError('');
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => {
                  window.setTimeout(() => setOpen(false), 120);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && open && matches[0]) {
                    const exact = matches.some((line) => line.toLowerCase() === draft.address.trim().toLowerCase());
                    if (!exact) {
                      event.preventDefault();
                      chooseAddress(matches[0]);
                    }
                  }
                }}
                placeholder="Street address in Worcester"
                autoComplete="street-address"
                aria-autocomplete="list"
                aria-expanded={open}
                className="w-full bg-transparent text-sm font-semibold outline-none placeholder:font-medium placeholder:text-slate-400"
              />
            </div>
          </label>
          {open && (
            <ul className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl">
              {matches.map((line) => (
                <li key={line}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseAddress(line)}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold hover:bg-sky-50"
                  >
                    <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>{line}</span>
                    <span className="ml-auto text-xs font-medium text-slate-400">Worcester, MA</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </AppHeader>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        <section
          className={`rounded-2xl border px-4 py-3 shadow-card ${
            presetActive ? 'border-amber-300 bg-amber-100 text-amber-950' : 'border-slate-200 bg-white text-slate-800'
          }`}
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                presetActive ? 'bg-amber-500 text-white' : 'bg-sky-100 text-sky-700'
              }`}
            >
              {presetActive ? <Wind className="h-5 w-5" aria-hidden="true" /> : <CloudSnow className="h-5 w-5" aria-hidden="true" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="label">Storm status</p>
                {presetActive ? (
                  <span className="num inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-500/50">
                    <Wind className="h-3 w-3" aria-hidden="true" />
                    {surgeLabel}
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    Standard rates
                  </span>
                )}
              </div>
              <h2 className="mt-0.5 text-sm font-extrabold">{STORM_INFO.name}</h2>
              <p className="mt-1 text-xs font-medium leading-relaxed opacity-80">
                {presetActive
                  ? `${STORM_INFO.forecast}. ${STORM_INFO.window}. Storm surge is on every service.`
                  : STORM_INFO.standardNote}
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-end justify-between px-1">
            <h2 className="text-sm font-extrabold text-slate-900">Choose a service</h2>
            <p className="text-[11px] font-semibold text-slate-500">Priced for this storm</p>
          </div>
          <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Shoveling services">
            {services.map((service) => {
              const quote = priceWithSurge(service.basePrice, surge);
              const active = service.id === draft.serviceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onDraft({ serviceId: service.id })}
                  className={`card flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition ${
                    active ? 'border-sky-600 ring-2 ring-sky-600' : 'hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <ServiceIcon name={service.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900">{service.name}</p>
                      <p className="num text-sm font-bold text-slate-900">{money(quote.total)}</p>
                    </div>
                    <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-500">{service.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {service.duration}
                      </span>
                      {quote.surgeAmount > 0 && (
                        <span className="num text-[11px] font-semibold text-slate-400 line-through">{money(quote.base)}</span>
                      )}
                      {quote.surgeLabel && <SurgeBadge label={quote.surgeLabel} />}
                      {service.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            service.badge === 'Best value'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {service.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  <div
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      active ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {active && <Check className="h-3 w-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <label className="block">
          <span className="label px-1">Note for your shoveler</span>
          <textarea
            value={draft.notes}
            onChange={(event) => onDraft({ notes: event.target.value.slice(0, 180) })}
            rows={2}
            placeholder="Gate code, buried mailbox, cars in the driveway…"
            className="card mt-1.5 w-full resize-none px-3.5 py-3 text-sm font-medium text-slate-800 outline-none ring-sky-600 placeholder:text-slate-400 focus:ring-2"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>{selected ? selected.name : 'No service selected'}</span>
          <span className="num text-sm font-bold text-slate-900">{pricing ? money(pricing.total) : '--'}</span>
        </div>
        <button type="submit" className="btn-primary focus-ring w-full" disabled={!selected}>
          Request Shoveler
          {pricing && <span className="num font-bold">{money(pricing.total)}</span>}
        </button>
      </div>
    </form>
  );
}
