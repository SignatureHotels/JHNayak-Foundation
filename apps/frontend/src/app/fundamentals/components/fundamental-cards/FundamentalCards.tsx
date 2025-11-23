import { Box, Typography, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { fundamentalCardsData } from '../../mock-data/fundamental-cards-data';

const useFundamentalCardsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardsRow: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      boxSizing: 'border-box',
    },
    card: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(0),
    },
    cardTitle: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
      ...commonStyles.mb(2),
    },
    metricsContainer: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    metricRow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'left',
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'right',
    },
  };
};

const FundamentalCards = () => {
  const styles = useFundamentalCardsStyles();

  return (
    <Box sx={styles.cardsRow}>
      {fundamentalCardsData.cards.map((card, index) => (
        <CardLayout key={index} variant="black" sx={styles.card}>
          <Typography sx={styles.cardTitle}>{card.title}</Typography>
          <Box sx={styles.metricsContainer}>
            {card.metrics.map((metric, metricIndex) => (
              <Box key={metricIndex} sx={styles.metricRow}>
                <Typography sx={styles.metricLabel}>{metric.label}</Typography>
                <Typography sx={styles.metricValue}>{metric.value}</Typography>
              </Box>
            ))}
          </Box>
        </CardLayout>
      ))}
    </Box>
  );
};

export default FundamentalCards;
