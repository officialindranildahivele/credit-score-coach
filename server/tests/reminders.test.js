const { buildReminders, daysUntilDue, todayInIndia } = require('../lib/reminders');

describe('daysUntilDue', () => {
  test('later this month', () => expect(daysUntilDue(10, 15, 31)).toBe(5));
  test('due today is 0', () => expect(daysUntilDue(15, 15, 31)).toBe(0));
  test('next month, after a month with 31 days', () => expect(daysUntilDue(28, 3, 31)).toBe(6));
  test('next month, after February', () => expect(daysUntilDue(28, 3, 28)).toBe(3));
});

describe('buildReminders', () => {
  const bill = (billDueDay, date) => buildReminders({ billDueDay }, false, date).map((r) => r.text);

  test('no due day saved: no bill reminder', () => {
    expect(bill(null, '2026-12-26')).toEqual([]);
  });
  test('5 days before: remind', () => {
    expect(bill(31, '2026-12-26')[0]).toMatch('due in 5 days');
  });
  test('6 days before: too early', () => {
    expect(bill(31, '2026-12-25')).toEqual([]);
  });
  test('tomorrow and today', () => {
    expect(bill(27, '2026-12-26')[0]).toMatch('due tomorrow');
    expect(bill(26, '2026-12-26')[0]).toMatch('due today');
  });
  test('across the new year', () => {
    expect(bill(2, '2026-12-30')[0]).toMatch('due in 3 days');
  });
  test('due on the 31st in a month with 30 days: use the 30th', () => {
    expect(bill(31, '2026-04-30')[0]).toMatch('due today');
  });
  test('this month has no score yet', () => {
    expect(buildReminders({ billDueDay: null }, true, '2026-12-26').map((r) => r.type)).toEqual(['checkin']);
  });
  test('todayInIndia looks like a date', () => {
    expect(todayInIndia()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
