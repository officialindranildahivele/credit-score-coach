// Passwords that attackers try first. A real product would use a much longer list.
const COMMON = [
  '12345678', '123456789', '1234567890', '11111111', 'abcd1234', 'password', 'password1', 'password123', 'qwerty123', 'qwertyuiop', 'india123',
];

// Returns a message if the password is not good enough, or null if it is fine.
function checkPassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password needs at least 8 characters';
  }
  if (password.length > 72) {
    return 'Password can have at most 72 characters';
  }
  if (COMMON.includes(password.toLowerCase())) {
    return 'That password is too easy to guess';
  }
  return null;
}

module.exports = { checkPassword };
