import {
  Dialog,
  DialogContent,
  Box,
  IconButton,
  useTheme,
  alpha,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ReactNode } from 'react';

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const useChartModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      padding: 0,
      overflow: 'hidden',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      maxWidth: '85vw',
      maxHeight: '85vh',
      width: '85vw',
      height: '85vh',
      margin: theme.spacing(7.5),
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      padding: 0,
      width: '100%',
      height: '100%',
      position: 'relative',

      overflow: 'hidden', // Prevent DialogContent from showing scrollbars
    },
    header: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    yearSelect: {
      minWidth: theme.spacing(12),
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.3),
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.5),
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: themeColors.lightBlue,
      },
      '& .MuiSelect-select': {
        color: themeColors.white,
        padding: theme.spacing(1, 2),
        fontSize: theme.typography.body2.fontSize || '14px',
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize || '20px',
      fontWeight: theme.typography.h4.fontWeight || 600,
      lineHeight: 1.25,
    },
    closeButton: {
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(3),
      overflow: 'hidden',
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignStart,
      justifyContent: 'stretch',
      '& > *': {
        width: '100%',
        height: '100%',
        flex: 1,
        minHeight: 0,
      },
      // Make scrollbar transparent (if needed)
      '&::-webkit-scrollbar': {
        width: theme.spacing(1),
        height: theme.spacing(1),
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        ...commonStyles.borderRadius(0.5),
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
  };
};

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
