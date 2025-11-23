import { Box, Typography, Chip, TextField, IconButton, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_LABELS,
  COMPONENT_COLORS,
  COMPONENT_ICONS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface DedicatedSearchSectionProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchTags: string[];
  onRemoveTag: (tag: string) => void;
}

const useDedicatedSearchSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.button.fontWeight || 500,
      lineHeight: 1.5,
    },
    searchContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    searchInputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      padding: theme.spacing(0.5, 1),
      '&:hover': {
        borderColor: alpha(themeColors.white, 0.2),
      },
      '&:focus-within': {
        borderColor: alpha(themeColors.white, 0.2),
      },
    },
    searchIcon: {
      color: alpha(themeColors.white, 0.7),
      flexShrink: 0,
    },
    searchInput: {
      flex: 1,
      '& .MuiInputBase-input': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize || '14px',
        padding: theme.spacing(0.5, 0),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.7),
          opacity: 1,
        },
      },
      '& .MuiInput-underline:before': {
        display: 'none',
      },
      '& .MuiInput-underline:after': {
        display: 'none',
      },
      '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
        display: 'none',
      },
    },
    searchButton: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      width: theme.spacing(3.5), // 28px / 8 = 3.5
      height: theme.spacing(3.5),
      ...commonStyles.borderRadius(0.5),
      flexShrink: 0,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    tagsContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap',
    },
    searchTag: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontSize: theme.typography.body2.fontSize || '12px',
      height: theme.spacing(3.5),
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: themeColors.white,
        fontSize: theme.spacing(2),
        '&:hover': {
          color: themeColors.white,
          opacity: 0.7,
        },
      },
    },
  };
};

const DedicatedSearchSection = ({
  searchValue,
  onSearchChange,
  searchTags,
  onRemoveTag,
}: DedicatedSearchSectionProps) => {
  const styles = useDedicatedSearchSectionStyles();

  const handleSearchSubmit = () => {
    // Handle search submit if needed
    // TODO: Implement search submit functionality
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <Box sx={styles.categorySection}>
      <Typography sx={styles.categoryTitle}>
        {COMPONENT_LABELS.DEDICATED_SEARCH}
      </Typography>
      <Box sx={styles.searchContainer}>
        <Box sx={styles.searchInputContainer}>
          <Box sx={styles.searchIcon}>
            <Icon path={COMPONENT_ICONS.MAGNIFY} size={1} />
          </Box>
          <TextField
            placeholder={COMPONENT_LABELS.SEARCH}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyPress={handleKeyPress}
            variant="standard"
            fullWidth
            sx={styles.searchInput}
            InputProps={{
              disableUnderline: true,
            }}
          />
          <IconButton
            onClick={handleSearchSubmit}
            sx={styles.searchButton}
            size="small"
          >
            <Icon path={COMPONENT_ICONS.ARROW_RIGHT} size={0.9} />
          </IconButton>
        </Box>
        {searchTags.length > 0 && (
          <Box sx={styles.tagsContainer}>
            {searchTags.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                onDelete={() => onRemoveTag(tag)}
                deleteIcon={<Icon path={COMPONENT_ICONS.CLOSE} size={0.75} />}
                sx={styles.searchTag}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default DedicatedSearchSection;
