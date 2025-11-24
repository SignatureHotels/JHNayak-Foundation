import { Box, TextField, Typography } from '@mui/material';
import { useFormFieldStyles } from './NewPortfolioModal.styles';

interface FormFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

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
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          onChange(e.target.value)
        }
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
