import { useState } from 'react';
import { Box, ClickAwayListener, Typography } from '@mui/material';
import { useSearchParams } from 'react-router';
import GlobalSearchOverlay from '../../../../components/global-search-overlay/GlobalSearchOverlay';
import { SearchField } from '../../../../components/search-field';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { useDigitalTwinHeaderStyles } from './DigitalTwinHeader.styles';

const DigitalTwinHeader = () => {
  const styles = useDigitalTwinHeaderStyles();
  const [searchValue, setSearchValue] = useState('');
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const { data: stockDetails } = useStocksDetails(ticker);
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);

  return (
    <Box sx={styles.container}>
      <Box sx={styles.headerContent}>
        <Box sx={styles.leftWrapper}>
          <Typography variant="h4" sx={styles.title}>
            {COMPONENT_LABELS.DIGITAL_TWIN}
          </Typography>
        </Box>

        <Box sx={styles.centerWrapper}>
          {stockDetails?.company_name && (
            <Typography variant="h4" sx={styles.title}>
              {stockDetails.canonical_ticker || stockDetails.ticker
                ? `${stockDetails.canonical_ticker || stockDetails.ticker} - `
                : ''}
              {stockDetails.company_name}
            </Typography>
          )}
        </Box>

        <Box sx={styles.rightWrapper}>
          <ClickAwayListener onClickAway={() => setIsSearchOverlayOpen(false)}>
            <Box sx={styles.rightSection}>
              <Box
                onClick={() => setIsSearchOverlayOpen(true)}
                sx={styles.searchTrigger}
              >
                <Box sx={styles.searchFieldWrapper}>
                  <SearchField
                    placeholder={COMPONENT_LABELS.SEARCH_STOCK}
                    value={searchValue}
                    onChange={setSearchValue}
                    leftIcon={COMPONENT_ICONS.MAGNIFY}
                    rightIcon={COMPONENT_ICONS.ARROW_RIGHT}
                    leftIconColor={themeColors.white}
                    rightIconColor={themeColors.lightBlue}
                  />
                </Box>
              </Box>
              {isSearchOverlayOpen && (
                <GlobalSearchOverlay
                  searchQuery={searchValue}
                  onClose={() => setIsSearchOverlayOpen(false)}
                />
              )}
            </Box>
          </ClickAwayListener>
        </Box>
      </Box>
    </Box>
  );
};

export default DigitalTwinHeader;
