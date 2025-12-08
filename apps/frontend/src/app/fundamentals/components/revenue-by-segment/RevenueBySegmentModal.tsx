import {
  Dialog,
  DialogContent,
  Box,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Typography,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ReactNode } from 'react';
import { useRevenueBySegmentModalStyles } from './RevenueBySegmentModal.styles';

interface RevenueBySegmentModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const RevenueBySegmentModal = ({
  open,
  onClose,
  title,
  children,
  selectedYear,
  onYearChange,
}: RevenueBySegmentModalProps) => {
  const styles = useRevenueBySegmentModalStyles();
  const years = [1, 2, 3, 4, 5];

  // Segment colors matching BaseRevenueBySegmentChart
  const automotiveColor = alpha(themeColors.white, 0.5); // Light grey
  const dataCenterColor = themeColors.green; // Bright green
  const gamingColor = themeColors.lightBlue; // Light blue
  const professionalVisualizationColor = '#FFB900'; // Yellow

  // Growth percentages (1Y, 2Y, 5Y)
  const growthRates = {
    oneYear: 62.45,
    twoYear: 77.46,
    fiveYear: 65.83,
  };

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
        <Box sx={styles.legendContainer}>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendDot(automotiveColor)} />
            <Typography variant="body2" sx={styles.legendText}>
              Automotive
            </Typography>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendDot(dataCenterColor)} />
            <Typography variant="body2" sx={styles.legendText}>
              Data Center
            </Typography>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendDot(gamingColor)} />
            <Typography variant="body2" sx={styles.legendText}>
              Gaming
            </Typography>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendDot(professionalVisualizationColor)} />
            <Typography variant="body2" sx={styles.legendText}>
              Professional Visualization
            </Typography>
          </Box>
        </Box>
        <Box sx={styles.growthContainer}>
          <Box sx={styles.growthButton}>
            <Typography variant="body2" sx={styles.growthText}>
              1Y: {growthRates.oneYear}%
            </Typography>
          </Box>
          <Box sx={styles.growthButton}>
            <Typography variant="body2" sx={styles.growthText}>
              2Y: {growthRates.twoYear}%
            </Typography>
          </Box>
          <Box sx={styles.growthButton}>
            <Typography variant="body2" sx={styles.growthText}>
              5Y: {growthRates.fiveYear}%
            </Typography>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default RevenueBySegmentModal;
