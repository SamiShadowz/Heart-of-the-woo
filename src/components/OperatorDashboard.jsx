import { useEffect, useState } from 'react';
import { Banknote, CloudSnow, Inbox, Plus, Radio } from 'lucide-react';
import { SURGE_PRESETS } from '../data/mockData.js';
import { useNow } from '../hooks/useNow.js';
import { ADVANCE_LABEL } from '../utils/jobs.js';
import { getPreset, money, timeAgo } from '../utils/pricing.js';
import { selectStats } from '../state/store.js';
import { AppHeader, ServiceIcon, StatusBadge, SurgeBadge } from './common.jsx';

const RANK = { pending: 0, booked: 1, en_route: 2, in_progress: 3, completed: 4 };

function MoneyField({ value, label, onCommit }) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(Number(value).toFixed(2));
  }, [value, focused]);

  return (
    <div className={`flex items-center rounded-xl border px-2 ${focused ? 'border-sky-600 ring-2 ring-sky-600' : 'border-slate-200'}`}>
      <span className="num text-xs font-bold text-slate-400">$</span>
      <input
        inputMode="decimal"
        aria-label={label}
        value={focused ? text : Number(value).toFixed(2)}
        onFocus={() => {
          setFocused(true);
          setText(String(value));
        }}
        onChange={(event) => {
          const next = event.target.value.replace(/[^0-9.]/g, '').slice(0, 7);
          setText(next);
          if (next !== '' && next !== '.' && !next.endsWith('.')) onCommit(next);
        }}
        onBlur={() => {
          setFocused(false);
          onCommit(text === '' || text === '.' ? 0 : text);
        }}
        className="num h-10 w-full bg-transparent px-1.5 text-right text-sm font-bold outline-none"
      />
    </div>
  );
}

function Kpi({ icon: Icon, label, value, hint, tone = 'text-slate-900' }) {
  return (
    <div className="card p-3.5">
      <div className="flex items-center justify-between">
        <p className="label">{label}</p>
        <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </div>
      <p className={`num mt-2 text-2xl font-bold leading-none ${tone}`}>{value}</p>
      <p className="mt-1.5 text-[11px] font-semibold text-slate-500">{hint}</p>
    </div>
  );
}

