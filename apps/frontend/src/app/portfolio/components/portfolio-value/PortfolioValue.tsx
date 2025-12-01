import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import { PortfolioValueChart } from './';
import { Box, Switch, FormControlLabel, Stack } from '@mui/material';
import { usePortfolioValueStyles } from './PortfolioValue.styles';
import { useState } from 'react';

const PortfolioValue = () => {
  const styles = usePortfolioValueStyles();
  const [showBenchmark, setShowBenchmark] = useState(true);
  const [showDrawdown, setShowDrawdown] = useState(false);

  return (
    <CardLayout height="100%">
      <Box sx={styles.headerContainer}>
        <SectionHeader
          title="Portfolio Value (90D)"
          innerHeader
          rightComponent={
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
          }
        />
      </Box>
      <PortfolioValueChart
        showBenchmark={showBenchmark}
        showDrawdown={showDrawdown}
      />
    </CardLayout>
  );
};

export default PortfolioValue;
