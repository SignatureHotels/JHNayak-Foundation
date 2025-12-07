import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { projectionTableData } from '../../mock-data/projection-table-data';
import { ProjectionYear, ProjectionTableCell } from '../../utils/types';
import {
  formatCurrency,
  formatPercentage,
  formatNumber,
} from '../../../../utils';
import { useProjectionTableStyles } from './ProjectionTable.styles';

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
                <Typography variant="body2" sx={styles.metricText}>
                  {COMPONENT_LABELS.YEAR}
                </Typography>
              </TableCell>
              {years.map((year) => (
                <TableCell key={year} sx={styles.headerCell}>
                  <Typography variant="body2">{year}</Typography>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {projectionTableData.rows.map((row) => (
              <TableRow key={row.metric}>
                <TableCell sx={styles.metricCell}>
                  <Typography variant="body2" sx={styles.metricText}>{row.label}</Typography>
                </TableCell>
                {years.map((year) => {
                  const cell = row.values[year];
                  const isEmpty = cell.value === null && cell.type === 'empty';
                  const isEditable =
                    cell.isEditable && cell.type === 'editable';

                  return (
                    <TableCell key={year} sx={styles.valueCell}>
                      {isEmpty ? (
                        <Typography variant="body2" sx={styles.emptyCell}>—</Typography>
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
                        <Typography variant="body2">{formatCellValue(cell)}</Typography>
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
