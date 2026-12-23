const { buildReport } = require('../lib/report');

// Someone with nothing to worry about. Each test changes only what it needs.
const healthy = {
  hasCreditCard: true, hasHomeLoan: true, hasOtherLoan: false,
  cardLimit: 100000, cardBalance: 10000,
  latePayments12m: 0, applications6m: 0, oldestAccountYears: 8,
};

// Someone who has never borrowed.
const newToCredit = {
  hasCreditCard: false, hasHomeLoan: false, hasOtherLoan: false,
  cardLimit: null, cardBalance: null,
  latePayments12m: 0, applications6m: 0, oldestAccountYears: null,
};

const factor = (name, changes, base = healthy) =>
  buildReport({ ...base, ...changes }).find((f) => f.name === name);

describe('Payment history', () => {
  test.each([[0, 'good'], [1, 'needs_work'], [3, 'needs_work']])('%i late -> %s', (late, rating) => {
    expect(factor('Payment history', { latePayments12m: late }).rating).toBe(rating);
  });

  test('someone who never borrowed is not praised for paying on time', () => {
    expect(factor('Payment history', {}, newToCredit).rating).toBe('not_rated');
  });

  test('the wording is right for 1 and for 2', () => {
    expect(factor('Payment history', { latePayments12m: 1 }).reason).toContain('1 late payment in');
    expect(factor('Payment history', { latePayments12m: 2 }).reason).toContain('2 late payments in');
  });
});

describe('Credit usage', () => {
  // Bugs hide at the edges, so test both sides of every cut-off.
  test.each([
    [0, 'good'], [30000, 'good'], [31000, 'okay'],
    [50000, 'okay'], [51000, 'needs_work'], [120000, 'needs_work'],
  ])('owing %i of a 1,00,000 limit -> %s', (cardBalance, rating) => {
    expect(factor('Credit usage', { cardBalance }).rating).toBe(rating);
  });

  test('the rating matches the rounded number the user sees', () => {
    const result = factor('Credit usage', { cardBalance: 30400 }); // 30.4%
    expect(result.reason).toContain('30%');
    expect(result.rating).toBe('good');
  });

  test.each([
    ['no card', { hasCreditCard: false, cardLimit: null, cardBalance: null }],
    ['limit not known', { cardLimit: null }],
    ['balance not known', { cardBalance: null }],
    ['a limit of zero', { cardLimit: 0 }],
  ])('%s -> not rated', (_label, changes) => {
    expect(factor('Credit usage', changes).rating).toBe('not_rated');
  });
});

describe('Length of history', () => {
  test.each([[0, 'needs_work'], [1, 'needs_work'], [2, 'okay'], [4, 'okay'], [5, 'good'], [null, 'not_rated']])(
    '%p years -> %s',
    (oldestAccountYears, rating) => {
      expect(factor('Length of history', { oldestAccountYears }).rating).toBe(rating);
    }
  );
});

describe('Recent applications', () => {
  test.each([[0, 'good'], [1, 'good'], [2, 'okay'], [3, 'okay'], [4, 'needs_work']])('%i -> %s', (applications6m, rating) => {
    expect(factor('Recent applications', { applications6m }).rating).toBe(rating);
  });
});

describe('Credit mix', () => {
  test('no loans or cards -> not rated', () => {
    expect(factor('Credit mix', {}, newToCredit).rating).toBe('not_rated');
  });

  test.each(['hasCreditCard', 'hasHomeLoan', 'hasOtherLoan'])('only %s -> okay', (type) => {
    expect(factor('Credit mix', { [type]: true }, newToCredit).rating).toBe('okay');
  });

  test('two types -> good', () => {
    expect(factor('Credit mix', { hasCreditCard: true, hasHomeLoan: true }, newToCredit).rating).toBe('good');
  });

  test('all three types -> good', () => {
    expect(factor('Credit mix', { hasOtherLoan: true }).rating).toBe('good');
  });
});

describe('The whole report', () => {
  test.each([['healthy', healthy], ['new to credit', newToCredit]])('%s: 5 factors, each with a reason', (_label, profile) => {
    const report = buildReport(profile);
    expect(report).toHaveLength(5);
    report.forEach((f) => {
      expect(['good', 'okay', 'needs_work', 'not_rated']).toContain(f.rating);
      expect(f.reason.length).toBeGreaterThan(10);
      expect(f.reason).not.toMatch(/null|undefined|NaN/);
    });
  });

  test('building a report does not change the profile', () => {
    const before = { ...healthy };
    buildReport(healthy);
    expect(healthy).toEqual(before);
  });
});
