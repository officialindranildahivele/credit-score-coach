const { buildActions } = require('../lib/actions');

const priya = {
  hasCreditCard: true, hasHomeLoan: true, hasOtherLoan: false,
  cardLimit: 200000, cardBalance: 160000,
  latePayments12m: 1, applications6m: 2, oldestAccountYears: 6,
};

const healthy = { ...priya, cardBalance: 20000, latePayments12m: 0, applications6m: 0 };

const newToCredit = {
  hasCreditCard: false, hasHomeLoan: false, hasOtherLoan: false,
  cardLimit: null, cardBalance: null,
  latePayments12m: 0, applications6m: 0, oldestAccountYears: null,
};

const codes = (profile) => buildActions(profile).map((a) => a.code);

test('Priya: biggest impact first, and the easier one first when equal', () => {
  expect(codes(priya)).toEqual(['SET_AUTOPAY', 'PAY_DOWN_CARDS', 'PAUSE_APPLICATIONS', 'CHECK_REPORT']);
});

test('the amount to pay brings card usage to 30%', () => {
  const action = buildActions(priya).find((a) => a.code === 'PAY_DOWN_CARDS');
  expect(action.title).toBe('Pay ₹1,00,000 off your credit cards');
});

test('no action for a factor that is already good', () => {
  expect(codes(healthy)).not.toContain('SET_AUTOPAY');
  expect(codes(healthy)).not.toContain('PAY_DOWN_CARDS');
});

describe('Asking the bank for a rate review', () => {
  test('comes first once nothing needs work', () => {
    expect(codes(healthy)[0]).toBe('ASK_RATE_REVIEW');
  });

  test('is not suggested while something still needs work', () => {
    expect(codes(priya)).not.toContain('ASK_RATE_REVIEW');
  });

  test('is not suggested to someone without a home loan', () => {
    expect(codes({ ...healthy, hasHomeLoan: false })).not.toContain('ASK_RATE_REVIEW');
  });
});

test('someone with no credit is never told to borrow', () => {
  expect(codes(newToCredit)).toEqual(['CHECK_REPORT']);
});

test('not knowing the card limit does not break the plan', () => {
  expect(codes({ ...priya, cardLimit: null })).not.toContain('PAY_DOWN_CARDS');
});

test('every action has all its parts', () => {
  [priya, healthy, newToCredit].flatMap(buildActions).forEach((a) => {
    expect(a).toEqual({
      code: expect.any(String),
      title: expect.any(String),
      detail: expect.any(String),
      impact: expect.stringMatching(/^(high|medium|low)$/),
      effort: expect.stringMatching(/^(easy|medium|hard)$/),
    });
  });
});
