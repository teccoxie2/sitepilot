/** First non-negative month-end cumulative cash flow; null means not recovered in the window. */
export function implementationPaybackMonths(
  initialCost: number,
  annualOperatingCost: number,
  annualBenefit: number,
  annualRamp: readonly number[],
): number | null {
  if (![initialCost, annualOperatingCost, annualBenefit, ...annualRamp].every(value => Number.isFinite(value) && value >= 0)) {
    throw new RangeError('Cash-flow inputs must be finite and non-negative')
  }
  if (initialCost === 0) return 0
  let cumulative = -initialCost
  for (let month = 1; month <= annualRamp.length * 12; month++) {
    cumulative += (annualBenefit * annualRamp[Math.floor((month - 1) / 12)] - annualOperatingCost) / 12
    // Relative machine precision avoids missing an exact break-even boundary through summation error.
    if (cumulative >= -Number.EPSILON * Math.max(1, initialCost, annualOperatingCost, annualBenefit) * month) return month
  }
  return null
}
