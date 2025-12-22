import React from 'react';
import { TextField, IconButton, SxProps, Theme, Box } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowRight, mdiMagnify } from '@mdi/js';
import { useSearchFieldStyles } from './SearchField.styles';
import { themeColors } from '../../theme/palette';
import CardLayout from '../card-layout/CardLayout';

interface SearchFieldProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  leftIconColor?: string;
  rightIconColor?: string;
  placeholderColor?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

const SearchField: React.FC<SearchFieldProps> = ({
  placeholder = 'Type here',
  value,
  onChange,
  leftIcon = mdiMagnify,
  rightIcon = mdiArrowRight,
  onRightIconClick,
  onKeyDown,
  disabled = false,
  fullWidth = true,
  sx,
  leftIconColor,
  rightIconColor,
  placeholderColor,
  onFocus,
  onBlur,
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
    <CardLayout
      variant="grey"
      sx={sx ? ([styles.root, sx] as SxProps<Theme>) : styles.root}
    >
      <Box sx={styles.contentContainer}>
        <IconButton size="small" sx={styles.leftIcon}>
          <Icon path={leftIcon} size={1} color={getLeftIconColor()} />
        </IconButton>
        <TextField
          fullWidth={fullWidth}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
          onFocus={onFocus}
          onBlur={onBlur}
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
    </CardLayout>
  );
};

export default SearchField;
