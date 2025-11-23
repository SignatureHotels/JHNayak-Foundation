import { useState } from 'react';
import { Box, Typography } from '@mui/material';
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
import { useHeaderStyles } from './AnalyticsHeader.styles';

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

