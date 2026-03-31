import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import { PortfolioValueChart } from './';
import { Box } from '@mui/material';
import { usePortfolioValueStyles } from './PortfolioValue.styles';
import { useState } from 'react';

interface PortfolioValueProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const PortfolioValue = ({ viewMode = 'market', portfolioId = 0, activeCountry }: PortfolioValueProps) => {
  const styles = usePortfolioValueStyles();
  const [showBenchmark] = useState(false);
  const [showDrawdown] = useState(false);

  return (
    <CardLayout height="100%">
      <Box sx={styles.headerContainer}>
        <SectionHeader
          title="Portfolio Value (90D)"
          innerHeader
        /* rightComponent={
          <Stack direction="row" spacing={2} sx={styles.togglesContainer}>
            <FormControlLabel
              control={
                <Switch
                  checked={showBenchmark}
                  onChange={(e) => setShowBenchmark(e.target.checked)}
                  size="small"
                  sx={styles.switch}
                />
              }
              label="Benchmark"
              sx={styles.switchLabel}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={showDrawdown}
                  onChange={(e) => setShowDrawdown(e.target.checked)}
                  size="small"
                  sx={styles.switch}
                />
              }
              label="Drawdown"
              sx={styles.switchLabel}
            />
          </Stack>
        } */
        />
      </Box>
      <PortfolioValueChart
        showBenchmark={showBenchmark}
        showDrawdown={showDrawdown}
        viewMode={viewMode}
        portfolioId={portfolioId}
        activeCountry={activeCountry}
      />
    </CardLayout>
  );
};

export default PortfolioValue;
