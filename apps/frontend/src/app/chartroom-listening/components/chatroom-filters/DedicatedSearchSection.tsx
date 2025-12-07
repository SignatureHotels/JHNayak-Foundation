import { Box, Typography, Chip, TextField, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_LABELS, COMPONENT_ICONS } from '../../utils/constants';
import { useDedicatedSearchSectionStyles } from './ChatRoomFilters.styles';

interface DedicatedSearchSectionProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchTags: string[];
  onRemoveTag: (tag: string) => void;
}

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <Box sx={styles.categorySection}>
      <Typography variant="body2" sx={styles.categoryTitle}>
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onSearchChange(e.target.value)
            }
            onKeyDown={handleKeyDown}
            variant="standard"
            fullWidth
            sx={styles.searchInput}
            slotProps={{
              input: {
                disableUnderline: true,
              },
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
