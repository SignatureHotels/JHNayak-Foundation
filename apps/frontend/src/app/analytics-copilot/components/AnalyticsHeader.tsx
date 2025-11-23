import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SectionHeader } from '../../../components/section-header';
import { SearchField } from '../../../components/search-field';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../utils/constants';
import { themeColors } from '../../../theme/palette';
import { useCommonStyles } from '../../../assets/styles/commonStyles';

const useHeaderStyles = () => {
  const theme = useTheme();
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
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      maxWidth: theme.spacing(50),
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
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon path={COMPONENT_ICONS.ARROW_LEFT} size={1} color={themeColors.white} />
      </Box>
      <Typography sx={styles.title}>
        {COMPONENT_LABELS.RESEARCH_COPILOT}
      </Typography>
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
        rightIconColor={COMPONENT_COLORS.ICON_PRIMARY}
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

