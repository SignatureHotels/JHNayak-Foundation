import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  useTheme,
  alpha,
} from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionTableData } from '../../mock-data/projection-table-data';
import { ProjectionYear, ProjectionTableCell } from '../../utils/types';
import {
  formatCurrency,
  formatPercentage,
  formatNumber,
} from '../../../../utils';

const useProjectionTableStyles = () => {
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
      fontSize: theme.typography.body2.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.h6.fontWeight || 600,
      textAlign: 'center',
      whiteSpace: 'nowrap',
    },
    metricCell: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.body2.fontWeight || 400,
      whiteSpace: 'nowrap',
      textAlign: 'center',
    },
    metricText: {
      backgroundColor: themeColors.grey2,
      ...commonStyles.paddingY(0.5),
      ...commonStyles.paddingX(1),
      ...commonStyles.borderRadius(0.5),
      display: 'block',
      width: '90%',
      textAlign: 'center',
    },
    valueCell: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textAlign: 'center',
      whiteSpace: 'nowrap',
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
      textTransform: 'none',
      fontSize: theme.typography.caption.fontSize || '12px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.caption.fontWeight || 400,
      minWidth: 'auto',
      border: 'none',
      '&:hover': {
        backgroundColor: themeColors.grey3,
      },
    },
  };
};

const formatCellValue = (cell: ProjectionTableCell): string => {
  if (cell.value === null) {
    return '';
  }

  switch (cell.type) {
    case 'currency':
      return formatCurrency(
        typeof cell.value === 'string' ? parseFloat(cell.value) : cell.value,
        2
      );
    case 'percentage':
      if (cell.value === null || cell.value === 'NAN') {
        return 'NAN%';
      }
      return formatPercentage(
        typeof cell.value === 'string' ? parseFloat(cell.value) : cell.value,
        2
      );
    case 'number':
      return formatNumber(
        typeof cell.value === 'string' ? parseFloat(cell.value) : cell.value
      );
    default:
      return cell.value.toString();
  }
};

const ProjectionTable = () => {
  const styles = useProjectionTableStyles();
  const years: ProjectionYear[] = ['2029', '2030', '2031', '2032', '2033'];

  return (
    <CardLayout variant="black" sx={styles.container}>
      <TableContainer sx={styles.tableContainer}>
        <Table sx={styles.table}>
          <TableHead>
            <TableRow>
              <TableCell sx={styles.headerCell}>
                <Typography sx={styles.metricText}>
                  {COMPONENT_LABELS.YEAR}
                </Typography>
              </TableCell>
              {years.map((year) => (
                <TableCell key={year} sx={styles.headerCell}>
                  {year}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {projectionTableData.rows.map((row) => (
              <TableRow key={row.metric}>
                <TableCell sx={styles.metricCell}>
                  <Typography sx={styles.metricText}>{row.label}</Typography>
                </TableCell>
                {years.map((year) => {
                  const cell = row.values[year];
                  const isEmpty = cell.value === null && cell.type === 'empty';
                  const isEditable =
                    cell.isEditable && cell.type === 'editable';

                  return (
                    <TableCell key={year} sx={styles.valueCell}>
                      {isEmpty ? (
                        <Typography sx={styles.emptyCell}>—</Typography>
                      ) : isEditable ? (
                        <Button
                          sx={styles.enterValuesButton}
                          onClick={() => {
                            // Handle edit action
                            // TODO: Implement edit functionality
                          }}
                        >
                          {cell.value !== null && cell.value !== 0
                            ? formatCellValue(cell)
                            : COMPONENT_LABELS.ENTER_VALUES}
                        </Button>
                      ) : (
                        <Typography>{formatCellValue(cell)}</Typography>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </CardLayout>
  );
};

export default ProjectionTable;
