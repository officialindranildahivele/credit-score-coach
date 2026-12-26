const { scoreChange } = require('../lib/progress');

const checkin = (score) => ({ score, checkedOn: '2026-10-01' });

describe('scoreChange', () => {
  test('no check-ins: nothing to compare', () => {
    expect(scoreChange([])).toBeNull();
  });
  test('one check-in: still nothing to compare', () => {
    expect(scoreChange([checkin(712)])).toBeNull();
  });
  test('two check-ins: the score went up', () => {
    expect(scoreChange([checkin(712), checkin(730)])).toBe(18);
  });
  test('three check-ins: compare the last with the first, not the middle one', () => {
    expect(scoreChange([checkin(720), checkin(700), checkin(735)])).toBe(15);
  });
  test('the score went down', () => {
    expect(scoreChange([checkin(730), checkin(715)])).toBe(-15);
  });
  test('no change is 0, not null', () => {
    expect(scoreChange([checkin(712), checkin(712)])).toBe(0);
  });
});
