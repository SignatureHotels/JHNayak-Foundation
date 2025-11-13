import { Grid, Typography } from '@mui/material';
import PortfolioCard from './PortfolioCard';

const PortfolioCardFlex = () => {
  return (
    <Grid container columns={15} spacing={2}>
      <Grid size={{ xs: 15, md: 9, lg: 5, xl: 3 }}>
        <PortfolioCard title="$13.6M" content="Your Portfolio" />
      </Grid>
      <Grid size={{ xs: 15, md: 9, lg: 5, xl: 3 }}>
        <PortfolioCard
          titleVariant="positive"
          title="+312K"
          titleSubtext={
            <>
              <Typography variant="body2" color={'greenText'}>
                15%
              </Typography>
            </>
          }
          content="Daily Profit/Loss"
        />
      </Grid>
      <Grid size={{ xs: 15, md: 9, lg: 5, xl: 3 }}>
        <PortfolioCard title="12%" content="Total Returns" />
      </Grid>
      <Grid size={{ xs: 15, md: 9, lg: 5, xl: 3 }}>
        <PortfolioCard
          titleVariant="positive"
          title="0.41"
          titleSubtext="Positive"
          content="Sentiment Index"
        />
      </Grid>
      <Grid size={{ xs: 15, md: 9, lg: 5, xl: 3 }}>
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
