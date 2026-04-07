import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { AlertsCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { usePortfolioAlerts } from '../../../../api-hooks/portfolio/usePortfolioAlerts';
import { useMemo, useRef, useEffect } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useUserAlerts } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface AlertsProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const Alerts = ({ viewMode = 'market', portfolioId = 0, activeCountry }: AlertsProps) => {
  const styles = useAlertsStyles();
  
  const portfolioAlertsQuery = usePortfolioAlerts(portfolioId, 100, true);
  const userAlertsQuery = useUserAlerts(activeCountry, 100, true);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ref,
  } = viewMode === 'portfolio' ? portfolioAlertsQuery : userAlertsQuery;

  // Flatten the pages
  const allAlerts = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? allAlerts.length + 1 : allAlerts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150, // Estimate card height
    overscan: 5,
  });

  useEffect(() => {
    const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse();
    if (!lastItem) return;

    if (
      lastItem.index >= allAlerts.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    allAlerts.length,
    isFetchingNextPage,
    rowVirtualizer.getVirtualItems(),
  ]);

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiBell} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Alerts
            </Typography>
          </Stack>
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (error || (!isLoading && allAlerts.length === 0)) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiBell} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Alerts
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              No alerts data present
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiBell} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            Alerts
          </Typography>
        </Stack>
        <Box
          ref={parentRef}
          sx={{
            ...styles.alertsList,
            overflowY: 'auto',
            height: '100%',
            contain: 'strict',
          }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const isLoaderRow = virtualRow.index > allAlerts.length - 1;
              const alert = allAlerts[virtualRow.index];

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {isLoaderRow ? (
                    hasNextPage ? (
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography color="textSecondary">
                          Loading more...
                        </Typography>
                      </Box>
                    ) : null
                  ) : (
                    <Box sx={{ pb: 2 }}>
                      <AlertsCard alert={alert} />
                    </Box>
                  )}
                </div>
              );
            })}
          </div>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
