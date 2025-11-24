import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useFundamentalHeaderStyles } from './FundamentalHeader.styles';

const FundamentalHeader = () => {
  const styles = useFundamentalHeaderStyles();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const handleBack = () => {
    navigate('/portfolio');
  };

  const handleSearch = () => {
    // Handle search logic
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon
          path={COMPONENT_ICONS.ARROW_LEFT}
          size={1}
          color={themeColors.white}
        />
      </Box>
      <Typography variant="h5" sx={styles.title}>
        {COMPONENT_LABELS.FUNDAMENTALS}
      </Typography>
    </Box>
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
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default FundamentalHeader;
