import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SectionHeader } from '../../../components/section-header';
import { SearchField } from '../../../components/search-field';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../utils/constants';
import { themeColors } from '../../../theme/palette';
import { useCommonStyles } from '../../../assets/styles/commonStyles';

const useHeaderStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      display: 'flex',
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      fontWeight: 'bold',
    },
    rightSection: {
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      flex: 1,
      maxWidth: '400px',
      justifyContent: 'flex-end',
    },
  };
};

const Header = () => {
  const styles = useHeaderStyles();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const handleBack = () => {
    navigate(-1);
  };

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon path={ComponentIcons.ARROW_LEFT} size={1} color={themeColors.white} />
      </Box>
      <Typography variant="h5" color="whiteText" sx={styles.title}>
        {ComponentLabels.RESEARCH_COPILOT}
      </Typography>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <SearchField
        placeholder={ComponentLabels.SEARCH_STOCK}
        value={searchValue}
        onChange={setSearchValue}
        onRightIconClick={handleSearch}
        leftIcon={ComponentIcons.MAGNIFY}
        rightIcon={ComponentIcons.ARROW_RIGHT}
        leftIconColor={themeColors.white}
        rightIconColor={ComponentColors.ICON_PRIMARY}
      />
    </Box>
  );

  return (
    <SectionHeader
      leftComponent={leftComponent}
      rightComponent={rightComponent}
    />
  );
};

export default Header;

