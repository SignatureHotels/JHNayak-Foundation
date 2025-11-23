import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SharedSectionHeader from '../../../../components/section-header/SectionHeader';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { stockIndicesData } from '../../mock-data/stock-indices';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.grey2,
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(3),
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
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      '& svg': {
        color: COMPONENT_COLORS.TEXT_WHITE,
      },
    },
    title: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      lineHeight: 1.25,
    },
    centerSection: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'flex-end',
      minWidth: 0,
      ...commonStyles.mr(2),
    },
    indexItem: {
      ...commonStyles.flexColumnGap(0.25),
      ...commonStyles.flexAlignStart,
    },
    indexName: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      lineHeight: 1.5,
    },
    indexChange: {
      color: COMPONENT_COLORS.PRICE_RED,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      lineHeight: 1.5,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      marginLeft: 'auto',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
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
    // TODO: Implement search functionality
  };

  const leftComponent = (
    <Box sx={styles.leftSection} onClick={handleBack}>
      <Box sx={styles.backIcon}>
        <Icon
          path={COMPONENT_ICONS.ARROW_LEFT}
          size={1}
          color={COMPONENT_COLORS.TEXT_WHITE}
        />
      </Box>
      <Typography sx={styles.title}>
        {COMPONENT_LABELS.TRANSCRIPT}
      </Typography>
    </Box>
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
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SharedSectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default SectionHeader;
