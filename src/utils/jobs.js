// Job lifecycle helpers shared by the neighbor and operator views.
//
// Status flow: pending -> booked -> en_route -> in_progress -> completed
// The neighbor sees 4 stages; "pending" (awaiting dispatch accept) and "booked"
// (shoveler assigned) both map to the "Booked" stage.

export const STAGES = [
  { key: 'booked', label: 'Booked' },
  { key: 'en_route', label: 'En Route' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export function stageIndex(status) {
  if (status === 'pending' || status === 'booked') return 0;
  if (status === 'en_route') return 1;
  if (status === 'in_progress') return 2;
  return 3;
}

export const STATUS_META = {
  pending: { label: 'Pending', badge: 'bg-amber-100 text-amber-800 ring-amber-500/30', dot: 'bg-amber-500' },
  booked: { label: 'Booked', badge: 'bg-sky-100 text-sky-800 ring-sky-500/30', dot: 'bg-sky-500' },
  en_route: { label: 'En Route', badge: 'bg-sky-100 text-sky-800 ring-sky-500/30', dot: 'bg-sky-600' },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  completed: { label: 'Completed', badge: 'bg-slate-100 text-slate-700 ring-slate-400/30', dot: 'bg-slate-400' },
};

export const NEXT_STATUS = {
  pending: 'booked',
  booked: 'en_route',
  en_route: 'in_progress',
  in_progress: 'completed',
};

// Label for the action that moves a job out of its current status.
export const ADVANCE_LABEL = {
  pending: 'Accept job',
  booked: 'Dispatch: En Route',
  en_route: 'Start job',
  in_progress: 'Mark complete',
};

// Label used by the neighbor's tester button.
export const SIMULATE_LABEL = {
  pending: 'Shoveler accepts',
  booked: 'En Route',
  en_route: 'In Progress',
  in_progress: 'Completed',
};

export function isLive(job) {
  return job.status !== 'completed';
}

export function jobTotal(job) {
  return Math.round((job.price + (job.tip || 0)) * 100) / 100;
}

export function nextJobId(jobs) {
  const max = jobs.reduce((acc, j) => {
    const n = parseInt(String(j.id).replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? Math.max(acc, n) : acc;
  }, 1000);
  return `HW-${max + 1}`;
}

// Canned shoveler/dispatch responses so the chat feels alive in demos.
export function autoReply(text, hasShoveler) {
  const t = text.toLowerCase();
  if (!hasShoveler) {
    return 'Dispatch here. Got your note and we will pass it to your shoveler the moment one is assigned.';
  }
  if (t.includes('how long') || t.includes('eta') || t.includes('arrive')) {
    return 'Right on schedule. Check the ETA on your tracker and I will update you when I pull up.';
  }
  if (t.includes('gate') || t.includes('unlock')) return 'Perfect, thanks for letting me know. Heading right in.';
  if (t.includes('park') || t.includes('street')) return 'No problem, I will work around the street parking.';
  if (t.includes('salt') || t.includes('ice')) return 'Will do. I have plenty of ice melt on the truck.';
  if (t.includes('mailbox')) return 'Got it. I will clear a path to the mailbox by hand.';
  if (t.includes('thank')) return 'You are welcome! Stay warm out there.';
  return 'Got it, thanks! I will take care of that.';
}
