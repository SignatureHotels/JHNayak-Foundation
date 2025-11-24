import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { fundamentalCardsData } from '../../mock-data/fundamental-cards-data';
import { useFundamentalCardsStyles } from './FundamentalCards.styles';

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
