import { useState } from 'react';
import { Box, Typography, ClickAwayListener } from '@mui/material';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useInsightsHeaderStyles } from './InsightsHeader.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import GlobalSearchOverlay from '../../../../components/global-search-overlay/GlobalSearchOverlay';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';

interface InsightsHeaderProps {
  stockId: number;
}

const SectionHeader = ({ stockId }: InsightsHeaderProps) => {
  const styles = useInsightsHeaderStyles();
  const [searchValue, setSearchValue] = useState('');
  void stockId;
  const { ticker, providerTicker } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;
  const { data: stockDetails } = useStocksDetails(effectiveTicker, !!effectiveTicker);
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  return (
    <CardLayout variant="black" marginBottom={3} sx={styles.container}>
      <Box sx={styles.headerContent}>
        <Box sx={styles.leftWrapper}>
          <Box sx={styles.titleContainer}>
            <Typography variant="h4" sx={styles.title}>
              {COMPONENT_LABELS.INSIGHTS}
            </Typography>
          </Box>
        </Box>

        <Box sx={styles.centerWrapper}>
          {stockDetails?.company_name && (
            <Typography variant="h4" sx={styles.title}>
              {stockDetails.canonical_ticker || stockDetails.ticker ? `${stockDetails.canonical_ticker || stockDetails.ticker} - ` : ''}{stockDetails.company_name}
            </Typography>
          )}
        </Box>

        <Box sx={styles.rightWrapper}>
          <ClickAwayListener onClickAway={() => setIsSearchOverlayOpen(false)}>
            <Box sx={styles.rightSection}>
              <Box onClick={() => setIsSearchOverlayOpen(true)} sx={{ cursor: 'pointer', width: '100%' }}>
                <SearchField
                  placeholder={COMPONENT_LABELS.SEARCH_STOCK}
                  value={searchValue}
                  onChange={setSearchValue}
                  onRightIconClick={handleSearch}
                  leftIcon={COMPONENT_ICONS.MAGNIFY}
                  rightIcon={COMPONENT_ICONS.ARROW_RIGHT}
                  leftIconColor={themeColors.white}
                  rightIconColor={themeColors.lightBlue}
                />
              </Box>
              {isSearchOverlayOpen && (
                <GlobalSearchOverlay searchQuery={searchValue} onClose={() => setIsSearchOverlayOpen(false)} />
              )}
            </Box>
          </ClickAwayListener>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default SectionHeader;
