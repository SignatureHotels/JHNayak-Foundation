import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useSectionHeaderStyles = () => {
  const commonStyles = useCommonStyles();
  const accentBlue = 'rgba(79, 195, 247, 0.5)';

  return {
    container: {
      ...commonStyles.flexRowGap(2),
      justifyContent: 'space-between',
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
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

const SectionHeader = () => {
  const styles = useSectionHeaderStyles();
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
            path={ComponentIcons.ARROW_LEFT}
            size={1}
            color={themeColors.white}
          />
        </Box>
        <Typography variant="h5" color="whiteText" sx={styles.title}>
          {ComponentLabels.EARNINGS}
        </Typography>
      </Box>
      <Box sx={styles.rightSection}>
        <SearchField
          placeholder={ComponentLabels.SEARCH_STOCK}
          value={searchValue}
          onChange={setSearchValue}
          onRightIconClick={handleSearch}
          rightIcon={ComponentIcons.ARROW_RIGHT}
        />
      </Box>
    </Box>
  );
};

export default SectionHeader;
