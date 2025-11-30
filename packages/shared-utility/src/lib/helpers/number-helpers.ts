export function convertToPercentage(
  value: number,
  shouldReturnString = false
): number | string {
  if (value === null || value === undefined) {
    return 0;
  }

  const percentage = value * 100;
  if (shouldReturnString) {
    return `${percentage}%`;
  }
  return percentage;
}
