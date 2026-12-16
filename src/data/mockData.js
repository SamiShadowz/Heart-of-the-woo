// Default data for Heart of the Woo. Everything here is plain data so it can be
// serialised to localStorage and restored by "Reset Demo Data".

export const STORAGE_KEY = 'hotw_state_v1';
export const MODE_KEY = 'hotw_mode_v1';

// `icon` is a key resolved to a lucide icon in components/common.jsx
export const DEFAULT_SERVICES = [
  {
    id: 'driveway',
    name: 'Driveway Clear',
    description: 'Up to a 2-car driveway, shoveled to bare pavement with clean edges.',
    basePrice: 45,
    duration: '30-45 min',
    icon: 'car',
    badge: null,
  },
  {
    id: 'walkway',
    name: 'Walkway & Steps',
    description: 'Front walk, stoop and steps cleared and treated for safe footing.',
    basePrice: 25,
    duration: '15-25 min',
    icon: 'footprints',
    badge: null,
  },
  {
    id: 'bundle',
    name: 'Full Property Bundle',
    description: 'Driveway, walkways, steps and mailbox access. Our best value.',
    basePrice: 65,
    duration: '60-75 min',
    icon: 'house',
    badge: 'Best value',
  },
  {
    id: 'salt',
    name: 'Emergency Salt / Ice Melt',
    description: 'Rapid ice-melt treatment for glazed steps, walks and driveways.',
    basePrice: 20,
    duration: '10-20 min',
    icon: 'snowflake',
    badge: 'Fast',
  },
];

// Storm surge multiplier presets selectable by the operator.
export const SURGE_PRESETS = [
  { id: 'p15', label: '+15%', type: 'percent', value: 15 },
  { id: 'p25', label: '+25%', type: 'percent', value: 25 },
  { id: 'p40', label: '+40%', type: 'percent', value: 40 },
  { id: 'f15', label: '+$15', type: 'flat', value: 15 },
];

export const DEFAULT_SURGE = { enabled: true, presetId: 'p25' };

// Static storm context shown in the Storm Status banner.
export const STORM_INFO = {
  name: 'Nor\u2019easter Watch',
  forecast: '6-10 in expected',
  window: 'Heaviest 4 PM - 11 PM',
  standardNote: 'Light snow expected. Standard rates apply.',
};

export const SHOVELERS = [
  {
    id: 's1',
    name: 'Marcus T.',
    initials: 'MT',
    rating: 4.9,
    jobs: 312,
    vehicle: 'Ford F-250 + plow',
    neighborhood: 'Greendale',
    bio: 'Worcester native, 6 winters on the route.',
  },
  {
    id: 's2',
    name: 'Dana R.',
    initials: 'DR',
    rating: 4.8,
    jobs: 187,
    vehicle: 'Ariens snow blower',
    neighborhood: 'Main South',
    bio: 'Detail-focused. Steps and walkways done right.',
  },
  {
    id: 's3',
    name: 'Luis M.',
    initials: 'LM',
    rating: 5.0,
    jobs: 94,
    vehicle: 'Toro 2-stage + salt rig',
    neighborhood: 'Burncoat',
    bio: 'Early riser. Salt and sand specialist.',
  },
];

// Suggested Worcester addresses for the booking input.
export const WORCESTER_ADDRESSES = [
  '212 Highland St',
  '45 Park Ave',
  '88 Grafton St',
  '19 Chandler St',
  '301 Pleasant St',
  '7 Elm Park',
  '150 Salisbury St',
  '64 Burncoat St',
  '33 Webster Sq',
  '120 Shrewsbury St',
];

// Chat quick-reply chips shown to the neighbor.
export const QUICK_REPLIES = [
  'Gate is unlocked',
  'Park on the street',
  'Please salt the steps',
  'Watch the buried mailbox',
  'How long until you arrive?',
  'Thank you!',
];

export const PRICE_LIMITS = { min: 0, max: 999 };

const MIN = 60 * 1000;

