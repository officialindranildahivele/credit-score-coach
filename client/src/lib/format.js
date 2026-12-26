// 4000000 becomes ₹40,00,000
export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

// '2026-12-26' becomes Dec 2026
export const monthYear = (date) =>
  new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
