import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SharedSectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useInsightsHeaderStyles } from './InsightsHeader.styles';

interface InsightsHeaderProps {
  stockId: number;
}

const SectionHeader = ({ stockId }: InsightsHeaderProps) => {
  const styles = useInsightsHeaderStyles();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Box sx={styles.titleContainer}>
      <Typography variant="h4" sx={styles.title}>
        {COMPONENT_LABELS.INSIGHTS}
      </Typography>
      {/* <Typography variant="body2" sx={styles.stockId}>
        (Stock ID: {stockId})
      </Typography> */}
    </Box>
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
        rightIconColor={themeColors.lightBlue}
      />
    </Box>
  );

  return (
    <CardLayout variant="black" marginBottom={3} sx={styles.container}>
      <SharedSectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default SectionHeader;
