import { Box, useTheme } from '@mui/material';
import { ICellRendererParams } from 'ag-grid-community';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { alpha } from '@mui/material';
import { StockData } from '../../utils/types';

const useCheckboxCellRendererStyles = (isSelected: boolean) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      width: '100%',
    },
    checkboxBox: {
      width: theme.spacing(2.5),
      height: theme.spacing(2.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(0.5),
      backgroundColor: isSelected ? themeColors.green : 'transparent',
      borderColor: isSelected
        ? themeColors.green
        : alpha(themeColors.white, 0.1),
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      '&:hover': {
        borderColor: alpha(themeColors.white, 0.2),
      },
    },
    checkmark: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      borderLeft: `2px solid ${themeColors.white}`,
      borderBottom: `2px solid ${themeColors.white}`,
      transform: 'rotate(-45deg)',
      opacity: isSelected ? 1 : 0,
    },
  };
};

const CheckboxCellRenderer = ({
  node,
  api,
}: ICellRendererParams<StockData>) => {
  const isSelected = node.isSelected() || false;
  const styles = useCheckboxCellRendererStyles(isSelected);

  const handleClick = () => {
    node.setSelected(!isSelected);
    if (api) {
      api.refreshCells({ rowNodes: [node] });
    }
  };

  return (
    <Box sx={styles.root} onClick={handleClick}>
      <Box sx={styles.checkboxBox}>
        <Box sx={styles.checkmark} />
      </Box>
    </Box>
  );
};

export default CheckboxCellRenderer;