// Builds the sample dispatch queue relative to "now" so timers look realistic.
export function buildSeedJobs(now = Date.now()) {
  return [
    {
      id: 'HW-1040',
      serviceId: 'bundle',
      serviceName: 'Full Property Bundle',
      address: '88 Grafton St',
      notes: 'Corner lot, shovel both sidewalks.',
      customer: 'Elena V.',
      basePrice: 65,
      surgeAmount: 16.25,
      surgeLabel: '+25%',
      price: 81.25,
      status: 'in_progress',
      shovelerId: 's1',
      etaAt: now - 20 * MIN,
      createdAt: now - 52 * MIN,
      acceptedAt: now - 47 * MIN,
      enRouteAt: now - 35 * MIN,
      startedAt: now - 18 * MIN,
      completedAt: null,
      paid: false,
      tip: 0,
      rating: null,
      feedback: '',
      messages: [],
    },
    {
      id: 'HW-1039',
      serviceId: 'driveway',
      serviceName: 'Driveway Clear',
      address: '45 Park Ave',
      notes: '',
      customer: 'Tom H.',
      basePrice: 45,
      surgeAmount: 11.25,
      surgeLabel: '+25%',
      price: 56.25,
      status: 'en_route',
      shovelerId: 's2',
      etaAt: now + 6 * MIN,
      createdAt: now - 24 * MIN,
      acceptedAt: now - 20 * MIN,
      enRouteAt: now - 8 * MIN,
      startedAt: null,
      completedAt: null,
      paid: false,
      tip: 0,
      rating: null,
      feedback: '',
      messages: [],
    },
    {
      id: 'HW-1038',
      serviceId: 'walkway',
      serviceName: 'Walkway & Steps',
      address: '212 Highland St',
      notes: 'Icy back steps too, please.',
      customer: 'Priya S.',
      basePrice: 25,
      surgeAmount: 6.25,
      surgeLabel: '+25%',
      price: 31.25,
      status: 'pending',
      shovelerId: null,
      etaAt: null,
      createdAt: now - 4 * MIN,
      acceptedAt: null,
      enRouteAt: null,
      startedAt: null,
      completedAt: null,
      paid: false,
      tip: 0,
      rating: null,
      feedback: '',
      messages: [],
    },
    {
      id: 'HW-1037',
      serviceId: 'driveway',
      serviceName: 'Driveway Clear',
      address: '19 Chandler St',
      notes: '',
      customer: 'Greg O.',
      basePrice: 45,
      surgeAmount: 0,
      surgeLabel: null,
      price: 45,
      status: 'completed',
      shovelerId: 's3',
      etaAt: now - 3 * 60 * MIN,
      createdAt: now - 4 * 60 * MIN,
      acceptedAt: now - 235 * MIN,
      enRouteAt: now - 215 * MIN,
      startedAt: now - 200 * MIN,
      completedAt: now - 160 * MIN,
      paid: true,
      tip: 10,
      rating: 5,
      feedback: 'Spotless. Thank you!',
      messages: [],
    },
    {
      id: 'HW-1036',
      serviceId: 'salt',
      serviceName: 'Emergency Salt / Ice Melt',
      address: '301 Pleasant St',
      notes: '',
      customer: 'Maya K.',
      basePrice: 20,
      surgeAmount: 0,
      surgeLabel: null,
      price: 20,
      status: 'completed',
      shovelerId: 's2',
      etaAt: now - 5 * 60 * MIN,
      createdAt: now - 6 * 60 * MIN,
      acceptedAt: now - 355 * MIN,
      enRouteAt: now - 340 * MIN,
      startedAt: now - 330 * MIN,
      completedAt: now - 315 * MIN,
      paid: true,
      tip: 5,
      rating: 4,
      feedback: '',
      messages: [],
    },
  ];
}

// Sample incoming requests used by the operator's "Simulate incoming request".
export const SAMPLE_REQUESTS = [
  { customer: 'Sam W.', address: '7 Elm Park', serviceId: 'driveway', notes: 'Two cars out front.' },
  { customer: 'Aisha B.', address: '150 Salisbury St', serviceId: 'bundle', notes: '' },
  { customer: 'Connor D.', address: '64 Burncoat St', serviceId: 'salt', notes: 'Steps are glazed over.' },
  { customer: 'Rosa L.', address: '33 Webster Sq', serviceId: 'walkway', notes: '' },
  { customer: 'Ben F.', address: '120 Shrewsbury St', serviceId: 'driveway', notes: 'Plow bank at end of drive.' },
];

export function buildDefaultState(now = Date.now()) {
  return {
    services: DEFAULT_SERVICES.map((s) => ({ ...s })),
    surge: { ...DEFAULT_SURGE },
    jobs: buildSeedJobs(now),
    activeJobId: null,
    simCursor: 0,
  };
}
