const { emi, estimateSavings } = require('../lib/savings');

describe('emi', () => {
  // The first two are the worked examples published on Sure's own blog.
  test.each([
    [5000000, 7.15, 20, 39216],
    [5000000, 7.9, 20, 41511],
    [4000000, 9, 15, 40571],
    [100000, 12, 1, 8885],
  ])('%i at %f%% for %i years is about %i a month', (principal, rate, years, expected) => {
    expect(Math.round(emi(principal, rate, years))).toBe(expected);
  });

  test('paying it every month clears the loan exactly', () => {
    const payment = emi(4000000, 9, 15);
    let balance = 4000000;
    for (let month = 1; month <= 180; month++) {
      balance = balance + balance * 0.0075 - payment; // add interest, then pay
    }
    expect(balance).toBeCloseTo(0, 2);
  });
});

describe('estimateSavings', () => {
  const loan = { outstanding: 4000000, annualRate: 9, yearsLeft: 15 };

  test('Priya: the numbers from the plan', () => {
    const result = estimateSavings(loan);
    expect(result.currentEmi).toBe(40571);
    expect(result.scenarios).toEqual([
      { newRate: 8.75, newEmi: 39978, monthlySaving: 593, totalSaving: 106689 },
      { newRate: 8.5, newEmi: 39390, monthlySaving: 1181, totalSaving: 212595 },
    ]);
  });

  test('it is always labelled as an estimate, with its assumptions', () => {
    const result = estimateSavings(loan);
    expect(result.isEstimate).toBe(true);
    expect(result.assumes.length).toBeGreaterThan(0);
  });

  test('odd rates do not show long decimals', () => {
    const rates = estimateSavings({ ...loan, annualRate: 8.45 }).scenarios.map((s) => s.newRate);
    expect(rates).toEqual([8.2, 7.95]);
  });
});
