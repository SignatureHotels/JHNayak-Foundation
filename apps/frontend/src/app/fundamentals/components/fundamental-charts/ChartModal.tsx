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
  ratioMetrics?: string[];
  selectedRatioMetric?: string;
  onRatioMetricChange?: (metric: string) => void;
  freeCashFlowMetrics?: Array<{ label: string; value: string }>;
  selectedFreeCashFlowMetric?: string;
  onFreeCashFlowMetricChange?: (metric: string) => void;
  priceToEarningMetrics?: Array<{ label: string; value: string }>;
  selectedPriceToEarningMetric?: string;
  onPriceToEarningMetricChange?: (metric: string) => void;
  hideYearFilter?: boolean;
}

const ChartModal = ({
  open,
  onClose,
  title,
  children,
  selectedYear,
  onYearChange,
  ratioMetrics,
  selectedRatioMetric,
  onRatioMetricChange,
  freeCashFlowMetrics,
  selectedFreeCashFlowMetric,
  onFreeCashFlowMetricChange,
  priceToEarningMetrics,
  selectedPriceToEarningMetric,
  onPriceToEarningMetricChange,
  hideYearFilter = false,
}: ChartModalProps) => {
  const styles = useChartModalStyles();
  const years = [1, 2, 3, 4, 5];

  const hasRatioFilter =
    ratioMetrics && ratioMetrics.length > 0 && onRatioMetricChange;
  const hasFcfFilter =
    freeCashFlowMetrics &&
    freeCashFlowMetrics.length > 0 &&
    onFreeCashFlowMetricChange;
  const hasPeFilter =
    priceToEarningMetrics &&
    priceToEarningMetrics.length > 0 &&
    onPriceToEarningMetricChange;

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
        <Box
          sx={styles.header(
            !!hasRatioFilter || !!hasFcfFilter || !!hasPeFilter
          )}
        >
          {hasRatioFilter ? (
            <Box sx={styles.ratioFilterContainer}>
              {(ratioMetrics || []).map((metric) => {
                const active = metric === selectedRatioMetric;
                return (
                  <Box
                    key={metric}
                    onClick={() =>
                      onRatioMetricChange && onRatioMetricChange(metric)
                    }
                    sx={styles.ratioFilterButton(active)}
                  >
                    {metric}
                  </Box>
                );
              })}
            </Box>
          ) : hasFcfFilter ? (
            <Box sx={styles.ratioFilterContainer}>
              {(freeCashFlowMetrics || []).map((metric) => {
                const active = metric.value === selectedFreeCashFlowMetric;
                return (
                  <Box
                    key={metric.value}
                    onClick={() =>
                      onFreeCashFlowMetricChange &&
                      onFreeCashFlowMetricChange(metric.value)
                    }
                    sx={styles.ratioFilterButton(active)}
                  >
                    {metric.label}
                  </Box>
                );
              })}
            </Box>
          ) : hasPeFilter ? (
            <Box sx={styles.ratioFilterContainer}>
              {(priceToEarningMetrics || []).map((metric) => {
                const active = metric.value === selectedPriceToEarningMetric;
                return (
                  <Box
                    key={metric.value}
                    onClick={() =>
                      onPriceToEarningMetricChange &&
                      onPriceToEarningMetricChange(metric.value)
                    }
                    sx={styles.ratioFilterButton(active)}
                  >
                    {metric.label}
                  </Box>
                );
              })}
            </Box>
          ) : !hideYearFilter ? (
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
          ) : null}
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
    </Dialog >
  );
};

export default ChartModal;
