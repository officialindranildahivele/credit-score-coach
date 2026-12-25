// The home-loan maths. Pure functions again: numbers in, numbers out.

// How far the rate might fall, in percentage points. These are examples to
// show the size of the opportunity. They are not a prediction: the bank decides.
const RATE_CUTS = [0.25, 0.5];

// The monthly payment on a loan.
//   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
function emi(principal, annualRate, years) {
  const months=years*12;
  const monthlyRate=annualRate/100/12;
  const numerator=principal*monthlyRate*Math.pow(1+monthlyRate, months);
  const denominator=Math.pow(1+monthlyRate, months)-1;
  if(denominator===0) return principal/months;
  return numerator/denominator;
}

function estimateSavings({ outstanding, annualRate, yearsLeft }) {
  const currentEmi = emi(outstanding, annualRate, yearsLeft);
  const months = yearsLeft * 12;

  const scenarios = RATE_CUTS.filter((cut) => cut < annualRate).map((cut) => {
    const newRate = Math.round((annualRate - cut) * 100) / 100;
    const newEmi = emi(outstanding, newRate, yearsLeft);
    return {
      newRate,
      newEmi: Math.round(newEmi),
      monthlySaving: Math.round(currentEmi - newEmi),
      totalSaving: Math.round((currentEmi - newEmi) * months),
    };
  });

  return {
    isEstimate: true,
    assumes: ['The same number of years left', 'The rate does not change again', 'No switching or processing fees'],
    currentRate: annualRate,
    currentEmi: Math.round(currentEmi),
    scenarios,
  };
}

module.exports = { emi, estimateSavings };
