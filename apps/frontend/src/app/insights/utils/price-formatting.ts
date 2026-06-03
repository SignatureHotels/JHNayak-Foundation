export const getPriceDecimalsForRange = (
  min?: number | null,
  max?: number | null
) => {
  const values = [min, max].filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value)
  );

  if (values.length === 0) return 2;

  return values.some((value) => Math.abs(value) > 0 && Math.abs(value) < 1)
    ? 4
    : 2;
};

const roundAxisNumber = (value: number) => Number(value.toPrecision(12));

const getNiceInterval = (roughInterval: number) => {
  if (!Number.isFinite(roughInterval) || roughInterval <= 0) return 1;

  const exponent = Math.floor(Math.log10(roughInterval));
  const magnitude = 10 ** exponent;
  const normalized = roughInterval / magnitude;

  if (normalized <= 1) return magnitude;
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 2.5) return 2.5 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  return 10 * magnitude;
};

export const getPriceAxisScale = (
  min?: number | null,
  max?: number | null,
  splitCount = 5
) => {
  const values = [min, max].filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value)
  );

  if (values.length === 0) {
    return { min: 0, max: 1, interval: 0.2 };
  }

  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const span = dataMax - dataMin;
  const padding = (span || Math.abs(dataMax) || 1) * 0.05;
  const rawMin =
    dataMin >= 0 ? Math.max(0, dataMin - padding) : dataMin - padding;
  const rawMax = dataMax + padding;
  const interval = getNiceInterval((rawMax - rawMin) / splitCount);
  const axisMin =
    dataMin >= 0
      ? Math.max(0, Math.floor(rawMin / interval) * interval)
      : Math.floor(rawMin / interval) * interval;
  let axisMax = Math.ceil(rawMax / interval) * interval;

  if (axisMax <= axisMin) {
    axisMax = axisMin + interval;
  }

  return {
    min: roundAxisNumber(axisMin),
    max: roundAxisNumber(axisMax),
    interval: roundAxisNumber(interval),
  };
};
