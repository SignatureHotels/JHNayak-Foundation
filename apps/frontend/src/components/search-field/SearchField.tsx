import { Box, TextField, IconButton, SxProps, Theme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlus, mdiArrowUp } from '@mdi/js';
import { useSearchFieldStyles } from './SearchField.styles';
import { themeColors } from '../../theme/palette';

interface SearchFieldProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  leftIconColor?: string;
  rightIconColor?: string;
  placeholderColor?: string;
}

const SearchField: React.FC<SearchFieldProps> = ({
  placeholder = 'Type here',
  value,
  onChange,
  leftIcon = mdiPlus,
  rightIcon = mdiArrowUp,
  onRightIconClick,
  disabled = false,
  fullWidth = true,
  sx,
  leftIconColor,
  rightIconColor,
  placeholderColor,
}) => {
  const styles = useSearchFieldStyles();
  const isRightIconDisabled = disabled || !value.trim();

  const getLeftIconColor = () => {
    return leftIconColor || themeColors.textSecondary;
  };

  const getRightIconColor = () => {
    if (rightIconColor) {
      return isRightIconDisabled ? themeColors.textSecondary : rightIconColor;
    }
    return isRightIconDisabled
      ? themeColors.textSecondary
      : themeColors.lightBlue;
  };

  const inputStyles = placeholderColor
    ? {
        ...styles.inputProps,
        '&::placeholder': {
          color: placeholderColor,
        },
      }
    : styles.inputProps;

  return (
    <Box sx={sx ? ([styles.root, sx] as SxProps<Theme>) : styles.root}>
      <IconButton size="small" sx={styles.leftIcon}>
        <Icon path={leftIcon} size={1} color={getLeftIconColor()} />
      </IconButton>
      <TextField
        fullWidth={fullWidth}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        sx={styles.inputField}
        slotProps={{
          input: {
            sx: inputStyles,
          },
        }}
      />
      <IconButton
        size="small"
        sx={styles.rightIcon}
        disabled={isRightIconDisabled}
        onClick={onRightIconClick}
      >
        <Icon path={rightIcon} size={1} color={getRightIconColor()} />
      </IconButton>
    </Box>
  );
};

export default SearchField;
