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
} from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionTableData } from '../../mock-data/projection-table-data';
import { ProjectionYear, ProjectionTableCell } from '../../utils/types';

const useProjectionTableStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: theme.spacing(3),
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
        borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        borderRight: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        padding: theme.spacing(1.5, 2),
      },
      '& .MuiTableHead-root .MuiTableCell-root': {
        borderBottom: `2px solid ${ComponentColors.BORDER_DEFAULT}`,
        borderTop: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      },
      '& .MuiTableHead-root .MuiTableRow-root .MuiTableCell-root:first-of-type':
        {
          borderLeft: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root .MuiTableCell-root:first-of-type':
        {
          borderLeft: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        },
      '& .MuiTableHead-root .MuiTableRow-root .MuiTableCell-root:last-of-type':
        {
          borderRight: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root .MuiTableCell-root:last-of-type':
        {
          borderRight: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        },
      '& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root': {
        borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      },
    },
    headerCell: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 600,
      textAlign: 'center',
      whiteSpace: 'nowrap',
    },
    metricCell: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      whiteSpace: 'nowrap',
      textAlign: 'center',
    },
    metricText: {
      backgroundColor: themeColors.grey2,
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      borderRadius: theme.spacing(0.5),
      display: 'block',
      width: '90%',
      textAlign: 'center',
    },
    valueCell: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      textAlign: 'center',
      whiteSpace: 'nowrap',
    },
    emptyCell: {
      color: 'rgba(255, 255, 255, 0.3)',
    },
    enterValuesButton: {
      backgroundColor: themeColors.grey2,
      color: ComponentColors.TEXT_WHITE,
      borderRadius: theme.spacing(0.5),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      textTransform: 'none',
      fontSize: '12px',
      fontWeight: 400,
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
      if (typeof cell.value === 'number') {
        if (cell.value === 0) {
          return '$0.00';
        }
        // Format large numbers with commas
        return `$${cell.value.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }
      return `$${cell.value}`;
    case 'percentage':
      if (cell.value === null || cell.value === 'NAN') {
        return 'NAN%';
      }
      return `${cell.value}%`;
    case 'number':
      return cell.value.toString();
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
                  {ComponentLabels.YEAR}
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
                            console.log(`Edit ${row.metric} for ${year}`);
                          }}
                        >
                          {cell.value !== null && cell.value !== 0
                            ? formatCellValue(cell)
                            : ComponentLabels.ENTER_VALUES}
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
