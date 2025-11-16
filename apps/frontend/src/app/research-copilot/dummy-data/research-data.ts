import { ResearchSummaryData } from '../utils/types';

export const researchSummaryData: ResearchSummaryData = {
  executiveSummary: {
    id: 1,
    title: 'Executive summary',
    metrics: [
      { label: 'Total revenue', value: '$900,000,000' },
      { label: 'Gross profit', value: '$550,000,000' },
      { label: 'Operating income', value: '$225,000,000' },
      { label: 'Net income (profit after tax)', value: '$163,500,000' },
    ],
    description:
      "XYZ's FY2024-25 was a year of consolidation. The company posted a healthy overall profit driven mainly by strong performance in Cloud Services and Renewable Energy, while Hardware Sales and Retail & Consumer segments were under pressure and recorded operating losses after allocating corporate costs.",
  },
  aiSuggestion: {
    text: 'Please provide the detailed annual report for financial year 2024-2025. State the losses in the sector with the major gain in which sector. Also, provide data of the stakeholders in the company.',
  },
  growthData: [
    { year: 'FY 21-22', value: 36, displayValue: '36M' },
    { year: 'FY 22-23', value: 23, displayValue: '23M' },
    { year: 'FY 23-24', value: 23, displayValue: '23M' },
    { year: 'FY 24-25', value: 30, displayValue: '30M' },
  ],
};

export const initialPrompt = {
  id: '1',
  text: 'Please provide the detailed annual report for financial year 2024-2025. State the losses in the sector with the major gain in which sector. Also, provide data of the stakeholders in the company.',
  timestamp: new Date(),
  isEditable: true,
};

