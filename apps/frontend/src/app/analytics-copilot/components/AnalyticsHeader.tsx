import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SectionHeader } from '../../../components/section-header';
import { SearchField } from '../../../components/search-field';
import CardLayout from '../../../components/card-layout/CardLayout';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../utils/constants';
import { themeColors } from '../../../theme/palette';
import { useHeaderStyles } from './AnalyticsHeader.styles';

const Header = () => {
  const styles = useHeaderStyles();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Typography variant="h4" sx={styles.title}>
      {COMPONENT_LABELS.RESEARCH_COPILOT}
    </Typography>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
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

export default Header;

