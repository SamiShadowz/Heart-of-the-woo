import {
  MODE_KEY,
  SAMPLE_REQUESTS,
  SHOVELERS,
  STORAGE_KEY,
  buildDefaultState,
} from '../data/mockData.js';
import { NEXT_STATUS, nextJobId } from '../utils/jobs.js';
import { priceWithSurge, sanitizeMoney } from '../utils/pricing.js';

const MIN = 60 * 1000;

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function isValidState(s) {
  return (
    s &&
    typeof s === 'object' &&
    Array.isArray(s.services) &&
    s.services.length > 0 &&
    s.services.every((x) => x && typeof x.id === 'string' && Number.isFinite(Number(x.basePrice))) &&
    s.surge &&
    typeof s.surge.enabled === 'boolean' &&
    typeof s.surge.presetId === 'string' &&
    Array.isArray(s.jobs)
  );
}

export function parseState(raw) {
  try {
    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? { ...buildDefaultState(), ...parsed } : null;
  } catch {
    return null;
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseState(raw);
      if (parsed) return parsed;
    }
  } catch {
    // localStorage unavailable (private mode, blocked storage); fall through.
  }
  return buildDefaultState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / privacy-mode errors; the app keeps working in memory.
  }
}

export function loadMode() {
  try {
    const mode = window.localStorage.getItem(MODE_KEY);
    return mode === 'operator' ? 'operator' : 'neighbor';
  } catch {
    return 'neighbor';
  }
}

export function saveMode(mode) {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Ignore.
  }
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function addMessage(job, from, text, at) {
  return {
    ...job,
    messages: [...job.messages, { id: `m${job.messages.length + 1}`, from, text, at }],
  };
}

function shovelerById(id) {
  return SHOVELERS.find((s) => s.id === id) || null;
}

function advanceJob(state, job, now) {
  const next = NEXT_STATUS[job.status];
  if (!next) return job;

  let updated = { ...job, status: next };

  if (next === 'booked') {
    const assigned = state.jobs.filter((j) => j.shovelerId).length;
    const shoveler = SHOVELERS[assigned % SHOVELERS.length];
    const etaMinutes = 10 + ((assigned * 4) % 9);
    updated = {
      ...updated,
      shovelerId: shoveler.id,
      acceptedAt: now,
      etaAt: now + etaMinutes * MIN,
    };
    updated = addMessage(updated, 'system', `Job accepted. ${shoveler.name} is your shoveler.`, now);
    updated = addMessage(
      updated,
      'shoveler',
      `Hi! ${shoveler.name.split(' ')[0]} here. I have your ${job.serviceName.toLowerCase()} and will message you when I head over.`,
      now,
    );
  } else if (next === 'en_route') {
    const shoveler = shovelerById(job.shovelerId);
    updated = { ...updated, enRouteAt: now, etaAt: now + 8 * MIN };
    updated = addMessage(updated, 'system', `${shoveler ? shoveler.name : 'Your shoveler'} is on the way.`, now);
  } else if (next === 'in_progress') {
    updated = { ...updated, startedAt: now };
    updated = addMessage(updated, 'system', 'Shoveling has started.', now);
  } else if (next === 'completed') {
    // Neighbor's own job waits for rating/tip before it counts as paid revenue.
    updated = { ...updated, completedAt: now, paid: state.activeJobId !== job.id };
    updated = addMessage(updated, 'system', 'Job complete. Verification photo uploaded.', now);
  }
  return updated;
}

function buildJob(state, { customer, serviceId, address, notes, now }) {
  const service = state.services.find((s) => s.id === serviceId) || state.services[0];
  const pricing = priceWithSurge(service.basePrice, state.surge);
  const job = {
    id: nextJobId(state.jobs),
    serviceId: service.id,
    serviceName: service.name,
    address,
    notes: notes || '',
    customer,
    basePrice: pricing.base,
    surgeAmount: pricing.surgeAmount,
    surgeLabel: pricing.surgeLabel,
    price: pricing.total,
    status: 'pending',
    shovelerId: null,
    etaAt: null,
    createdAt: now,
    acceptedAt: null,
    enRouteAt: null,
    startedAt: null,
    completedAt: null,
    paid: false,
    tip: 0,
    rating: null,
    feedback: '',
    messages: [],
  };
  return addMessage(job, 'system', 'Request submitted. Dispatch is matching you with a nearby shoveler.', now);
}

function updateJob(state, id, fn) {
  return { ...state, jobs: state.jobs.map((j) => (j.id === id ? fn(j) : j)) };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'REPLACE':
      return action.state;

    case 'RESET':
      return buildDefaultState(action.now);

    case 'SET_SURGE_ENABLED':
      return { ...state, surge: { ...state.surge, enabled: action.enabled } };

    case 'SET_SURGE_PRESET':
      return { ...state, surge: { ...state.surge, presetId: action.presetId } };

    case 'SET_PRICE':
      return {
        ...state,
        services: state.services.map((s) =>
          s.id === action.id ? { ...s, basePrice: sanitizeMoney(action.price) } : s,
        ),
      };

    case 'CREATE_JOB': {
      const job = buildJob(state, {
        customer: 'You',
        serviceId: action.serviceId,
        address: action.address,
        notes: action.notes,
        now: action.now,
      });
      return { ...state, jobs: [job, ...state.jobs], activeJobId: job.id };
    }

    case 'SIMULATE_REQUEST': {
      const sample = SAMPLE_REQUESTS[state.simCursor % SAMPLE_REQUESTS.length];
      const job = buildJob(state, { ...sample, now: action.now });
      return { ...state, jobs: [job, ...state.jobs], simCursor: state.simCursor + 1 };
    }

    case 'ADVANCE_JOB':
      return updateJob(state, action.id, (job) => advanceJob(state, job, action.now));

    case 'SEND_MESSAGE':
      return updateJob(state, action.id, (job) => addMessage(job, action.from, action.text, action.now));

    case 'SUBMIT_RATING': {
      const next = updateJob(state, action.id, (job) => ({
        ...job,
        paid: true,
        rating: action.rating,
        tip: sanitizeMoney(action.tip, { min: 0, max: 500 }),
        feedback: action.feedback.trim(),
        paidAt: action.now,
      }));
      return { ...next, activeJobId: state.activeJobId === action.id ? null : state.activeJobId };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Derived selectors
// ---------------------------------------------------------------------------

export function selectStats(jobs) {
  const live = jobs.filter((j) => j.status !== 'completed');
  const paid = jobs.filter((j) => j.paid && j.status === 'completed');
  const jobRevenue = paid.reduce((sum, j) => sum + j.price, 0);
  const tips = paid.reduce((sum, j) => sum + (j.tip || 0), 0);
  const rated = paid.filter((j) => j.rating);
  const avgRating = rated.length ? rated.reduce((sum, j) => sum + j.rating, 0) / rated.length : null;
  return {
    liveCount: live.length,
    pendingCount: live.filter((j) => j.status === 'pending').length,
    completedCount: paid.length,
    awaitingPayment: jobs.filter((j) => j.status === 'completed' && !j.paid).length,
    jobRevenue,
    tips,
    revenue: jobRevenue + tips,
    avgRating,
  };
}
