import { SURGE_PRESETS } from '../data/mockData.js';

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export function getPreset(presetId) {
  return SURGE_PRESETS.find((p) => p.id === presetId) || SURGE_PRESETS[1];
}

// Returns the surge breakdown for a base price given the operator's surge state.
export function priceWithSurge(basePrice, surge) {
  const base = round2(basePrice || 0);
  if (!surge || !surge.enabled) {
    return { base, surgeAmount: 0, total: base, surgeLabel: null };
  }
  const preset = getPreset(surge.presetId);
  const surgeAmount =
    preset.type === 'percent' ? round2((base * preset.value) / 100) : round2(preset.value);
  return { base, surgeAmount, total: round2(base + surgeAmount), surgeLabel: preset.label };
}

export function money(value, { compact = false } = {}) {
  const n = Number(value) || 0;
  if (compact && Number.isInteger(n)) return `$${n}`;
  return `$${n.toFixed(2)}`;
}

export function sanitizeMoney(value, { min = 0, max = 999 } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return round2(Math.min(max, Math.max(min, n)));
}

export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatTime(ts) {
  if (!ts) return '--:--';
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  });
}

export function timeAgo(ts, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - ts) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}
