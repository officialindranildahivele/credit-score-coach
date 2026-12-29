// The rating rules. Every function here is pure: data in, data out.
// There is no database and no Express in this file, so each rule is easy to test.

// The 30% line is common advice, including from Experian India.
// The other cut-offs are my own choices, because bureaus do not publish theirs.
const USAGE_GOOD = 30;        // percent of card limit used
const USAGE_OKAY = 50;
const HISTORY_GOOD = 5;       // age of the oldest account, in years
const HISTORY_OKAY = 2;
const APPLICATIONS_GOOD = 1;  // in the last 6 months
const APPLICATIONS_OKAY = 3;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const hasCredit = (p) => p.hasCreditCard || p.hasHomeLoan || p.hasOtherLoan;

function ratePayments(p) {
  const name = 'Payment history';
  const late = p.latePayments12m;
  if (late > 0) {
    return {
      name,
      rating: 'needs_work',
      reason: `${plural(late, 'late payment')} in the last 12 months. Paying on time matters more than anything else.`,
    };
  }
  if (!hasCredit(p)) {
    return { name, rating: 'not_rated', reason: 'You have no loans or cards yet, so there are no payments to rate.' };
  }
  return { name, rating: 'good', reason: 'No late payments in the last 12 months.' };
}

function rateUsage(p) {
  const name = 'Credit usage';
  if (!p.hasCreditCard) {
    return { name, rating: 'not_rated', reason: 'You have no credit card, so there is no card usage to rate.' };
  }
  // null means "not sure". A limit of 0 would mean dividing by zero.
  if (!p.cardLimit || p.cardBalance === null) {
    return { name, rating: 'not_rated', reason: 'Add your card limit and the amount you owe to get this rating.' };
  }

  // Round first, so the rating always matches the number the user sees.
  const percent = Math.round((p.cardBalance / p.cardLimit) * 100);
  const used = `You use ${percent}% of your card limit.`;
  if (percent <= USAGE_GOOD) return { name, rating: 'good', reason: `${used} Keep it at ${USAGE_GOOD}% or less.` };
  if (percent <= USAGE_OKAY) return { name, rating: 'okay', reason: `${used} Aim for ${USAGE_GOOD}% or less.` };
  return { name, rating: 'needs_work', reason: `${used} Bring it down towards ${USAGE_GOOD}%.` };
}

function rateHistory(p) {
  const name = 'Length of history';
  const years = p.oldestAccountYears;
  if (years === null) {
    const reason = hasCredit(p)
      ? 'Add the age of your oldest loan or card to get this rating.'
      : 'You have no loans or cards yet, so there is no history to rate.';
    return { name, rating: 'not_rated', reason };
  }

  const age = years === 0 ? 'less than a year' : plural(years, 'year');
  const reason = `Your oldest account is ${age} old.`;
  if (years >= HISTORY_GOOD) return { name, rating: 'good', reason };
  const advice = `${reason} This improves with time, so keep it open.`;
  return { name, rating: years >= HISTORY_OKAY ? 'okay' : 'needs_work', reason: advice };
}

function rateApplications(p) {
  const name = 'Recent applications';
  const count = p.applications6m;
  if (count === 0) {
    return { name, rating: 'good', reason: 'You have not applied for a loan or card in the last 6 months.' };
  }
  const reason = `${plural(count, 'loan or card application')} in the last 6 months.`;
  if (count <= APPLICATIONS_GOOD) return { name, rating: 'good', reason };
  const advice = `${reason} Avoid applying again unless you need to.`;
  return { name, rating: count <= APPLICATIONS_OKAY ? 'okay' : 'needs_work', reason: advice };
}

function rateMix(p) {
  const name = 'Credit mix';
  const types = [p.hasCreditCard, p.hasHomeLoan, p.hasOtherLoan].filter(Boolean).length;

  if (types === 0) return { name, rating: 'not_rated', reason: 'You have no loans or cards yet, so there is no credit mix to rate.' };
  if (types === 1) return { name, rating: 'okay', reason: 'You have one type of credit. That is fine, so do not borrow just to change it.' };
  return { name, rating: 'good', reason: `You have ${types} types of credit.` };
}

// Roughly in order of importance, so the screen can show them top to bottom.
const RULES = [ratePayments, rateUsage, rateHistory, rateApplications, rateMix];

const buildReport = (profile) => RULES.map((rule) => rule(profile));

module.exports = { buildReport, USAGE_GOOD };