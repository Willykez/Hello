import { Decision } from './types';

function addDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function addDaysToISO(baseISO: string, days: number): string {
  const date = new Date(baseISO + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function subDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

function subDaysToISO(baseISO: string, days: number): string {
  const date = new Date(baseISO + 'T00:00:00');
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

// Use a fixed "today" for consistent mock data
const TODAY = new Date('2026-11-20T12:00:00Z');
const TODAY_ISO = TODAY.toISOString().split('T')[0];

export const INITIAL_DECISIONS: Decision[] = [
  {
    id: 'dec-1',
    title: 'Migrate API infrastructure to serverless edge workers',
    reasoning: 'Cold starts are negligible for our payload size and monthly infra spend should drop by >40%.',
    predictedOutcome: 'P95 latency stays under 120ms and monthly bill drops by at least 35% within 60 days.',
    confidence: 85,
    category: 'Product',
    reviewDate: addDaysToISO(subDaysISO(96), 60), // Created ~96 days ago, due ~36 days ago (reviewed)
    createdAt: subDaysISO(96) + 'T10:20:00Z',
    reviewToken: 'tok-edge-85',
    review: {
      outcomeOccurred: true,
      reflection: 'Bill dropped 48% and P95 settled at 84ms. Database connection pooling took an extra 2 days.',
      reviewedAt: subDaysISO(35) + 'T08:00:00Z',
    },
  },
  {
    id: 'dec-2',
    title: 'Launch annual-only pricing tier during Q3 promo',
    reasoning: 'Power users repeatedly asked for upfront billing discounts in onboarding surveys.',
    predictedOutcome: 'At least 25% of new September signups choose the annual plan.',
    confidence: 80,
    category: 'Finance',
    reviewDate: addDaysToISO(subDaysISO(80), 30), // Created ~80 days ago, due ~50 days ago (reviewed)
    createdAt: subDaysISO(80) + 'T14:05:00Z',
    reviewToken: 'tok-pricing-80',
    review: {
      outcomeOccurred: false,
      reflection: 'Only 11% converted to annual. New users wanted a 30-day monthly trial before committing upfront.',
      reviewedAt: subDaysISO(49) + 'T19:12:00Z',
    },
  },
  {
    id: 'dec-3',
    title: 'Hire contractor for mobile offline sync instead of building in-house',
    reasoning: 'Specialist has shipped SQLite sync engines twice before; saves us 6 weeks of core sprint time.',
    predictedOutcome: 'Production-ready offline sync ships on schedule without delaying v2.4.',
    confidence: 72,
    category: 'Strategy',
    reviewDate: addDaysToISO(subDaysISO(60), 45), // Created ~60 days ago, due ~15 days ago (reviewed)
    createdAt: subDaysISO(60) + 'T09:00:00Z',
    reviewToken: 'tok-sync-72',
    review: {
      outcomeOccurred: true,
      reflection: 'Delivered 3 days early. Writing a strict conflict-resolution spec before kickoff was decisive.',
      reviewedAt: subDaysISO(14) + 'T11:30:00Z',
    },
  },
  {
    id: 'dec-4',
    title: 'Turn down advisory role to focus on core product launch',
    reasoning: 'Context switching costs 6–8 hours/week right before our critical Q4 release.',
    predictedOutcome: 'Core v3 release ships before November 25 with zero missed milestones.',
    confidence: 92,
    category: 'Career',
    reviewDate: addDaysToISO(subDaysISO(47), 35), // Created ~47 days ago, due ~12 days ago (reviewed)
    createdAt: subDaysISO(47) + 'T16:45:00Z',
    reviewToken: 'tok-focus-92',
    review: {
      outcomeOccurred: true,
      reflection: 'Shipped Nov 22. Protecting uninterrupted mornings made the difference.',
      reviewedAt: subDaysISO(11) + 'T09:15:00Z',
    },
  },
  {
    id: 'dec-5',
    title: 'Switch primary vendor for logistics fulfillment',
    reasoning: 'New vendor guarantees 24-hour dispatch SLA and integrates natively via webhooks.',
    predictedOutcome: 'Customer delivery complaints fall by 50% over the first 30 days.',
    confidence: 78,
    category: 'Strategy',
    reviewDate: addDaysISO(8), // Due in 8 days (pending)
    createdAt: subDaysISO(22) + 'T11:10:00Z',
    reviewToken: 'tok-vendor-due',
  },
  {
    id: 'dec-6',
    title: 'Allocate 20% of treasury reserve into short-term T-bills',
    reasoning: 'Yield spread beats business checking by 380 bps with zero lockup friction.',
    predictedOutcome: 'Generates >$1,800 net yield over 90 days with zero liquidity bottlenecks.',
    confidence: 94,
    category: 'Finance',
    reviewDate: addDaysISO(86), // Due in 86 days (pending)
    createdAt: subDaysISO(3) + 'T08:40:00Z',
    reviewToken: 'tok-tbills-94',
  },
  {
    id: 'dec-7',
    title: 'Adopt new design system for customer-facing surfaces',
    reasoning: 'Current component library has 40% unused code; new system cuts bundle by 30KB.',
    predictedOutcome: 'Design-to-dev handoff time drops by 50% and zero regression bugs in Q1.',
    confidence: 68,
    category: 'Product',
    reviewDate: addDaysISO(-2), // Overdue by 2 days (due)
    createdAt: subDaysISO(40) + 'T13:30:00Z',
    reviewToken: 'tok-design-68',
  },
  {
    id: 'dec-8',
    title: 'Run paid acquisition experiment on TikTok for 30 days',
    reasoning: 'Competitor CAC is 40% lower on TikTok; creative format fits our demo perfectly.',
    predictedOutcome: 'CAC under $45 with >2% conversion rate after 30-day test spend.',
    confidence: 55,
    category: 'Finance',
    reviewDate: addDaysISO(-5), // Overdue by 5 days (due)
    createdAt: subDaysISO(35) + 'T09:15:00Z',
    reviewToken: 'tok-tiktok-55',
  },
];