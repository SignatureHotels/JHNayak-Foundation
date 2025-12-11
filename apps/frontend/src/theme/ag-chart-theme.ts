import { AgCharts } from 'ag-charts-community';

export const agChartTheme = AgCharts.create({
  theme: 'ag-vivid-dark',
});

// Global CSS for ag-charts animations and performance
export const agChartGlobalStyles = `
  /* In your global styles or component */
  .chart-container {
    will-change: transform, opacity;
  }

  .ag-charts svg {
    shape-rendering: geometricPrecision;
  }

  /* Ensure animations are smooth */
  @media (prefers-reduced-motion: reduce) {
    .ag-charts svg path,
    .ag-charts svg line,
    .ag-charts svg text {
      animation: none !important;
      stroke-dasharray: none !important;
      stroke-dashoffset: 0 !important;
      opacity: 1 !important;
    }
  }
`;