import { Box, TextField, Typography, useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface FormFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

const useFormFieldStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    fieldWrapper: {
      ...commonStyles.flexColumnGap(1),
    },
    label: {
      color: themeColors.white,
    },
    textField: {
      '& .MuiInputLabel-root': {
        display: 'none',
      },
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        borderRadius: theme.spacing(1),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
    },
    input: {
      color: themeColors.white,
      '&::placeholder': {
        color: alpha(themeColors.white, 0.5),
        opacity: 1,
      },
    },
  };
};

const FormField = ({ label, placeholder, value, onChange }: FormFieldProps) => {
  const styles = useFormFieldStyles();

  return (
    <Box sx={styles.fieldWrapper}>
      <Typography component="label" variant="body2" sx={styles.label}>
        {label}
      </Typography>
      <TextField
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        fullWidth
        sx={styles.textField}
        slotProps={{
          input: {
            sx: styles.input,
          },
        }}
      />
    </Box>
  );
};

export default FormField;

