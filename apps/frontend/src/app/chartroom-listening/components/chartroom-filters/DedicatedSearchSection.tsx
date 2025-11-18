import { Box, Typography, Chip, TextField, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import {
  ComponentLabels,
  ComponentColors,
  ComponentIcons,
} from '../../utils/constants';

interface DedicatedSearchSectionProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchTags: string[];
  onRemoveTag: (tag: string) => void;
}

const useDedicatedSearchSectionStyles = () => {
  const theme = useTheme();

  return {
    categorySection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    categoryTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    searchContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    searchInputContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: ComponentColors.BG_GREY2,
      borderRadius: theme.spacing(1),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      padding: theme.spacing(0.5, 1),
      gap: theme.spacing(1),
      '&:hover': {
        borderColor: ComponentColors.BORDER_HOVER,
      },
      '&:focus-within': {
        borderColor: ComponentColors.BORDER_HOVER,
      },
    },
    searchIcon: {
      color: ComponentColors.TEXT_WHITE_70,
      flexShrink: 0,
    },
    searchInput: {
      flex: 1,
      '& .MuiInputBase-input': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '14px',
        padding: theme.spacing(0.5, 0),
        '&::placeholder': {
          color: ComponentColors.TEXT_WHITE_70,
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
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      width: '28px',
      height: '28px',
      borderRadius: theme.spacing(0.5),
      flexShrink: 0,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    tagsContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    searchTag: {
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      fontSize: '12px',
      height: '28px',
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '16px',
        '&:hover': {
          color: ComponentColors.TEXT_WHITE,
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
    console.log('Search submitted:', searchValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <Box sx={styles.categorySection}>
      <Typography sx={styles.categoryTitle}>
        {ComponentLabels.DEDICATED_SEARCH}
      </Typography>
      <Box sx={styles.searchContainer}>
        <Box sx={styles.searchInputContainer}>
          <Box sx={styles.searchIcon}>
            <Icon path={ComponentIcons.MAGNIFY} size={1} />
          </Box>
          <TextField
            placeholder={ComponentLabels.SEARCH}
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
            <Icon path={ComponentIcons.ARROW_RIGHT} size={0.9} />
          </IconButton>
        </Box>
        {searchTags.length > 0 && (
          <Box sx={styles.tagsContainer}>
            {searchTags.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                onDelete={() => onRemoveTag(tag)}
                deleteIcon={<Icon path={ComponentIcons.CLOSE} size={0.75} />}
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
