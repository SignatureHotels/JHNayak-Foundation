import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useFundamentalHeaderStyles } from './FundamentalHeader.styles';

const FundamentalHeader = () => {
  const styles = useFundamentalHeaderStyles();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Typography variant="h4" sx={styles.title}>
      {COMPONENT_LABELS.FUNDAMENTALS}
    </Typography>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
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

export default FundamentalHeader;
