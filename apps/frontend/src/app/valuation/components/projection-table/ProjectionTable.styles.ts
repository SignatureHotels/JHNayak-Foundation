import { alpha, useTheme } from '@mui/material';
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
      minHeight: '600px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center', // Centers content vertically (good for loading, ok for table if it fills?)
      // Table doesn't need vertical centering usually. It starts from top.
      // So justifyContent 'center' might be bad for table data.
      // Better to use a specific loading style.
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flex: 1,
      width: '100%',
      height: '100%',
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      textAlign: 'center' as const,
      whiteSpace: 'nowrap' as const,
    },
    metricCell: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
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
      margin: '0 auto',
      textAlign: 'center' as const,
    },
    valueCell: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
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
      // fontSize, fontFamily, and fontWeight handled by Typography (for button text)
      minWidth: 'auto',
      border: 'none',
      '&:hover': {
        backgroundColor: themeColors.grey3,
      },
    },
    editableValue: {
      border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingY(0.5),
      ...commonStyles.paddingX(1),
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'inline-block',
      minWidth: '60px',
      textAlign: 'center',
      '&:hover': {
        borderColor: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    editedValue: {
      border: `1px solid ${themeColors.lightBlue}`,
      backgroundColor: alpha(themeColors.lightBlue, 0.2),
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingY(0.5),
      ...commonStyles.paddingX(1),
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'inline-block',
      minWidth: '60px',
      textAlign: 'center',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.3),
      },
    },
    textField: {
      '& .MuiInputBase-root': {
        color: 'white',
        fontSize: '0.875rem',
        height: '30px',
        padding: 0,
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: 'rgba(255, 255, 255, 0.23)',
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: 'white',
      },
      '& .MuiOutlinedInput-input': {
        padding: '4px 8px',
        textAlign: 'center',
      }
    },
    submitButtonWrapper: {
      display: 'flex',
      justifyContent: 'center',
      width: '100%',
      marginTop: theme.spacing(2),
    },
    submitButton: {
      backgroundColor: themeColors.lightBlue,
      color: themeColors.black,
      fontWeight: 'bold',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.8),
      },
    },
  };
};
