import { Box, Typography, useTheme, alpha } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';

const useSentimentScoreStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: theme.spacing(82), // 656px / 8 = 82
      height: theme.spacing(67.625), // 541px / 8 = 67.625
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1.5),
      minHeight: 0,
    },
    header: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignStart,
      padding: theme.spacing(2, 3),
      ...commonStyles.mb(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    rsiText: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
    },
    cardLayout: {
      ...commonStyles.paddingLeft(0),
      ...commonStyles.paddingRight(0),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    chartContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
    chartPlaceholder: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textAlign: 'center',
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
  };
};

const SentimentScore = () => {
  const styles = useSentimentScoreStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.header}>
        <Typography sx={styles.title}>
          {COMPONENT_LABELS.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
        </Typography>
        <Typography sx={styles.rsiText}>RSI 14:62:56</Typography>
      </Box>
      <CardLayout variant="black" sx={styles.cardLayout}>
        <Box sx={styles.chartContainer}>
          <SentimentChart />
        </Box>
      </CardLayout>
      <Box sx={styles.content}>{/* Content will be added here */}</Box>
    </Box>
  );
};

export default SentimentScore;
