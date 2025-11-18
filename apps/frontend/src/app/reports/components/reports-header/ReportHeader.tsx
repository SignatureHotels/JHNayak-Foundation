import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import UserRevenue from '../../../../components/user-revenue/UserRevenue';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';

import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useReportHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.grey2,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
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
      color: ComponentColors.TEXT_WHITE,
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    rightSection: {
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      gap: theme.spacing(2),
      marginLeft: 'auto',
    },
    searchFieldWrapper: {
      minWidth: '280px',
      maxWidth: '350px',
    },
  };
};

const ReportHeader = () => {
  const styles = useReportHeaderStyles();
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
          color={ComponentColors.TEXT_WHITE}
        />
      </Box>
      <Typography variant="h5" sx={styles.title}>
        {ComponentLabels.REPORTS}
      </Typography>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <UserRevenue />
      <Box sx={styles.searchFieldWrapper}>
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

export default ReportHeader;
