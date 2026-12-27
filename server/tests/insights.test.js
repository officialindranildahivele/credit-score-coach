const { countWeakFactors } = require('../lib/insights');

const factor = (name, rating) => ({ name, rating });

describe('countWeakFactors', () => {
  test('no reports: nothing to count', () => {
    expect(countWeakFactors([])).toEqual({});
  });
  test('nothing needs work: still empty', () => {
    expect(countWeakFactors([[factor('Credit mix', 'good'), factor('Credit usage', 'okay')]])).toEqual({});
  });
  test('one report with two weak factors', () => {
    const report = [factor('Payment history', 'needs_work'), factor('Credit usage', 'needs_work'), factor('Credit mix', 'good')];
    expect(countWeakFactors([report])).toEqual({ 'Payment history': 1, 'Credit usage': 1 });
  });
  test('the same factor in several reports is added up', () => {
    const weak = [factor('Payment history', 'needs_work'), factor('Credit usage', 'good')];
    const both = [factor('Payment history', 'needs_work'), factor('Credit usage', 'needs_work')];
    expect(countWeakFactors([weak, both, weak])).toEqual({ 'Payment history': 3, 'Credit usage': 1 });
  });
  test('"not rated" does not count as weak', () => {
    expect(countWeakFactors([[factor('Credit usage', 'not_rated')]])).toEqual({});
  });
});
