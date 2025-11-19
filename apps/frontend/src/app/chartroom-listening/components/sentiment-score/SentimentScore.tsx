import { Box, Typography, useTheme } from '@mui/material';
import { ComponentLabels, ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';

const useSentimentScoreStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '656px',
      height: '541px',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: ComponentColors.BG_GREY1,
      borderRadius: theme.spacing(1.5),
      minHeight: 0,
    },
    header: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      padding: theme.spacing(2, 3),
      gap: theme.spacing(0.5),
      marginBottom: theme.spacing(2),
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    rsiText: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    cardLayout: {
      paddingLeft: 0,
      paddingRight: 0,
      borderTop: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    chartContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
    chartPlaceholder: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '14px',
      fontWeight: 400,
      textAlign: 'center',
    },
    content: {
      display: 'flex',
      flexDirection: 'column',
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
          {ComponentLabels.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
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
