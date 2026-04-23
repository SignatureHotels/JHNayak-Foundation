import { useState } from 'react';
import { Box, Typography, ClickAwayListener } from '@mui/material';
import { useSearchParams } from 'react-router';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useValuationHeaderStyles } from './ValuationHeader.styles';
import { StocksDetails } from '@ef-workspace/shared-utility';
import GlobalSearchOverlay from '../../../../components/global-search-overlay/GlobalSearchOverlay';

interface ValuationHeaderProps {
  stockDetails?: StocksDetails | null;
}

const ValuationHeader = ({ stockDetails }: ValuationHeaderProps) => {
  const styles = useValuationHeaderStyles();
  const [searchValue, setSearchValue] = useState('');
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  return (
    <CardLayout variant="black" marginBottom={3} sx={styles.container}>
      <Box sx={styles.headerContent}>
        <Box sx={styles.leftWrapper}>
          <Typography variant="h4" sx={styles.title}>{COMPONENT_LABELS.VALUATION}</Typography>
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
              <Box onClick={() => setIsSearchOverlayOpen(true)} sx={{ cursor: 'pointer', width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                <Box sx={styles.searchFieldWrapper}>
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

export default ValuationHeader;
