import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useEarningsHeaderStyles } from './EarningsHeader.styles';

const EarningsHeader = () => {
  const styles = useEarningsHeaderStyles();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const handleBack = () => {
    navigate(-1);
  };

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.leftSection} onClick={handleBack}>
        <Box sx={styles.backIcon}>
          <Icon
            path={COMPONENT_ICONS.ARROW_LEFT}
            size={1}
            color={themeColors.white}
          />
        </Box>
        <Typography variant="h5" sx={styles.title}>
          {COMPONENT_LABELS.EARNINGS}
        </Typography>
      </Box>
      <Box sx={styles.rightSection}>
        <SearchField
          placeholder={COMPONENT_LABELS.SEARCH_STOCK}
          value={searchValue}
          onChange={setSearchValue}
          onRightIconClick={handleSearch}
          rightIcon={COMPONENT_ICONS.ARROW_RIGHT}
        />
      </Box>
    </Box>
  );
};

export default EarningsHeader;
