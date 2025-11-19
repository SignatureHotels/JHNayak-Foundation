import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SharedSectionHeader from '../../../../components/section-header/SectionHeader';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const accentBlue = ComponentColors.ACCENT_BLUE;

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.grey2,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      marginBottom: theme.spacing(0.5),
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      flexShrink: 0,
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.25,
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
    navigate('/portfolio');
  };

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon
          path={ComponentIcons.ARROW_LEFT}
          size={1}
          color={themeColors.white}
        />
      </Box>
      <Typography variant="h5" sx={styles.title}>
        {ComponentLabels.INSIGHTS}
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
        rightIconColor={themeColors.lightBlue}
      />
    </Box>
  );

  return (
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SharedSectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default SectionHeader;
