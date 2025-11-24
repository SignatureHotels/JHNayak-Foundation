import {
  Dialog,
  DialogContent,
  Box,
  IconButton,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ReactNode } from 'react';
import { useChartModalStyles } from './ChartModal.styles';

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const ChartModal = ({
  open,
  onClose,
  title,
  children,
  selectedYear,
  onYearChange,
}: ChartModalProps) => {
  const styles = useChartModalStyles();
  const years = [1, 2, 3, 4, 5];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <DialogContent sx={styles.content}>
        <Box sx={styles.header}>
          <FormControl size="small">
            <Select
              value={selectedYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              sx={styles.yearSelect}
            >
              {years.map((year) => (
                <MenuItem key={year} value={year}>
                  {year} Year{year > 1 ? 's' : ''}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton onClick={onClose} sx={styles.closeButton} size="small">
            <Icon
              path={COMPONENT_ICONS.CLOSE}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        </Box>
        <Box sx={styles.chartContainer}>{children}</Box>
      </DialogContent>
    </Dialog>
  );
};

export default ChartModal;
