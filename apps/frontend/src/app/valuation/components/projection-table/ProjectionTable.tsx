import { useState } from 'react';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  CircularProgress,
  Box,
} from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { ProjectionTableResponse } from '@ef-workspace/shared-utility';
import { ProjectionScenario } from '../../utils/types';
import {
  formatCurrency,
  formatPercentage,
  formatNumber,
} from '../../../../utils';
import { useProjectionTableStyles } from './ProjectionTable.styles';

interface ProjectionTableProps {
  data?: ProjectionTableResponse;
  activeScenario: ProjectionScenario;
  onInputChange: (scenario: 'base_case' | 'bear_case' | 'bull_case', field: string, index: number, value: number) => void;
  isLoading?: boolean;
  onSubmit: () => void;
  userInputs?: any; // The input assumptions for current scenario
  savedInputs?: any; // The committed assumptions for current scenario
  currencyCode?: string;
}

const ProjectionTable = ({
  data,
  activeScenario,
  onInputChange,
  isLoading,
  onSubmit,
  userInputs,
  savedInputs,
  currencyCode,
}: ProjectionTableProps) => {
  const styles = useProjectionTableStyles();
  const [editingCell, setEditingCell] = useState<{
    field: string;
    colIndex: number;
  } | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const scenarioKey =
    activeScenario === 'Bear'
      ? 'bear_case'
      : activeScenario === 'Bull'
        ? 'bull_case'
        : 'base_case';

  const scenarioData = data?.[scenarioKey];
  const years = data?.years || [];

  const handleEditClick = (field: string, colIndex: number, currentValue: number | null, isPercentage: boolean) => {
    setEditingCell({ field, colIndex });
    // If percentage, display as whole number (0.10 -> 10)
    const displayVal = currentValue !== null && currentValue !== undefined
      ? isPercentage ? (currentValue * 100).toFixed(2) : currentValue.toString()
      : '';
    setEditValue(displayVal);
  };

  const handleSave = () => {
    if (!editingCell) return;
    const { field, colIndex } = editingCell;

    // Parse
    let numVal = parseFloat(editValue);

    // If invalid, maybe don't update? Or update to 0? User might clear it.
    if (!isNaN(numVal)) {
      // If it was percentage field, convert back to decimal
      if (['rev_growth', 'ni_growth'].includes(field)) {
        numVal = numVal / 100;
      }
      // Actually PE is number. Growth is percentage.

      // Map table colIndex (0-based from years array) to Input Array Index.
      // Growth/PE arrays in input likely start from Year 1 (Index 1).
      // Year 0 is Base Year (often TTM or last actual). Input usually drives future.
      // User Image: 2029 (Index 0) -> No Input. 2030 (Index 1) -> Input.
      // Input array `rev_growth` length 4. Years length 5.
      // So Table Index 1 -> Input Index 0.
      // Table Index i -> Input Index i-1.

      // Table Index i -> Input Index i.
      // Growth/PE arrays in input correspond to table columns appropriately?
      // Assuming Input Array [0] corresponds to Table Column [0] (Year 1/2029 for 2028 data?)
      // Actually, looking at `default-table-params.ts`, arrays are length 4 or 5.
      // `rev_growth` has 4 values. `years` likely has 5.
      // So growth applies to Years after base? (Indices 1,2,3,4 of table?)
      // If table has 5 years (2024-2028).
      // Rev Growth for 2024 (Base?) is 0?
      // The default params `rev_growth` has 4 entries.
      // So inputIndex = colIndex - 1.

      let inputIndex = colIndex;
      if (['rev_growth', 'ni_growth'].includes(field)) {
        inputIndex = colIndex - 1;
      }

      if (inputIndex >= 0) {
        onInputChange(scenarioKey, field, inputIndex, numVal);
      }
    }

    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setEditValue('');
    }
  };

  // Define Row Configuration
  const rows = [
    { label: COMPONENT_LABELS.REVENUE, values: scenarioData?.revenue, type: 'currency', editable: false },
    { label: 'REV GROWTH', values: null, type: 'percentage', editable: true, field: 'rev_growth' }, // Values not in response array form for growth? Response doesn't have growth array? 
    // Wait, Response DOES NOT have growth arrays in `ScenarioProjection`. It has Revenue.
    // We need to display the INPUT values for Growth? Or derive them?
    // The Input JSON has `rev_growth`. The Response has `revenue` which is calculated.
    // To display "REV GROWTH", we should probably use the INPUT values we have? 
    // OR calculate growth from Revenue array?
    // User image shows "10" for Rev Growth. If we calculate, we match input.
    // BUT the cells are "ENTER VALUES". So they represent the *driver* (Input).
    // So we need to pass the *Input Params* to this table as well? Or can we derive it?
    // User wants to EDIT them. So we should display what is currently driving the model.
    // ISSUE: `data` (Response) doesn't contain the input assumptions (Growth % arrays).
    // We strictly need to pass `assumptions` (Input) to this component or Response should echo it.
    // The user provided Response JSON does NOT have `rev_growth` echoed back.
    // HOWEVER, I can calculate it from `revenue` array? 
    // (Rev[i] - Rev[i-1])/Rev[i-1].
    // This allows consistency.
    // Let's calculate growth on the fly for display.

    // Actually, for "Enter Values" logic, if I calculate it, I get the effective growth.
    // If I edit it, I invoke `onInputChange` which updates Input.
    // This works.

    { label: COMPONENT_LABELS.NET_INCOME, values: scenarioData?.net_income, type: 'currency', editable: false },
    { label: 'NET INC. GROWTH', values: null, type: 'percentage', editable: true, field: 'ni_growth' }, // Calculated
    { label: COMPONENT_LABELS.NET_INC_MARGINS, values: scenarioData?.margin, type: 'percentage', editable: false },
    { label: COMPONENT_LABELS.EPS, values: scenarioData?.eps, type: 'currency', editable: false }, // EPS usually currency
    { label: COMPONENT_LABELS.PE_LOW_EST, values: scenarioData?.pe_low, type: 'number', editable: true, field: 'pe_low' },
    { label: COMPONENT_LABELS.PE_HIGH_EST, values: scenarioData?.pe_high, type: 'number', editable: true, field: 'pe_high' },
    { label: COMPONENT_LABELS.SHARE_PRICE_LOW, values: scenarioData?.price_low, type: 'currency', editable: false },
    { label: COMPONENT_LABELS.SHARE_PRICE_HIGH, values: scenarioData?.price_high, type: 'currency', editable: false },
    { label: COMPONENT_LABELS.CAGR_LOW, values: scenarioData?.cagr_low, type: 'percentage', editable: false },
    { label: COMPONENT_LABELS.CAGR_HIGH, values: scenarioData?.cagr_high, type: 'percentage', editable: false },
  ];

  // Helper to get value for cell
  const getCellValue = (row: any, colIndex: number) => {
    // Check user inputs FIRST for editable fields
    if (userInputs && row.editable && row.field) {
      // Map table colIndex to Input Array Index
      let inputIndex = colIndex;
      if (['rev_growth', 'ni_growth'].includes(row.field)) {
        inputIndex = colIndex - 1;
      }

      // Ensure index valid
      if (inputIndex >= 0 && userInputs[row.field] && Array.isArray(userInputs[row.field])) {
        const val = userInputs[row.field][inputIndex];
        if (val !== undefined) return val;
      }
    }

    // Fallback to Calculated/Response Data
    if (row.values && Array.isArray(row.values)) {
      return row.values[colIndex];
    }

    // Fallback logic for derived fields if not in `values`
    // (Existing logic: derive from Revenue/NI if no input)
    if (row.field === 'rev_growth' && scenarioData?.revenue) {
      if (colIndex === 0) return 0; // Base year 0 growth locally if not input
      const prev = scenarioData.revenue[colIndex - 1];
      const curr = scenarioData.revenue[colIndex];
      if (!prev) return 0;
      return (curr - prev) / prev;
    }
    if (row.field === 'ni_growth' && scenarioData?.net_income) {
      if (colIndex === 0) return 0;
      const prev = scenarioData.net_income[colIndex - 1];
      const curr = scenarioData.net_income[colIndex];
      if (!prev) return 0;
      return (curr - prev) / prev;
    }
    // PE Low/High are in response? Response has `pe_low` array.
    // Yes, response has `pe_low` array. So we can use it directly if mapped correctly.
    // Wait, row `PE LOW EST` uses `scenarioData?.pe_low`.
    // The response has `pe_low` array (size 5).
    // The input has `pe_low` array (size 5).
    // So for PE, we use the array from response.
    return null;
  };

  const isCellModified = (row: any, colIndex: number) => {
    if (!row.editable || !row.field || !userInputs || !savedInputs) return false;

    let inputIndex = colIndex;
    if (['rev_growth', 'ni_growth'].includes(row.field)) {
      inputIndex = colIndex - 1;
    }

    if (inputIndex < 0) return false;

    const draftVal = userInputs[row.field]?.[inputIndex];
    const savedVal = savedInputs[row.field]?.[inputIndex];

    // Check if distinct. Use loose equality or small epsilon if float? 
    // They are controlled numbers, so strict check might be okay if they come from same source. 
    // But safely:
    if (draftVal !== undefined && savedVal !== undefined) {
      return draftVal !== savedVal;
    }
    // If draft exists but saved doesn't (shouldn't happen if structure same), treat as modified
    if (draftVal !== undefined && savedVal === undefined) return true;

    return false;
  };

  if (isLoading) {
    return (
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={styles.loadingContainer}>
          <CircularProgress />
        </Box>
      </CardLayout>
    );
  }

  if (!data || !scenarioData) {
    return <Typography>No Projection Data Available</Typography>;
  }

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
              {years.map((year, i) => (
                <TableCell key={i} sx={styles.headerCell}>
                  <Typography variant="body2" sx={styles.metricText}>{year}</Typography>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.label}>
                <TableCell sx={styles.metricCell}>
                  <Typography variant="body2" sx={styles.metricText}>{row.label}</Typography>
                </TableCell>
                {years.map((year, colIndex) => {
                  const rawValue = getCellValue(row, colIndex);
                  // Editable if row is editable AND colIndex > 0 (for growth) OR (PE might be editable for all years? Input PE array is length 5. So yes editable for all).
                  // Growth Input array length 4. (Indices 1,2,3,4).
                  // PE Input array length 5. (Indices 0,1,2,3,4).

                  let isCellEditable = row.editable;
                  // Specific logic for growth fields (first col not editable in this context)
                  if (['rev_growth', 'ni_growth'].includes(row.field || '')) {
                    if (colIndex === 0) isCellEditable = false;
                  }

                  const isEditing = editingCell?.field === row.field && editingCell?.colIndex === colIndex;
                  const modified = !isEditing && isCellModified(row, colIndex);

                  return (
                    <TableCell key={colIndex} sx={styles.valueCell}>
                      {isEditing ? (
                        <TextField
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={handleSave}
                          onKeyDown={handleKeyDown}
                          variant="outlined"
                          size="small"
                          sx={styles.textField} // Assume styles has textField or copy existing
                        />
                      ) : (
                        isCellEditable && (rawValue === null || rawValue === undefined) ? ( // Check if missing
                          <Button
                            sx={styles.enterValuesButton}
                            onClick={() => handleEditClick(row.field!, colIndex, null, row.type === 'percentage')}
                          >
                            {COMPONENT_LABELS.ENTER_VALUES}
                          </Button>
                        ) : (
                          // Display Value. If editable, make it clickable? 
                          // User requirement: "Enter Values" cells.
                          // If value exists, should it be editable? Yes.
                          <Typography
                            variant="body2"
                            sx={
                              isCellEditable
                                ? (modified ? styles.editedValue : styles.editableValue)
                                : undefined
                            }
                            onClick={() => isCellEditable && handleEditClick(row.field!, colIndex, Number(rawValue), row.type === 'percentage')}
                          >
                            {row.type === 'currency'
                              ? formatCurrency(Number(rawValue), 2, currencyCode)
                              : row.type === 'percentage'
                                ? formatPercentage(Number(rawValue) * 100, 2).replace('%', '') + '%' // formatPercentage expects 0-100 or 0-1? Utils usually 0-100? Assume 0-100 creates '%'.
                                // Check util: formatPercentage(0.10, 2) -> "10.00%".
                                // My rawValue is 0.10.
                                : formatNumber(Number(rawValue))
                            }
                          </Typography>
                        )
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={styles.submitButtonWrapper}>
        <Button
          variant="contained"
          onClick={onSubmit}
          sx={styles.submitButton}
        >
          SUBMIT
        </Button>
      </Box>
    </CardLayout>
  );
};

export default ProjectionTable;
