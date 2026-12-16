import { useEffect, useRef, useState } from 'react';
import { Check, MapPin, Send, Timer, Truck } from 'lucide-react';
import { QUICK_REPLIES, SHOVELERS } from '../data/mockData.js';
import { useNow } from '../hooks/useNow.js';
import { SIMULATE_LABEL, STAGES, autoReply, stageIndex } from '../utils/jobs.js';
import { formatClock, formatTime, money } from '../utils/pricing.js';
import { AppHeader, Avatar, RatingPill, StatusBadge, SurgeBadge } from './common.jsx';

function etaCopy(job, now) {
  if (job.status === 'in_progress') return { label: 'On site', detail: 'Shoveling now' };
  if (job.status === 'completed') return { label: 'Done', detail: 'Photo coming up' };
  if (!job.etaAt) return { label: '--:--', detail: 'ETA after a shoveler accepts' };
  const remaining = job.etaAt - now;
  if (remaining <= 0) return { label: 'Now', detail: 'Pulling up' };
  if (remaining < 60 * 1000) return { label: formatClock(remaining), detail: 'Less than a minute' };
  const mins = Math.round(remaining / 60000);
  return { label: `${mins} min`, detail: `Arriving ${formatTime(job.etaAt)}` };
}

export default function ActiveJobChat({ job, dispatch }) {
  const now = useNow(1000);
  const [text, setText] = useState('');
  const endRef = useRef(null);
  const replyTimers = useRef(new Set());

  const shoveler = SHOVELERS.find((person) => person.id === job.shovelerId) || null;
  const current = stageIndex(job.status);
  const eta = etaCopy(job, now);
  const canAdvance = job.status !== 'completed';

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [job.messages.length]);

  useEffect(() => {
    const timers = replyTimers.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  function send(raw) {
    const message = raw.trim();
    if (!message) return;
    const sentAt = Date.now();
    dispatch({ type: 'SEND_MESSAGE', id: job.id, from: 'neighbor', text: message.slice(0, 400), now: sentAt });
    setText('');
    const from = shoveler ? 'shoveler' : 'dispatch';
    const reply = autoReply(message, Boolean(shoveler));
    const timer = window.setTimeout(() => {
      replyTimers.current.delete(timer);
      dispatch({ type: 'SEND_MESSAGE', id: job.id, from, text: reply, now: Date.now() });
    }, 700);
    replyTimers.current.add(timer);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <AppHeader
        eyebrow={<span className="num">{job.id}</span>}
        title={job.serviceName}
        subtitle={job.address}
        right={<StatusBadge status={job.status} />}
      >
        <ol className="grid grid-cols-4 gap-1" aria-label="Job progress">
          {STAGES.map((stage, index) => {
            const done = index < current;
            const active = index === current;
            return (
              <li key={stage.key} className="flex flex-col items-center gap-1.5 text-center">
                <div className="flex w-full items-center">
                  <span className={`h-0.5 flex-1 ${index === 0 ? 'bg-transparent' : done || active ? 'bg-sky-400' : 'bg-slate-700'}`} />
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      done
                        ? 'bg-sky-500 text-white'
                        : active
                          ? 'bg-white text-sky-700 ring-4 ring-sky-500/40'
                          : 'bg-slate-800 text-slate-500 ring-1 ring-slate-700'
                    }`}
                    aria-hidden="true"
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={`h-0.5 flex-1 ${
                      index === STAGES.length - 1 ? 'bg-transparent' : index < current ? 'bg-sky-400' : 'bg-slate-700'
                    }`}
                  />
                </div>
                <span className={`text-[10px] font-bold leading-tight ${active ? 'text-white' : 'text-slate-400'}`}>
                  {stage.label}
                </span>
              </li>
            );
          })}
        </ol>
      </AppHeader>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <button
          type="button"
          className="btn-ghost focus-ring w-full border-dashed border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100"
          disabled={!canAdvance}
          onClick={() => dispatch({ type: 'ADVANCE_JOB', id: job.id, now: Date.now() })}
        >
          Simulate next stage
          {canAdvance && <span className="font-extrabold">{SIMULATE_LABEL[job.status]}</span>}
        </button>

        <section className="card p-4">
          {shoveler ? (
            <div className="flex items-center gap-3">
              <Avatar initials={shoveler.initials} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-base font-extrabold">{shoveler.name}</h2>
                  <RatingPill rating={shoveler.rating} />
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {shoveler.neighborhood} · {shoveler.jobs} jobs
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                  <Truck className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  {shoveler.vehicle}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900 px-3 py-2 text-right text-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">ETA</p>
                <p className="num text-lg font-bold leading-none">{eta.label}</p>
                <p className="mt-1 text-[10px] font-medium text-slate-300">{eta.detail}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Timer className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold">Matching a shoveler</h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Dispatch is assigning someone near {job.address}. Accept the job from the operator board, or simulate the next stage.
                </p>
              </div>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              {job.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {job.surgeLabel && <SurgeBadge label={job.surgeLabel} />}
              <span className="num text-sm font-bold text-slate-900">{money(job.price)}</span>
            </span>
          </div>
        </section>

        <section className="card flex flex-col gap-2 p-3" aria-label="Job chat">
          {job.messages.map((message) => {
            if (message.from === 'system') {
              return (
                <p key={message.id} className="px-2 py-1 text-center text-[11px] font-semibold text-slate-400">
                  {message.text}
                  <span className="num ml-1">{formatTime(message.at)}</span>
                </p>
              );
            }
            const mine = message.from === 'neighbor';
            const label = mine ? 'You' : message.from === 'shoveler' ? shoveler?.name || 'Shoveler' : 'Dispatch';
            return (
              <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                    mine ? 'rounded-br-md bg-sky-600 text-white' : 'rounded-bl-md bg-slate-100 text-slate-800'
                  }`}
                >
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${mine ? 'text-sky-100' : 'text-slate-400'}`}>
                    {label}
                  </p>
                  <p className="text-sm font-medium leading-snug">{message.text}</p>
                  <p className={`num mt-1 text-[10px] ${mine ? 'text-sky-100' : 'text-slate-400'}`}>{formatTime(message.at)}</p>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </section>
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="scrollbar-hide -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
          {QUICK_REPLIES.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => send(chip)}
              className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="chat-input">
            Message
          </label>
          <input
            id="chat-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send(text);
              }
            }}
            placeholder={shoveler ? `Message ${shoveler.name}` : 'Message dispatch'}
            className="focus-ring h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium outline-none"
          />
          <button
            type="button"
            className="btn-primary focus-ring h-11 w-11 shrink-0 px-0"
            aria-label="Send message"
            disabled={!text.trim()}
            onClick={() => send(text)}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
