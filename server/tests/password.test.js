const { checkPassword } = require('../lib/password');

describe('checkPassword', () => {
  test('too short', () => {
    expect(checkPassword('abc1234')).toBe('Password needs at least 8 characters');
    expect(checkPassword('')).toBe('Password needs at least 8 characters');
  });
  test('not text at all', () => {
    expect(checkPassword(undefined)).toBe('Password needs at least 8 characters');
    expect(checkPassword(1234567890)).toBe('Password needs at least 8 characters');
  });
  test('exactly 8 and exactly 72 are fine', () => {
    expect(checkPassword('mumbai42')).toBeNull();
    expect(checkPassword('x'.repeat(72))).toBeNull();
  });
  test('too long for bcrypt', () => {
    expect(checkPassword('x'.repeat(73))).toBe('Password can have at most 72 characters');
  });
  test('too common, also with capital letters', () => {
    expect(checkPassword('password123')).toBe('That password is too easy to guess');
    expect(checkPassword('Password123')).toBe('That password is too easy to guess');
  });
  test('a good password returns null', () => {
    expect(checkPassword('blue-train-7-monsoon')).toBeNull();
  });
});
