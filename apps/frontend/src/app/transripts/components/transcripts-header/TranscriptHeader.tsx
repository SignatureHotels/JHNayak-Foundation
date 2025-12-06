import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SharedSectionHeader from '../../../../components/section-header/SectionHeader';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { stockIndicesData } from '../../mock-data/stock-indices';
import { themeColors } from '../../../../theme/palette';
import { useSectionHeaderStyles } from './TranscriptHeader.styles';

const SectionHeader = () => {
  const styles = useSectionHeaderStyles();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Typography sx={styles.title}>{COMPONENT_LABELS.TRANSCRIPT}</Typography>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <Box sx={styles.centerSection}>
        {stockIndicesData.map((index) => (
          <Box key={index.id} sx={styles.indexItem}>
            <Typography sx={styles.indexName}>{index.name}</Typography>
            <Typography sx={styles.indexChange}>{index.change}</Typography>
          </Box>
        ))}
      </Box>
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
      <SharedSectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default SectionHeader;
