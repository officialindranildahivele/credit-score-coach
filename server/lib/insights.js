// Which factors need work most often?
// reports is a list of reports, and each report is a list of factors, for example:
//   [
//     [{ name: 'Payment history', rating: 'needs_work' }, { name: 'Credit usage', rating: 'good' }],
//     [{ name: 'Payment history', rating: 'needs_work' }, { name: 'Credit usage', rating: 'needs_work' }],
//   ]
// The answer for this example is { 'Payment history': 2, 'Credit usage': 1 }
function countWeakFactors(reports) {
  const counts = {};
  for (const report of reports) {
    for (const factor of report) {
      if (factor.rating === 'needs_work') {
        counts[factor.name] = (counts[factor.name] || 0) + 1;
      }
    }       // closes the inner loop
  }         // closes the outer loop (missing)
  return counts;   // missing
}           // closes the function

module.exports = { countWeakFactors };