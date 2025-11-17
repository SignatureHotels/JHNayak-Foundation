import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors } from '../../utils/constants';
import { fundamentalCardsData } from '../../mock-data/fundamental-cards-data';

const useFundamentalCardsStyles = () => {
  const theme = useTheme();

  return {
    cardsRow: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      boxSizing: 'border-box',
      marginTop: theme.spacing(0),
    },
    card: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    cardTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
      marginBottom: theme.spacing(2),
    },
    metricsContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
      width: '100%',
    },
    metricRow: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
    },
    metricLabel: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textAlign: 'left',
    },
    metricValue: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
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
