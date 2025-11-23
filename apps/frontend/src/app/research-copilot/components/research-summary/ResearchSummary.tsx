import { lazy, Suspense } from 'react';
import { Box, Typography, IconButton, useTheme } from '@mui/material';
import { LoadingFallbackComponents } from '../../../../components';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
} from '../../utils/constants';

// Lazy load GrowthChart (at the bottom of the component)
const GrowthChart = lazy(() => import('./GrowthChart'));

const useResearchSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexColumnGap(0),
      height: '100%',
    },
    iconGroup: {
      ...commonStyles.flexRowGap(1),
      justifyContent: 'flex-end',
      ...commonStyles.mb(2),
    },
    iconButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      width: theme.spacing(3),
      height: theme.spacing(3),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    iconColor: themeColors.white,
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    headerTitle: {
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
      color: themeColors.white,
    },
    pencilIconButton: {
      color: themeColors.black,
      ...commonStyles.padding(0.5),
      width: theme.spacing(4),
      height: theme.spacing(4),
      ...commonStyles.backgroundColor(themeColors.white),
      borderRadius: '50%',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.white),
        opacity: 0.9,
      },
    },
    pencilIconColor: themeColors.black,
    content: {
      flex: 1,
      overflow: 'hidden',
    },
    executiveSummary: {
      ...commonStyles.mb(3),
    },
    summaryText: {
      ...commonStyles.mb(1),
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      color: themeColors.white,
    },
    list: {
      ...commonStyles.my(1),
      ...commonStyles.paddingLeft(3),
      listStyleType: 'disc',
      '& li': {
        ...commonStyles.mb(0.5),
        '&::marker': {
          color: themeColors.white,
        },
      },
    },
    listItemText: {
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      color: themeColors.white,
    },
    paragraph: {
      ...commonStyles.mt(2),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      color: themeColors.white,
    },
    aiSuggestionBox: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      ...commonStyles.mb(3),
    },
    aiSuggestionLabel: {
      ...commonStyles.mb(1),
      fontSize: theme.typography.subtitle2?.fontSize || theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.subtitle2?.fontWeight || theme.typography.body2.fontWeight,
      color: themeColors.black,
    },
    aiSuggestionText: {
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      color: themeColors.black,
    },
  };
};

const ResearchSummary = () => {
  const styles = useResearchSummaryStyles();
  const { executiveSummary, aiSuggestion } = researchSummaryData;

  return (
    <Box sx={styles.root}>
      <Box sx={styles.iconGroup}>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={COMPONENT_ICONS.ZOOM_IN}
            size={16}
            color={styles.iconColor}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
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
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={COMPONENT_ICONS.FULLSCREEN}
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
