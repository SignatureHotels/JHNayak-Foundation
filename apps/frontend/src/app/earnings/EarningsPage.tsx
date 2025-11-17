import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeader from '../../components/section-header/SectionHeader';
import { SearchField } from '../../components/search-field';
import FilterSection from './components/filter-section/FilterSection';
import Stocks from './components/stocks/Stocks';
import { useEarningsPageStyles } from './EarningsPage.styles';
import { ComponentIcons, ComponentLabels } from './utils/constants';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { FilterState } from './utils/types';

const EarningsPage = () => {
  const styles = useEarningsPageStyles();
  const commonStyles = useCommonStyles();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  // Default to current week
  const getCurrentWeekStart = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Monday
    const monday = new Date(today);
    monday.setDate(diff);
    return monday;
  };

  const [filters, setFilters] = useState<FilterState>({
    searchValue: '',
    selectedCountry: 'Country',
    selectedMarketCap: 'Market Cap',
    startDate: getCurrentWeekStart(),
  });

  const updateFilters = (updates: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  const accentBlue = 'rgba(79, 195, 247, 0.5)';

  const leftComponent = (
    <Box
      sx={{
        ...commonStyles.flexRowGap(1),
        ...commonStyles.flexAlignCenter,
        cursor: 'pointer',
        '&:hover': {
          opacity: 0.8,
        },
      }}
      onClick={handleBack}
    >
      <Icon
        path={ComponentIcons.ARROW_LEFT}
        size={1}
        color={themeColors.white}
      />
      <Typography
        variant="h5"
        color="whiteText"
        sx={{
          position: 'relative',
          ...commonStyles.paddingBottom(0.5),
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            backgroundColor: accentBlue,
          },
        }}
      >
        {ComponentLabels.EARNINGS}
      </Typography>
    </Box>
  );

  const rightComponent = (
    <Box sx={{ maxWidth: '400px', width: '100%' }}>
      <SearchField
        placeholder={ComponentLabels.SEARCH_STOCK}
        value={searchValue}
        onChange={setSearchValue}
        onRightIconClick={handleSearch}
        leftIcon={ComponentIcons.MAGNIFY}
        rightIcon={ComponentIcons.ARROW_RIGHT}
        leftIconColor={themeColors.white}
        rightIconColor={themeColors.white}
      />
    </Box>
  );

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer paddingBottom={5}>
        <Box sx={styles.contentContainer}>
          <SectionHeader
            leftComponent={leftComponent}
            rightComponent={rightComponent}
          />
          <FilterSection filters={filters} onFiltersChange={updateFilters} />
          <Stocks filters={filters} />
        </Box>
      </CommonContainer>
    </Box>
  );
};

export { EarningsPage };
export default EarningsPage;
