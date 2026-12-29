const { buildReport, USAGE_GOOD } = require('./report');

const IMPACT = { high: 0, medium: 1, low: 2 };
const EFFORT = { easy: 0, medium: 1, hard: 2 };
const TARGET_USAGE = USAGE_GOOD / 100; // the report and the plan share one number
const rupees = (n) => `₹${Math.ceil(n).toLocaleString('en-IN')}`;

// Turns a profile into a ranked to-do list. Pure, like the report.
// No action may ever tell someone to borrow more.
function buildActions(profile) {
  const ratings = Object.fromEntries(buildReport(profile).map((f) => [f.name, f.rating]));
  const actions = [];

  if (ratings['Payment history'] === 'needs_work') {
    actions.push({
      code: 'SET_AUTOPAY',
      title: 'Set up autopay for every EMI and card bill',
      detail: 'Then a busy month cannot turn into a late payment.',
      impact: 'high',
      effort: 'easy',
    });
  }

  const usage = ratings['Credit usage'];
  if (usage === 'needs_work' || usage === 'okay') {
    const amount = profile.cardBalance - profile.cardLimit * TARGET_USAGE;
    actions.push({
      code: 'PAY_DOWN_CARDS',
      title: `Pay ${rupees(amount)} off your credit cards`,
      detail: `That brings you down to ${USAGE_GOOD}% of your limit. If it is too much at once, start with part of it.`,
      impact: usage === 'needs_work' ? 'high' : 'medium',
      effort: 'hard',
    });
  }

  if (['needs_work', 'okay'].includes(ratings['Recent applications'])) {
    actions.push({
      code: 'PAUSE_APPLICATIONS',
      title: 'Do not apply for a loan or card for the next 6 months',
      detail: 'Several applications close together can pull your score down.',
      impact: 'medium',
      effort: 'easy',
    });
  }

  if (profile.hasCreditCard && ['needs_work', 'okay'].includes(ratings['Length of history'])) {
    actions.push({
      code: 'KEEP_OLDEST_CARD',
      title: 'Keep your oldest credit card open',
      detail: 'Closing it can shorten your credit history.',
      impact: 'low',
      effort: 'easy',
    });
  }

  actions.push({
    code: 'CHECK_REPORT',
    title: 'Check your free credit report for mistakes',
    detail: 'Each credit bureau gives you one free full report a year. Look for loans you do not recognise.',
    impact: 'medium',
    effort: 'easy',
  });

  // Only once nothing needs work: this is where the app hands over to an expert.
  if (profile.hasHomeLoan && !Object.values(ratings).includes('needs_work')) {
    actions.push({
      code: 'ASK_RATE_REVIEW',
      title: 'Ask your bank to review your home-loan rate',
      detail: 'If new customers pay a lower rate than you, ask the bank to reduce its spread.',
      impact: 'high',
      effort: 'medium',
    });
  }

  // Highest impact first. When two are equal, the easier one comes first.
  return actions.sort(
    (a, b) => IMPACT[a.impact] - IMPACT[b.impact] || EFFORT[a.effort] - EFFORT[b.effort]
  );
}

module.exports = { buildActions };
