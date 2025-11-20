import { lazy, Suspense } from 'react';
import { Box, Typography, IconButton, useTheme, CircularProgress } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  ComponentIcons,
  ComponentColors,
  ComponentLabels,
} from '../../utils/constants';

// Lazy load GrowthChart (at the bottom of the component)
const GrowthChart = lazy(() => import('./GrowthChart'));

const useResearchSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    },
    iconGroup: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: theme.spacing(1),
      marginBottom: theme.spacing(2),
    },
    iconButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      width: theme.spacing(3),
      height: theme.spacing(3),
      '&:hover': {
        backgroundColor: themeColors.grey1,
      },
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing(2),
    },
    pencilIconButton: {
      color: themeColors.black,
      padding: theme.spacing(0.5),
      width: theme.spacing(4),
      height: theme.spacing(4),
      backgroundColor: themeColors.white,
      borderRadius: '50%',
      '&:hover': {
        backgroundColor: themeColors.white,
        opacity: 0.9,
      },
    },
    content: {
      flex: 1,
      overflow: 'hidden',
    },
    executiveSummary: {
      marginBottom: theme.spacing(3),
    },
    summaryText: {
      marginBottom: theme.spacing(1),
    },
    list: {
      margin: theme.spacing(1, 0),
      paddingLeft: theme.spacing(3),
      listStyleType: 'disc',
      '& li': {
        marginBottom: theme.spacing(0.5),
        '&::marker': {
          color: themeColors.white,
        },
      },
    },
    paragraph: {
      marginTop: theme.spacing(2),
    },
    aiSuggestionBox: {
      backgroundColor: themeColors.green,
      borderRadius: theme.spacing(1),
      ...commonStyles.padding(2),
      marginBottom: theme.spacing(3),
    },
    aiSuggestionLabel: {
      marginBottom: theme.spacing(1),
      color: themeColors.black,
    },
    aiSuggestionText: {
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
            path={ComponentIcons.ZOOM_IN}
            size={16}
            color={ComponentColors.TEXT_WHITE}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ComponentIcons.ZOOM_OUT}
            size={16}
            color={ComponentColors.TEXT_WHITE}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ComponentIcons.COPY}
            size={16}
            color={ComponentColors.TEXT_WHITE}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ComponentIcons.FULLSCREEN}
            size={16}
            color={ComponentColors.TEXT_WHITE}
          />
        </IconButton>
      </Box>

      <Box sx={styles.header}>
        <Typography variant="h5" color="whiteText">
          {executiveSummary.id}. {ComponentLabels.EXECUTIVE_SUMMARY}
        </Typography>
        <IconButton size="small" sx={styles.pencilIconButton}>
          <Icon
            path={ComponentIcons.PENCIL}
            size={16}
            color={themeColors.black}
          />
        </IconButton>
      </Box>

      <Box sx={styles.content}>
        <Box sx={styles.executiveSummary}>
          <Typography variant="body1" color="whiteText" sx={styles.summaryText}>
            {ComponentLabels.EXECUTIVE_SUMMARY}
          </Typography>
          <Box component="ul" sx={styles.list}>
            {executiveSummary.metrics.map((metric, index) => (
              <li key={index}>
                <Typography variant="body2" color="whiteText">
                  {metric.label}: {metric.value}
                </Typography>
              </li>
            ))}
          </Box>
          <Typography variant="body2" color="whiteText" sx={styles.paragraph}>
            {executiveSummary.description}
          </Typography>
        </Box>

        <Box sx={styles.aiSuggestionBox}>
          <Typography
            variant="subtitle2"
            color="whiteText"
            sx={styles.aiSuggestionLabel}
          >
            {ComponentLabels.AI_SUGGESTION}
          </Typography>
          <Typography
            variant="body2"
            color="whiteText"
            sx={styles.aiSuggestionText}
          >
            {aiSuggestion.text}
          </Typography>
        </Box>

        <Suspense
          fallback={
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
                marginTop: 3,
              }}
            >
              <CircularProgress />
            </Box>
          }
        >
          <GrowthChart />
        </Suspense>
      </Box>
    </Box>
  );
};

export default ResearchSummary;
