import { Grid, Typography } from '@mui/material';
import PortfolioCard from './PortfolioCard';
import { usePortfolioCardFlexStyles } from './PortfolioCardFlex.styles';

const PortfolioCardFlex = () => {
  const styles = usePortfolioCardFlexStyles();

  return (
    <Grid container spacing={2} sx={styles.gridContainer}>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard title="$13.6M" content="Your Portfolio" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard
          titleVariant="positive"
          title="+312K"
          titleSubtext={
            <Typography
              variant="body2"
              sx={styles.subtextText}
              color="greenText"
            >
              15%
            </Typography>
          }
          content="Daily Profit/Loss"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard title="12%" content="Total Returns" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}>
        <PortfolioCard
          titleVariant="positive"
          title="0.41"
          titleSubtext="Positive"
          content="Sentiment Index"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}>
        <PortfolioCard
          title="120"
          titleSubtext="12+ Sector"
          content="Holdings"
        />
      </Grid>
    </Grid>
  );
};

export default PortfolioCardFlex;