export default function OperatorDashboard({ state, dispatch }) {
  const now = useNow(15000);
  const stats = selectStats(state.jobs);
  const preset = getPreset(state.surge.presetId);
  const active = state.jobs
    .filter((job) => job.status !== 'completed')
    .slice()
    .sort((a, b) => RANK[a.status] - RANK[b.status] || b.createdAt - a.createdAt);
  const awaiting = state.jobs.filter((job) => job.status === 'completed' && !job.paid);
  const paid = state.jobs.filter((job) => job.paid && job.status === 'completed');

  return (
    <div className="flex h-full min-h-0 flex-col">
      <AppHeader
        eyebrow="Operator admin"
        title="Dispatch"
        subtitle="Worcester live board"
        right={
          <div className="rounded-xl bg-emerald-500 px-3 py-2 text-right text-white">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-50">Live</p>
            <p className="num text-lg font-bold leading-none">{stats.liveCount}</p>
          </div>
        }
      />

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <section className="grid grid-cols-2 gap-2.5" aria-label="Dispatch metrics">
          <Kpi icon={Radio} label="Live jobs" value={String(stats.liveCount)} hint={`${stats.pendingCount} waiting to accept`} tone="text-sky-700" />
          <Kpi icon={Banknote} label="Revenue" value={money(stats.revenue)} hint={`${stats.completedCount} paid, including tips`} tone="text-emerald-600" />
          <Kpi icon={Inbox} label="Tips" value={money(stats.tips)} hint="From completed ratings" />
          <Kpi
            icon={CloudSnow}
            label="Avg rating"
            value={stats.avgRating == null ? '—' : stats.avgRating.toFixed(1)}
            hint={stats.awaitingPayment ? `${stats.awaitingPayment} awaiting tip` : 'All caught up'}
          />
        </section>

        <section className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold">Storm surge</h2>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                {state.surge.enabled ? `${preset.label} is live on new bookings.` : 'Off. Neighbors see standard rates.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.surge.enabled}
              aria-label="Storm surge"
              onClick={() => dispatch({ type: 'SET_SURGE_ENABLED', enabled: !state.surge.enabled })}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${state.surge.enabled ? 'bg-amber-500' : 'bg-slate-300'}`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${
                  state.surge.enabled ? 'left-7' : 'left-1'
                }`}
              />
              <span className="sr-only">{state.surge.enabled ? 'On' : 'Off'}</span>
            </button>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Surge multiplier">
            {SURGE_PRESETS.map((option) => {
              const selected = option.id === state.surge.presetId;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => dispatch({ type: 'SET_SURGE_PRESET', presetId: option.id })}
                  className={`num rounded-xl border px-1 py-2 text-xs font-bold ${
                    selected
                      ? state.surge.enabled
                        ? 'border-amber-500 bg-amber-100 text-amber-900'
                        : 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-extrabold">Base service prices</h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500">Edits show up on the neighbor booking screen immediately.</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {state.services.map((service) => (
              <li key={service.id} className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <ServiceIcon name={service.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight">{service.name}</p>
                  <p className="text-[11px] font-medium text-slate-400">{service.duration}</p>
                </div>
                <div className="w-24">
                  <MoneyField
                    value={service.basePrice}
                    label={`${service.name} base price`}
                    onCommit={(price) => dispatch({ type: 'SET_PRICE', id: service.id, price })}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold">Active dispatch queue</h2>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SIMULATE_REQUEST', now: Date.now() })}
              className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              New request
            </button>
          </div>
          {active.length === 0 ? (
            <div className="card px-4 py-8 text-center">
              <p className="text-sm font-extrabold">Queue is clear</p>
              <p className="mt-1 text-xs font-medium text-slate-500">New neighbor requests land here.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {active.map((job) => (
                <li key={job.id} className="card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="num text-[11px] font-bold text-slate-400">{job.id}</span>
                        <StatusBadge status={job.status} />
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold">{job.serviceName}</p>
                      <p className="truncate text-xs font-semibold text-slate-500">
                        {job.customer} · {job.address}
                      </p>
                      {job.notes && <p className="mt-1 text-xs font-medium text-slate-400">“{job.notes}”</p>}
                    </div>
                    <div className="text-right">
                      <p className="num text-sm font-bold">{money(job.price)}</p>
                      <div className="mt-1 flex justify-end">{job.surgeLabel && <SurgeBadge label={job.surgeLabel} />}</div>
                      <p className="mt-1 text-[11px] font-semibold text-slate-400">{timeAgo(job.createdAt, now)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'ADVANCE_JOB', id: job.id, now: Date.now() })}
                    className={`mt-3 w-full rounded-xl px-3 py-2.5 text-sm font-bold text-white ${
                      job.status === 'in_progress' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-sky-600 hover:bg-sky-700'
                    }`}
                  >
                    {ADVANCE_LABEL[job.status]}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {awaiting.length > 0 && (
          <section>
            <h2 className="mb-2 px-1 text-sm font-extrabold">Awaiting rating & tip</h2>
            <ul className="flex flex-col gap-2">
              {awaiting.map((job) => (
                <li key={job.id} className="card flex items-center justify-between gap-3 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{job.serviceName}</p>
                    <p className="truncate text-xs font-medium text-slate-500">
                      {job.customer} · {job.address}
                    </p>
                  </div>
                  <span className="num text-sm font-bold text-amber-700">{money(job.price)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {paid.length > 0 && (
          <section className="pb-6">
            <h2 className="mb-2 px-1 text-sm font-extrabold">Paid</h2>
            <ul className="flex flex-col gap-2">
              {paid.map((job) => (
                <li key={job.id} className="card flex items-center justify-between gap-3 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{job.serviceName}</p>
                    <p className="truncate text-xs font-medium text-slate-500">
                      {job.customer}
                      {job.rating ? ` · ${job.rating}★` : ''}
                      {job.tip ? ` · tip ${money(job.tip)}` : ''}
                    </p>
                  </div>
                  <span className="num text-sm font-bold text-emerald-600">{money(job.price + (job.tip || 0))}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
