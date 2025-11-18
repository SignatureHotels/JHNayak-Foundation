export interface CasualityDataPoint {
  month: string;
  causality1: number;
  causality2: number;
  causality3: number;
}

export interface CasualityChartData {
  data: CasualityDataPoint[];
}

export const casualityChartData: CasualityChartData = {
  data: [
    { month: 'Jan', causality1: 5.2, causality2: 5.8, causality3: 5.5 },
    { month: 'Feb', causality1: 4.8, causality2: 5.4, causality3: 5.2 },
    { month: 'Mar', causality1: 5.5, causality2: 6.0, causality3: 5.7 },
    { month: 'Apr', causality1: 4.9, causality2: 5.5, causality3: 5.3 },
    { month: 'May', causality1: 5.3, causality2: 5.9, causality3: 5.6 },
    { month: 'Jun', causality1: 5.1, causality2: 5.7, causality3: 5.4 },
    { month: 'July', causality1: 5.6, causality2: 6.1, causality3: 5.8 },
    { month: 'Aug', causality1: 5.0, causality2: 5.6, causality3: 5.3 },
    { month: 'Sep', causality1: 5.4, causality2: 6.0, causality3: 5.7 },
  ],
};

