import { useEffect, useReducer, useState } from 'react';
import { LayoutDashboard, RotateCcw, ShieldCheck, Snowflake, UserRound } from 'lucide-react';
import { MODE_KEY, STORAGE_KEY } from './data/mockData.js';
import ActiveJobChat from './components/ActiveJobChat.jsx';
import HomeBooking from './components/HomeBooking.jsx';
import OperatorDashboard from './components/OperatorDashboard.jsx';
import RatingTipping from './components/RatingTipping.jsx';
import { loadMode, loadState, parseState, reducer, saveMode, saveState } from './state/store.js';

const EMPTY_DRAFT = { address: '', serviceId: 'bundle', notes: '' };

function neighborScreen(state) {
  const job = state.jobs.find((item) => item.id === state.activeJobId) || null;
  if (job && job.status === 'completed' && !job.paid) return 'rating';
  if (job && job.status !== 'completed') return 'chat';
  return 'home';
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [mode, setMode] = useState(loadMode);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    saveMode(mode);
  }, [mode]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    function onStorage(event) {
      if (event.key === STORAGE_KEY && event.newValue) {
        const next = parseState(event.newValue);
        if (next) dispatch({ type: 'REPLACE', state: next });
      }
      if (event.key === MODE_KEY && (event.newValue === 'operator' || event.newValue === 'neighbor')) {
        setMode(event.newValue);
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const screen = mode === 'operator' ? 'operator' : neighborScreen(state);
  const activeJob = state.jobs.find((job) => job.id === state.activeJobId) || null;

  useEffect(() => {
    const titles = {
      home: 'Book a shoveler',
      chat: 'Live dispatch',
      rating: 'Rate and tip',
      operator: 'Dispatch board',
    };
    document.title = `Heart of the Woo · ${titles[screen]}`;
  }, [screen]);

  function resetDemo() {
    dispatch({ type: 'RESET', now: Date.now() });
    setDraft(EMPTY_DRAFT);
    setNotice('Demo data restored.');
  }

  return (
    <div className="min-h-screen bg-slate-200">
      <div className="mx-auto flex h-dvh min-h-screen w-full max-w-md flex-col overflow-hidden bg-slate-50 shadow-xl">
        <div className="z-40 shrink-0 border-b border-white/10 bg-slate-950 px-3 py-2 text-white">
          <div className="flex items-center gap-1.5">
            <span className="sr-only">Tester</span>
            <Snowflake className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <div className="flex min-w-0 flex-1 rounded-lg bg-slate-800 p-0.5" role="group" aria-label="Tester switcher">
              <button
                type="button"
                aria-pressed={mode === 'neighbor'}
                onClick={() => setMode('neighbor')}
                className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-bold ${
                  mode === 'neighbor' ? 'bg-sky-600 text-white' : 'text-slate-300'
                }`}
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Neighbor
              </button>
              <button
                type="button"
                aria-pressed={mode === 'operator'}
                onClick={() => setMode('operator')}
                className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-bold ${
                  mode === 'operator' ? 'bg-sky-600 text-white' : 'text-slate-300'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Operator
              </button>
            </div>
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 px-2 py-1.5 text-[10px] font-bold leading-tight text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1">
          {notice && (
            <div className="shrink-0 px-4 pt-3">
              <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-900 animate-fade-up">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                <p className="flex-1">{notice}</p>
                <button type="button" onClick={() => setNotice('')} className="text-xs font-bold text-emerald-700">
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {screen === 'operator' && <OperatorDashboard state={state} dispatch={dispatch} />}
          {screen === 'chat' && activeJob && <ActiveJobChat key={activeJob.id} job={activeJob} dispatch={dispatch} />}
          {screen === 'rating' && activeJob && (
            <RatingTipping
              key={activeJob.id}
              job={activeJob}
              dispatch={(action) => {
                dispatch(action);
                if (action.type === 'SUBMIT_RATING') {
                  setNotice('Thanks. Your payment and tip are on the dispatch board.');
                  setDraft(EMPTY_DRAFT);
                }
              }}
            />
          )}
          {screen === 'home' && (
            <HomeBooking
              services={state.services}
              surge={state.surge}
              draft={draft}
              onDraft={(patch) => setDraft((current) => ({ ...current, ...patch }))}
              onRequest={(request) => {
                setNotice('');
                dispatch({ type: 'CREATE_JOB', ...request, now: Date.now() });
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
