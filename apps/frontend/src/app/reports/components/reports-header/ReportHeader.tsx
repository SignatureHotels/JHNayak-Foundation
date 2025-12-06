import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import UserRevenue from '../../../../components/user-revenue/UserRevenue';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useReportHeaderStyles } from './ReportHeader.styles';

const ReportHeader = () => {
  const styles = useReportHeaderStyles();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  const leftComponent = (
    <Typography variant="h5" sx={styles.title}>
      {COMPONENT_LABELS.REPORTS}
    </Typography>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <UserRevenue />
      <Box sx={styles.searchFieldWrapper}>
        <SearchField
          placeholder={COMPONENT_LABELS.SEARCH_STOCK}
          value={searchValue}
          onChange={setSearchValue}
          onRightIconClick={handleSearch}
          leftIcon={COMPONENT_ICONS.MAGNIFY}
          rightIcon={COMPONENT_ICONS.ARROW_RIGHT}
          leftIconColor={themeColors.white}
          rightIconColor={COMPONENT_COLORS.ICON_PRIMARY}
        />
      </Box>
    </Box>
  );

  return (
    <CardLayout variant="black" marginBottom={3} sx={styles.container}>
      <SectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default ReportHeader;
