import { lazy, Suspense } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { LoadingFallbackComponents } from '../../../../components';
import Icon from '@mdi/react';
import { researchSummaryData } from '../../dummy-data/research-data';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
} from '../../utils/constants';
import { useResearchSummaryStyles } from './ResearchSummary.styles';
import { useCompanyExecutiveSummary } from '../../../../api-hooks/research-copilot/useCompanyExecutiveSummary';
import { usePromptSuggestions } from '../../../../api-hooks/research-copilot/usePromptSuggestions';
import { formatCurrency } from '../../../../utils';

// Lazy load GrowthChart (at the bottom of the component)
const GrowthChart = lazy(() => import('./GrowthChart'));

interface ResearchSummaryProps {
  stockId: number;
  onExpand?: () => void;
  isExpanded?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

const ResearchSummary = ({ stockId, onExpand, isExpanded, onZoomIn, onZoomOut }: ResearchSummaryProps) => {
  const styles = useResearchSummaryStyles();

  // Fetch real data
  const { data: summaryData, isLoading: isLoadingSummary, isError: isErrorSummary } = useCompanyExecutiveSummary(stockId);
  const { data: suggestions, isLoading: isLoadingSuggestions } = usePromptSuggestions(stockId);

  console.log('[ResearchSummary] stockId:', stockId);
  console.log('[ResearchSummary] summaryData:', summaryData);
  console.log('[ResearchSummary] isLoadingSummary:', isLoadingSummary);
  console.log('[ResearchSummary] isErrorSummary:', isErrorSummary);
  console.log('[ResearchSummary] suggestions:', suggestions);

  const executiveSummary = summaryData?.[0]; // Assuming we take the latest/first summary
  const aiSuggestion = suggestions?.[0];

  // Dummy fallback if data is missing, or handle empty state gracefully
  const displaySummary = executiveSummary ? {
    id: executiveSummary.summary_id,
    description: executiveSummary.narrative,
    metrics: [
      { label: 'Total revenue', value: formatCurrency(executiveSummary.total_revenue || 0) },
      { label: 'Gross profit', value: formatCurrency(executiveSummary.gross_profit || 0) },
      { label: 'Operating income', value: formatCurrency(executiveSummary.operating_income || 0) },
      { label: 'Net income (profit after tax)', value: formatCurrency(executiveSummary.net_income || 0) },
    ]
  } : researchSummaryData.executiveSummary; // Fallback to dummy for now if API fails/empty

  const displaySuggestion = aiSuggestion ? {
    text: aiSuggestion.suggested_prompt
  } : researchSummaryData.aiSuggestion;

  return (
    <Box sx={styles.root}>
      <Box sx={styles.iconGroup}>
        <IconButton size="small" sx={styles.iconButton} onClick={onZoomIn}>
          <Icon
            path={COMPONENT_ICONS.ZOOM_IN}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton} onClick={onZoomOut}>
          <Icon
            path={COMPONENT_ICONS.ZOOM_OUT}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
        <IconButton
          size="small"
          sx={styles.iconButton}
          onClick={() => {
            if (displaySummary?.description) {
              navigator.clipboard.writeText(displaySummary.description);
            }
          }}
        >
          <Icon
            path={COMPONENT_ICONS.COPY}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
        {/* <IconButton
          size="small"
          sx={styles.iconButton}
          onClick={onExpand}
        >
          <Icon
            path={isExpanded ? COMPONENT_ICONS.FULLSCREEN_EXIT : COMPONENT_ICONS.FULLSCREEN}
            size={16}
            color={styles.iconColor}
          />
        </IconButton> */}
      </Box>

      <Box sx={styles.header}>
        <Typography variant="h5" sx={styles.headerTitle}>
          {displaySummary.id}. {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
        </Typography>
        {/* <IconButton size="small" sx={styles.pencilIconButton}>
          <Icon
            path={COMPONENT_ICONS.PENCIL}
            size={16}
            color={styles.pencilIconColor}
          />
        </IconButton> */}
      </Box>

      <Box sx={styles.content}>
        <Box sx={styles.executiveSummary}>
          <Typography variant="body1" sx={styles.summaryText}>
            {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
          </Typography>
          <Box component="ul" sx={styles.list}>
            {displaySummary.metrics.map((metric, index) => (
              <li key={index}>
                <Typography variant="body2" sx={styles.listItemText}>
                  {metric.label}: {metric.value}
                </Typography>
              </li>
            ))}
          </Box>
          <Typography variant="body2" sx={styles.paragraph}>
            {displaySummary.description}
          </Typography>
        </Box>

        {/* <Box sx={styles.aiSuggestionBox}>
          <Typography variant="subtitle2" sx={styles.aiSuggestionLabel}>
            {COMPONENT_LABELS.AI_SUGGESTION}
          </Typography>
          <Typography variant="body2" sx={styles.aiSuggestionText}>
            {displaySuggestion.text}
          </Typography>
        </Box> */}

        <Suspense
          fallback={<LoadingFallbackComponents minHeight="200px" />}
        >
          <GrowthChart stockId={stockId} />
        </Suspense>
      </Box>
    </Box>
  );
};

export default ResearchSummary;
