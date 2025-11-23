import { useState } from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useEarningsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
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
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      position: 'relative' as const,
      ...commonStyles.paddingBottom(0.5),
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
      '&::after': {
        content: '""',
        position: 'absolute' as const,
        bottom: 0,
        left: 0,
        right: 0,
        height: '2px',
        backgroundColor: alpha(themeColors.lightBlue, 0.5),
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      maxWidth: '400px',
      justifyContent: 'flex-end', // Search field alignment - acceptable
    },
  };
};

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

