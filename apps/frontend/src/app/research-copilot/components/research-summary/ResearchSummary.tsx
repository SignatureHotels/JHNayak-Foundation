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

// Lazy load GrowthChart (at the bottom of the component)
const GrowthChart = lazy(() => import('./GrowthChart'));

interface ResearchSummaryProps {
  onExpand?: () => void;
  isExpanded?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

const ResearchSummary = ({ onExpand, isExpanded, onZoomIn, onZoomOut }: ResearchSummaryProps) => {
  const styles = useResearchSummaryStyles();
  const { executiveSummary, aiSuggestion } = researchSummaryData;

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
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={COMPONENT_ICONS.COPY}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
        <IconButton
          size="small"
          sx={styles.iconButton}
          onClick={onExpand}
        >
          <Icon
            path={isExpanded ? COMPONENT_ICONS.FULLSCREEN_EXIT : COMPONENT_ICONS.FULLSCREEN}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
      </Box>

      <Box sx={styles.header}>
        <Typography variant="h5" sx={styles.headerTitle}>
          {executiveSummary.id}. {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
        </Typography>
        <IconButton size="small" sx={styles.pencilIconButton}>
          <Icon
            path={COMPONENT_ICONS.PENCIL}
            size={16}
            color={styles.pencilIconColor}
          />
        </IconButton>
      </Box>

      <Box sx={styles.content}>
        <Box sx={styles.executiveSummary}>
          <Typography variant="body1" sx={styles.summaryText}>
            {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
          </Typography>
          <Box component="ul" sx={styles.list}>
            {executiveSummary.metrics.map((metric, index) => (
              <li key={index}>
                <Typography variant="body2" sx={styles.listItemText}>
                  {metric.label}: {metric.value}
                </Typography>
              </li>
            ))}
          </Box>
          <Typography variant="body2" sx={styles.paragraph}>
            {executiveSummary.description}
          </Typography>
        </Box>

        <Box sx={styles.aiSuggestionBox}>
          <Typography variant="subtitle2" sx={styles.aiSuggestionLabel}>
            {COMPONENT_LABELS.AI_SUGGESTION}
          </Typography>
          <Typography variant="body2" sx={styles.aiSuggestionText}>
            {aiSuggestion.text}
          </Typography>
        </Box>

        <Suspense
          fallback={<LoadingFallbackComponents minHeight="200px" />}
        >
          <GrowthChart />
        </Suspense>
      </Box>
    </Box>
  );
};

export default ResearchSummary;
