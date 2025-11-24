import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useProjectionTableStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const borderColor = alpha(themeColors.white, 0.1);

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${borderColor}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
    },
    tableContainer: {
      width: '100%',
      overflowX: 'auto',
    },
    table: {
      backgroundColor: 'transparent',
      borderCollapse: 'separate',
      borderSpacing: 0,
      width: '100%',
      '& .MuiTableCell-root': {
        borderBottom: `1px solid ${borderColor}`,
        borderRight: `1px solid ${borderColor}`,
        ...commonStyles.paddingY(1.5),
        ...commonStyles.paddingX(2),
      },
      '& .MuiTableHead-root .MuiTableCell-root': {
        borderBottom: `2px solid ${borderColor}`,
        borderTop: `1px solid ${borderColor}`,
      },
      '& .MuiTableHead-root .MuiTableRow-root .MuiTableCell-root:first-of-type':
        {
          borderLeft: `1px solid ${borderColor}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root .MuiTableCell-root:first-of-type':
        {
          borderLeft: `1px solid ${borderColor}`,
        },
      '& .MuiTableHead-root .MuiTableRow-root .MuiTableCell-root:last-of-type':
        {
          borderRight: `1px solid ${borderColor}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root .MuiTableCell-root:last-of-type':
        {
          borderRight: `1px solid ${borderColor}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root': {
        borderBottom: `1px solid ${borderColor}`,
      },
    },
    headerCell: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      textAlign: 'center' as const,
      whiteSpace: 'nowrap' as const,
    },
    metricCell: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    metricText: {
      backgroundColor: themeColors.grey2,
      ...commonStyles.paddingY(0.5),
      ...commonStyles.paddingX(1),
      ...commonStyles.borderRadius(0.5),
      display: 'block',
      width: '90%',
      textAlign: 'center' as const,
    },
    valueCell: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      textAlign: 'center' as const,
      whiteSpace: 'nowrap' as const,
    },
    emptyCell: {
      color: alpha(themeColors.white, 0.3),
    },
    enterValuesButton: {
      backgroundColor: themeColors.grey2,
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingY(0.5),
      ...commonStyles.paddingX(1.5),
      textTransform: 'none' as const,
      fontSize: (theme.typography.caption.fontSize || '12px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.caption.fontWeight || 400) as number,
      minWidth: 'auto',
      border: 'none',
      '&:hover': {
        backgroundColor: themeColors.grey3,
      },
    },
  };
};

