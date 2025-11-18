import React, { useState } from 'react';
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

const useSectionHeaderStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.grey2,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      marginBottom: theme.spacing(0.2),
      marginTop: theme.spacing(0.1),
    },
    leftSection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      cursor: 'pointer',
      flexShrink: 0,
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      display: 'flex',
      alignItems: 'center',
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
      alignItems: 'center',
      minWidth: '300px',
      maxWidth: '400px',
      flexShrink: 0,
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon path={ComponentIcons.ARROW_LEFT} size={1} />
      </Box>
      <Typography variant="h5" sx={styles.title}>
        {ComponentLabels.CHATROOM_LISTENING}
      </Typography>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <SearchField
        placeholder={ComponentLabels.SEARCH_STOCK}
        value={searchValue}
        onChange={setSearchValue}
        onKeyDown={handleKeyDown}
        onRightIconClick={handleSearch}
        rightIcon={ComponentIcons.ARROW_RIGHT}
        rightIconColor={ComponentColors.TEXT_WHITE}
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
