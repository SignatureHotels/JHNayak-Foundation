import { Box, Typography, useTheme, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import GrowthChart from './GrowthChart';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { AI_SUGGESTION_COLOR, ICONS } from '../../utils/constants';

const useResearchSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    },
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
      height: '100%',
    },
    section: {
      ...commonStyles.padding(2),
    },
    sectionHeader: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    sectionHeaderRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    sectionNumber: {
      width: theme.spacing(3),
      height: theme.spacing(3),
      borderRadius: '50%',
      backgroundColor: themeColors.grey2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: `1px solid ${themeColors.grey3}`,
    },
    sectionTitle: {
      flex: 1,
    },
    iconButton: {
      color: themeColors.textSecondary,
      padding: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: themeColors.grey2,
      },
    },
    aiSuggestionBox: {
      backgroundColor: AI_SUGGESTION_COLOR,
      borderRadius: theme.spacing(1),
      ...commonStyles.padding(2),
    },
    aiLabel: {
      fontWeight: 500,
    },
    chartSection: {
      ...commonStyles.padding(2),
    },
  };
};

const ResearchSummary = () => {
  const styles = useResearchSummaryStyles();
  const commonStyles = useCommonStyles();
  const { executiveSummary, aiSuggestion } = researchSummaryData;

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        {/* Executive Summary */}
        <Box sx={styles.section}>
          <Box sx={styles.sectionHeader}>
            <Box sx={styles.sectionNumber}>
              <Typography variant="body2" color="whiteText">
                {executiveSummary.id}
              </Typography>
            </Box>
            <Typography variant="h4" color="whiteText" sx={styles.sectionTitle}>
              {executiveSummary.title}
            </Typography>
            <Box sx={styles.sectionHeaderRight}>
              <IconButton size="small" sx={styles.iconButton}>
                <Icon
                  path={ICONS.zoomIn}
                  size={1}
                  color={themeColors.textSecondary}
                />
              </IconButton>
              <IconButton size="small" sx={styles.iconButton}>
                <Icon
                  path={ICONS.fitToScreen}
                  size={1}
                  color={themeColors.textSecondary}
                />
              </IconButton>
              <IconButton size="small" sx={styles.iconButton}>
                <Icon
                  path={ICONS.fullscreen}
                  size={1}
                  color={themeColors.textSecondary}
                />
              </IconButton>
              <IconButton size="small" sx={styles.iconButton}>
                <Icon
                  path={ICONS.edit}
                  size={1}
                  color={themeColors.textSecondary}
                />
              </IconButton>
            </Box>
          </Box>

          <Box sx={commonStyles.mt(2)}>
            {executiveSummary.metrics.map((metric, index) => (
              <Typography
                key={index}
                variant="body1"
                color="whiteText"
                sx={commonStyles.mt(1)}
              >
                <strong>{metric.label}:</strong> {metric.value}
              </Typography>
            ))}
          </Box>

          <Typography
            variant="body1"
            color="textSecondary"
            sx={commonStyles.mt(2)}
          >
            {executiveSummary.description}
          </Typography>
        </Box>

        {/* AI Suggestion Box */}
        <Box sx={styles.aiSuggestionBox}>
          <Typography variant="body2" color="whiteText" sx={styles.aiLabel}>
            AI Suggestion
          </Typography>
          <Typography variant="body1" color="whiteText" sx={commonStyles.mt(1)}>
            {aiSuggestion.text}
          </Typography>
        </Box>

        {/* Growth Chart */}
        <Box sx={styles.chartSection}>
          <Typography variant="h4" color="whiteText" sx={commonStyles.mb(2)}>
            Growth Per Year
          </Typography>
          <GrowthChart />
        </Box>
      </Box>
    </Box>
  );
};

export default ResearchSummary;
