import { Box, Typography, Chip, TextField, IconButton, Autocomplete } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_LABELS, COMPONENT_ICONS } from '../../utils/constants';
import { useDedicatedSearchSectionStyles } from './ChatRoomFilters.styles';

interface DedicatedSearchSectionProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchTags: string[];
  onRemoveTag: (tag: string) => void;
  onSearchSubmit: () => void;
  options?: { id: string; label: string; type: string }[];
  onOptionSelect?: (option: { id: string; label: string; type: string }) => void;
}

const DedicatedSearchSection = ({
  searchValue,
  onSearchChange,
  searchTags,
  onRemoveTag,
  onSearchSubmit,
  options = [],
  onOptionSelect,
}: DedicatedSearchSectionProps) => {
  const styles = useDedicatedSearchSectionStyles();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      // Prevent default to avoid form submission if wrapped
      e.preventDefault();
      onSearchSubmit();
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
          <Autocomplete
            freeSolo
            options={options}
            getOptionLabel={(option) =>
              typeof option === 'string' ? option : option.label
            }
            value={searchValue}
            inputValue={searchValue}
            onInputChange={(_, newInputValue) => {
              onSearchChange(newInputValue);
            }}
            onChange={(_, newValue) => {
              if (typeof newValue === 'object' && newValue !== null) {
                if (onOptionSelect) onOptionSelect(newValue);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={COMPONENT_LABELS.SEARCH}
                onKeyDown={handleKeyDown}
                variant="standard"
                fullWidth
                sx={styles.searchInput}
                slotProps={{
                  input: {
                    ...params.InputProps,
                    disableUnderline: true,
                  },
                }}
              />
            )}
            ListboxProps={{
              sx: styles.autocompleteListbox,
            }}
            sx={{ width: '100%', '& .MuiAutocomplete-inputRoot': { padding: 0 } }}
          />
          <IconButton
            onClick={onSearchSubmit}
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
